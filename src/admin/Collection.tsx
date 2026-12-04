import { useEffect, useMemo, useState, type FormEvent } from "react";
import { useSearchParams } from "react-router-dom";
import I from "./Icones";
import type { Champ, Collection as Def } from "./collections";
import { client, envoyerImage, erreurLisible, exporterCsv } from "./lib";

type Ligne = Record<string, unknown> & { id?: string };

const slugifier = (t: string) =>
  t.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 80);

/** Gestion générique d'un type de contenu : liste, recherche, ajout, modification, publication, suppression. */
export default function Collection({ def, notifier }: { def: Def; notifier: (m: string, ok?: boolean) => void }) {
  const [lignes, setLignes] = useState<Ligne[]>([]);
  const [charge, setCharge] = useState(true);
  const [q, setQ] = useState("");
  const [edition, setEdition] = useState<Ligne | null>(null);
  const [refs, setRefs] = useState<Record<string, [string, string][]>>({});
  const [params, setParams] = useSearchParams();

  async function charger() {
    setCharge(true);
    const sb = await client();
    const { data, error } = await sb.from(def.table).select("*").order(def.ordre.col, { ascending: def.ordre.asc });
    if (error) notifier(erreurLisible(error), false);
    setLignes((data as Ligne[]) ?? []);
    setCharge(false);
  }

  useEffect(() => {
    setEdition(null);
    setQ("");
    void charger();
    // listes de choix liées (ex. : responsable d'un département)
    def.champs.filter((c) => c.type === "ref").forEach(async (c) => {
      const { data } = await (await client()).from(c.ref!.table).select(`id, ${c.ref!.label}`).order(c.ref!.label);
      setRefs((r) => ({ ...r, [c.nom]: ((data as unknown as Ligne[]) ?? []).map((d) => [String(d.id), String(d[c.ref!.label])]) }));
    });
    if (params.get("nouveau")) {
      nouveau();
      setParams({}, { replace: true });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [def.id]);

  const filtrees = useMemo(() => {
    if (!q) return lignes;
    const n = q.toLowerCase();
    return lignes.filter((l) => def.champs.some((c) => String(l[c.nom] ?? "").toLowerCase().includes(n)));
  }, [lignes, q, def]);

  async function basculer(l: Ligne) {
    const { error } = await (await client()).from(def.table).update({ publie: !l.publie }).eq("id", l.id!);
    if (error) return notifier(erreurLisible(error), false);
    notifier(l.publie ? "Masqué du site." : "Visible sur le site.");
    void charger();
  }

  async function supprimer(l: Ligne) {
    if (!window.confirm(`Supprimer définitivement « ${String(l[def.libelle] ?? "cet élément")} » ?`)) return;
    const { error } = await (await client()).from(def.table).delete().eq("id", l.id!);
    if (error) return notifier(erreurLisible(error), false);
    notifier("Supprimé.");
    void charger();
  }

  function nouveau() {
    const l: Ligne = {};
    def.champs.forEach((c) => {
      if (c.defaut !== undefined) l[c.nom] = c.defaut;
      if (c.type === "date" && c.requis) l[c.nom] = new Date().toISOString().slice(0, 10);
      if (c.type === "liste" || c.type === "images" || c.type === "activites" || c.type === "reseaux") l[c.nom] = [];
    });
    setEdition(l);
  }

  const aPublie = def.champs.some((c) => c.nom === "publie");

  return (
    <section>
      <header className="a-entete">
        <div>
          <h1>{def.titre}</h1>
          <p className="a-aide">{def.description}</p>
        </div>
        <div className="a-actions">
          <button className="a-btn" onClick={() => exporterCsv(def.id, lignes)} disabled={!lignes.length}>Exporter</button>
          <button className="a-btn a-btn-plein" onClick={nouveau}><I n="plus" /> Ajouter</button>
        </div>
      </header>

      <div className="a-barre">
        <input type="search" placeholder="Rechercher…" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Rechercher" />
        <span className="a-aide">{filtrees.length} élément{filtrees.length > 1 ? "s" : ""}</span>
      </div>

      {charge ? (
        <p className="a-aide">Chargement…</p>
      ) : filtrees.length === 0 ? (
        <div className="a-vide a-vide-grand">
          <I n={def.id} />
          <p>{q ? "Aucun résultat pour cette recherche." : "Rien ici pour l'instant."}</p>
          {!q && <button className="a-btn a-btn-plein" onClick={nouveau}><I n="plus" /> Ajouter</button>}
        </div>
      ) : (
        <ul className="a-liste">
          {filtrees.map((l) => (
            <li key={l.id}>
              {def.vignette && (
                <span className="a-vignette">{l[def.vignette] ? <img src={String(l[def.vignette])} alt="" loading="lazy" /> : null}</span>
              )}
              <button className="a-liste-texte" onClick={() => setEdition(l)}>
                <strong>{String(l[def.libelle] ?? "—")}</strong>
                {def.detail && <span>{String(l[def.detail] ?? "")}</span>}
              </button>
              {aPublie && (
                <button className={l.publie ? "a-pastille on" : "a-pastille"} onClick={() => basculer(l)} title="Changer la visibilité">
                  {l.publie ? "Visible" : "Masqué"}
                </button>
              )}
              <button className="a-btn a-petit" onClick={() => setEdition(l)}>Modifier</button>
              <button className="a-btn a-petit a-danger" onClick={() => supprimer(l)} aria-label="Supprimer">Supprimer</button>
            </li>
          ))}
        </ul>
      )}

      {edition && (
        <Editeur
          def={def}
          ligne={edition}
          refs={refs}
          fermer={() => setEdition(null)}
          enregistre={() => {
            setEdition(null);
            notifier("Enregistré.");
            void charger();
          }}
          notifier={notifier}
        />
      )}
    </section>
  );
}

function Editeur({
  def,
  ligne,
  refs,
  fermer,
  enregistre,
  notifier,
}: {
  def: Def;
  ligne: Ligne;
  refs: Record<string, [string, string][]>;
  fermer: () => void;
  enregistre: () => void;
  notifier: (m: string, ok?: boolean) => void;
}) {
  const [v, setV] = useState<Ligne>(ligne);
  const [occupe, setOccupe] = useState(false);
  useEffect(() => {
    const k = (e: KeyboardEvent) => e.key === "Escape" && fermer();
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [fermer]);
  const [erreur, setErreur] = useState("");
  const maj = (nom: string, val: unknown) => setV((x) => ({ ...x, [nom]: val }));

  async function enregistrer(e: FormEvent) {
    e.preventDefault();
    setErreur("");
    const donnees: Ligne = {};
    for (const c of def.champs) {
      let val = v[c.nom];
      if (typeof val === "string") val = val.trim();
      if (c.type === "slug" && !val && c.source) val = slugifier(String(v[c.source] ?? ""));
      if ((val === "" || val === undefined) && c.type !== "booleen") val = c.type === "activites" || c.type === "reseaux" || c.type === "images" ? [] : null;
      if (c.type === "entier" && val !== null) val = Number(val);
      if (c.type === "activites" && Array.isArray(val))
        val = (val as { nom: string; services: string[] }[]).filter((a) => a.nom.trim()).map((a) => ({ ...a, services: a.services.map((x) => x.trim()).filter(Boolean) }));
      if (c.type === "reseaux" && Array.isArray(val)) {
        val = (val as { libelle?: string; url?: string }[]).filter((r) => r.libelle?.trim());
        if ((val as { url?: string }[]).some((r) => r.url && !/^https:\/\//.test(r.url))) return setErreur("Les liens des réseaux doivent commencer par https://");
      }
      if (c.requis && (val === null || val === "")) return setErreur(`« ${c.label} » est obligatoire.`);
      if ((c.type === "url") && val && !/^https:\/\//.test(String(val))) return setErreur(`« ${c.label} » doit commencer par https://`);
      donnees[c.nom] = val;
    }
    if (def.table === "galerie") donnees.mini_url = donnees.image_url;
    setOccupe(true);
    const sb = await client();
    const { error } = ligne.id ? await sb.from(def.table).update(donnees).eq("id", ligne.id) : await sb.from(def.table).insert(donnees);
    setOccupe(false);
    if (error) return setErreur(erreurLisible(error));
    enregistre();
  }

  return (
    <div className="a-tiroir-fond" onClick={(e) => e.target === e.currentTarget && fermer()}>
      <form className="a-tiroir" onSubmit={enregistrer} aria-label={ligne.id ? "Modifier" : "Ajouter"}>
        <header>
          <h2>{ligne.id ? "Modifier" : "Ajouter"} — {def.titre}</h2>
          <button type="button" className="a-fermer" onClick={fermer} aria-label="Fermer">✕</button>
        </header>
        <div className="a-tiroir-corps">
          {def.champs.map((c) => (
            <div key={c.nom} className="a-champ-bloc">
              {c.section && <h3 className="a-section">{c.section}</h3>}
              <ChampSaisie c={c} val={v[c.nom]} maj={(x) => maj(c.nom, x)} refs={refs[c.nom]} notifier={notifier} dossier={def.id} />
            </div>
          ))}
        </div>
        <footer>
          {erreur && <p className="a-alerte" role="alert">{erreur}</p>}
          <button type="button" className="a-btn" onClick={fermer}>Annuler</button>
          <button className="a-btn a-btn-plein" disabled={occupe}>{occupe ? "Enregistrement…" : "Enregistrer"}</button>
        </footer>
      </form>
    </div>
  );
}

export function ChampSaisie({
  c,
  val,
  maj,
  refs,
  notifier,
  dossier,
}: {
  c: Champ;
  val: unknown;
  maj: (v: unknown) => void;
  refs?: [string, string][];
  notifier: (m: string, ok?: boolean) => void;
  dossier: string;
}) {
  const [envoi, setEnvoi] = useState(false);
  const s = (val ?? "") as string;
  const etiquette = (
    <span className="a-label">
      {c.label}
      {c.requis && <em> *</em>}
    </span>
  );
  const aide = c.aide && <small className="a-aide">{c.aide}</small>;

  if (c.type === "booleen")
    return (
      <label className="a-case">
        <input type="checkbox" checked={Boolean(val)} onChange={(e) => maj(e.target.checked)} />
        <span>{c.label}</span>
        {aide}
      </label>
    );

  if (c.type === "activites") {
    type A = { nom: string; statut: string; description: string; services: string[]; zone: string; contact: string };
    const liste = (val as A[] | null) ?? [];
    const majA = (i: number, k: keyof A, v: string | string[]) => maj(liste.map((a, j) => (j === i ? { ...a, [k]: v } : a)));
    return (
      <div className="a-champ">
        {etiquette}
        {liste.map((a, i) => (
          <fieldset key={i} className="a-sousfiche">
            <legend>Activité {i + 1}</legend>
            <input placeholder="Nom de l'activité ou de la marque" value={a.nom} maxLength={120} onChange={(e) => majA(i, "nom", e.target.value)} />
            <input placeholder="Statut, depuis quand (ex. : SASU · Depuis 2017)" value={a.statut} maxLength={200} onChange={(e) => majA(i, "statut", e.target.value)} />
            <textarea rows={3} placeholder="Description" value={a.description} maxLength={1500} onChange={(e) => majA(i, "description", e.target.value)} />
            <textarea rows={3} placeholder="Produits et services (un par ligne)" value={a.services.join("\n")} onChange={(e) => majA(i, "services", e.target.value.split("\n").slice(0, 15))} />
            <input placeholder="Zone (ex. : Île-de-France, livraison France entière)" value={a.zone} maxLength={300} onChange={(e) => majA(i, "zone", e.target.value)} />
            <input placeholder="Contact propre à l'activité (e-mail, réseaux)" value={a.contact} maxLength={300} onChange={(e) => majA(i, "contact", e.target.value)} />
            <button type="button" className="a-btn a-petit a-danger" onClick={() => maj(liste.filter((_, j) => j !== i))}>Retirer cette activité</button>
          </fieldset>
        ))}
        {liste.length < 8 && (
          <button type="button" className="a-btn a-petit" onClick={() => maj([...liste, { nom: "", statut: "", description: "", services: [], zone: "", contact: "" }])}>+ Ajouter une activité</button>
        )}
        {aide}
      </div>
    );
  }

  if (c.type === "reseaux") {
    type R = { nom: string; libelle: string; url?: string };
    const liste = (val as R[] | null) ?? [];
    const majR = (i: number, k: keyof R, v: string) => maj(liste.map((r, j) => (j === i ? { ...r, [k]: v || undefined } : r)));
    return (
      <div className="a-champ">
        {etiquette}
        {liste.map((r, i) => (
          <div className="a-ligne" key={i}>
            <select value={r.nom} onChange={(e) => majR(i, "nom", e.target.value)} aria-label="Réseau">
              {["Instagram", "Facebook", "TikTok", "LinkedIn", "YouTube"].map((n) => <option key={n}>{n}</option>)}
            </select>
            <input placeholder="@identifiant ou nom de la page" value={r.libelle ?? ""} onChange={(e) => majR(i, "libelle", e.target.value)} aria-label="Identifiant" />
            <input placeholder="https:// (lien, facultatif)" value={r.url ?? ""} onChange={(e) => majR(i, "url", e.target.value)} aria-label="Lien" />
            <button type="button" className="a-btn a-petit a-danger" onClick={() => maj(liste.filter((_, j) => j !== i))} aria-label="Retirer">✕</button>
          </div>
        ))}
        <button type="button" className="a-btn a-petit" onClick={() => maj([...liste, { nom: "Instagram", libelle: "" }])}>+ Ajouter un réseau</button>
        {aide}
      </div>
    );
  }

  if (c.type === "images") {
    const liste = (val as string[] | null) ?? [];
    return (
      <div className="a-champ">
        {etiquette}
        <ul className="a-photos">
          {liste.map((u, i) => (
            <li key={u}>
              <img src={u} alt="" />
              <span>
                <button type="button" className="a-btn a-petit" disabled={i === 0} onClick={() => maj([...liste.slice(0, i - 1), u, liste[i - 1]!, ...liste.slice(i + 1)])} aria-label="Avancer">←</button>
                <button type="button" className="a-btn a-petit a-danger" onClick={() => maj(liste.filter((x) => x !== u))} aria-label="Retirer">✕</button>
              </span>
            </li>
          ))}
        </ul>
        <label className="a-btn a-petit">
          {envoi ? "Envoi…" : "+ Ajouter des photos"}
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            multiple
            hidden
            onChange={async (e) => {
              const fs = Array.from(e.target.files ?? []);
              if (!fs.length) return;
              setEnvoi(true);
              const nouvelles: string[] = [];
              for (const f of fs) {
                try {
                  nouvelles.push(await envoyerImage(f, dossier));
                } catch (err) {
                  notifier(`${f.name} : ${erreurLisible(err)}`, false);
                }
              }
              maj([...liste, ...nouvelles].slice(0, 40));
              setEnvoi(false);
            }}
          />
        </label>
        {aide}
      </div>
    );
  }

  if (c.type === "image")
    return (
      <div className="a-champ">
        {etiquette}
        <div className="a-image">
          {s ? <img src={s} alt="" /> : <span className="a-image-vide">Aucune image</span>}
          <div>
            <label className="a-btn a-petit">
              {envoi ? "Envoi…" : "Choisir une image"}
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                hidden
                onChange={async (e) => {
                  const f = e.target.files?.[0];
                  if (!f) return;
                  setEnvoi(true);
                  try {
                    maj(await envoyerImage(f, dossier));
                  } catch (err) {
                    notifier(erreurLisible(err), false);
                  }
                  setEnvoi(false);
                }}
              />
            </label>
            {s && <button type="button" className="a-btn a-petit a-danger" onClick={() => maj("")}>Retirer</button>}
          </div>
        </div>
        <input type="text" value={s} onChange={(e) => maj(e.target.value)} placeholder="ou adresse de l'image" aria-label={`${c.label} : adresse`} />
        {aide}
      </div>
    );

  let entree;
  if (c.type === "texte_long")
    entree = <textarea rows={c.max && c.max > 1000 ? 9 : 4} maxLength={c.max} value={s} onChange={(e) => maj(e.target.value)} />;
  else if (c.type === "liste")
    entree = (
      <textarea
        rows={5}
        value={((val as string[]) ?? []).join("\n")}
        onChange={(e) => maj(e.target.value.split("\n").map((x) => x.trimStart()).filter((x, i, a) => x || i === a.length - 1).slice(0, 12))}
      />
    );
  else if (c.type === "choix" || c.type === "ref")
    entree = (
      <select value={s} onChange={(e) => maj(e.target.value)}>
        <option value="">—</option>
        {(c.type === "choix" ? c.options! : refs ?? []).map(([k, l]) => (
          <option key={k} value={k}>{l}</option>
        ))}
      </select>
    );
  else
    entree = (
      <input
        type={{ date: "date", entier: "number", url: "url", email: "email", tel: "tel" }[c.type as string] ?? "text"}
        maxLength={c.max}
        value={s}
        onChange={(e) => maj(c.type === "slug" ? slugifier(e.target.value) : e.target.value)}
        placeholder={c.type === "url" ? "https://" : c.type === "slug" ? "rempli automatiquement si vide" : undefined}
      />
    );

  return (
    <label className="a-champ">
      {etiquette}
      {entree}
      {aide}
      {c.max && (c.type === "texte" || c.type === "texte_long") && <small className="a-compteur">{s.length} / {c.max}</small>}
    </label>
  );
}
