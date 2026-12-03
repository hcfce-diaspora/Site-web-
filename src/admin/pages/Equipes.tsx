import { useEffect, useMemo, useState } from "react";
import { client, erreurLisible } from "../lib";

type Dept = { id: string; numero: string; titre: string; slug: string };
type Personne = { slug: string; nom: string; detail: string; photo?: string | null };
type Lien = { id: string; departement_id: string; membre_slug: string; role: "responsable" | "adjointe" | "membre"; mission: string | null; ordre: number };

const ROLES_DEPT = { responsable: "Responsable", adjointe: "Adjointe", membre: "Membre" } as const;

/**
 * Équipes des départements : ajouter ou retirer une membre, nommer la responsable (une seule, l'ancienne
 * redevient membre), des adjointes, préciser la mission de chacune, voir qui n'est dans aucun département.
 */
export default function Equipes({ notifier }: { notifier: (m: string, ok?: boolean) => void }) {
  const [depts, setDepts] = useState<Dept[]>([]);
  const [personnes, setPersonnes] = useState<Personne[]>([]);
  const [liens, setLiens] = useState<Lien[]>([]);
  const [actif, setActif] = useState("");
  const [q, setQ] = useState("");

  async function charger() {
    const sb = await client();
    const [d, b, a, l] = await Promise.all([
      sb.from("departements").select("id, numero, titre, slug").order("numero"),
      sb.from("membres_bureau").select("slug, nom, fonction, photo_url").order("ordre"),
      sb.from("annuaire_membres").select("slug, nom, entreprise, photo_url").order("nom"),
      sb.from("departement_membres").select("*").order("ordre"),
    ]);
    const err = d.error || b.error || a.error || l.error;
    if (err) notifier(erreurLisible(err), false);
    setDepts((d.data as Dept[]) ?? []);
    // Une personne = un identifiant : le bureau d'abord, puis l'annuaire (sans doublon)
    const vus = new Set<string>();
    const ps: Personne[] = [];
    for (const m of (b.data ?? []) as { slug: string; nom: string; fonction: string; photo_url: string | null }[]) {
      vus.add(m.slug);
      ps.push({ slug: m.slug, nom: m.nom, detail: m.fonction, photo: m.photo_url });
    }
    for (const m of (a.data ?? []) as { slug: string; nom: string; entreprise: string | null; photo_url: string | null }[])
      if (!vus.has(m.slug)) ps.push({ slug: m.slug, nom: m.nom, detail: m.entreprise ?? "Membre", photo: m.photo_url });
    setPersonnes(ps);
    setLiens((l.data as Lien[]) ?? []);
    setActif((x) => x || (d.data?.[0] as Dept | undefined)?.id || "");
  }
  useEffect(() => {
    void charger();
  }, []);

  const dept = depts.find((d) => d.id === actif);
  const equipe = useMemo(
    () =>
      liens
        .filter((l) => l.departement_id === actif)
        .sort((x, y) => ["responsable", "adjointe", "membre"].indexOf(x.role) - ["responsable", "adjointe", "membre"].indexOf(y.role) || x.ordre - y.ordre),
    [liens, actif],
  );
  const qui = (slug: string) => personnes.find((p) => p.slug === slug);
  const disponibles = personnes.filter((p) => !equipe.some((l) => l.membre_slug === p.slug) && (!q || p.nom.toLowerCase().includes(q.toLowerCase())));
  const sansDept = personnes.filter((p) => !liens.some((l) => l.membre_slug === p.slug));

  async function ajouter(slug: string, role: Lien["role"] = "membre") {
    if (!slug || !actif) return;
    const sb = await client();
    if (role === "responsable") {
      const ancienne = equipe.find((l) => l.role === "responsable");
      if (ancienne) await sb.from("departement_membres").update({ role: "membre" }).eq("id", ancienne.id);
    }
    const { error } = await sb.from("departement_membres").insert({ departement_id: actif, membre_slug: slug, role, ordre: equipe.length + 1 });
    if (error) return notifier(erreurLisible(error), false);
    notifier(`${qui(slug)?.nom ?? slug} ajoutée au département.`);
    void charger();
  }

  async function changerRole(l: Lien, role: Lien["role"]) {
    const sb = await client();
    if (role === "responsable") {
      const ancienne = equipe.find((x) => x.role === "responsable" && x.id !== l.id);
      if (ancienne) {
        const { error } = await sb.from("departement_membres").update({ role: "membre" }).eq("id", ancienne.id);
        if (error) return notifier(erreurLisible(error), false);
      }
    }
    const { error } = await sb.from("departement_membres").update({ role }).eq("id", l.id);
    if (error) return notifier(erreurLisible(error), false);
    notifier(role === "responsable" ? `${qui(l.membre_slug)?.nom} est maintenant responsable du département.` : "Rôle modifié.");
    void charger();
  }

  async function majMission(l: Lien, mission: string) {
    if ((l.mission ?? "") === mission) return;
    const { error } = await (await client()).from("departement_membres").update({ mission: mission || null }).eq("id", l.id);
    if (error) return notifier(erreurLisible(error), false);
    notifier("Mission enregistrée.");
    void charger();
  }

  async function deplacer(l: Lien, sens: -1 | 1) {
    const i = equipe.indexOf(l);
    const autre = equipe[i + sens];
    if (!autre || autre.role !== l.role) return;
    const sb = await client();
    await sb.from("departement_membres").update({ ordre: autre.ordre }).eq("id", l.id);
    await sb.from("departement_membres").update({ ordre: l.ordre === autre.ordre ? l.ordre + sens : l.ordre }).eq("id", autre.id);
    void charger();
  }

  async function retirer(l: Lien) {
    if (!window.confirm(`Retirer ${qui(l.membre_slug)?.nom ?? l.membre_slug} du département ?`)) return;
    const { error } = await (await client()).from("departement_membres").delete().eq("id", l.id);
    if (error) return notifier(erreurLisible(error), false);
    notifier("Retirée du département.");
    void charger();
  }

  return (
    <section>
      <header className="a-entete">
        <div>
          <h1>Équipes des départements</h1>
          <p className="a-aide">Choisissez un département, puis ajoutez des personnes du bureau ou de l'annuaire. Une seule responsable par département.</p>
        </div>
        {dept && <a className="a-btn" href={`/departements/${dept.slug}`} target="_blank" rel="noopener">Voir la page ↗</a>}
      </header>

      <div className="a-onglets a-barre a-depts" role="tablist">
        {depts.map((d) => (
          <button key={d.id} role="tab" aria-selected={actif === d.id} className={actif === d.id ? "on" : ""} onClick={() => setActif(d.id)}>
            <b>{d.numero}</b> {d.titre} <em>{liens.filter((l) => l.departement_id === d.id).length}</em>
          </button>
        ))}
      </div>

      {dept && (
        <div className="a-deux a-equipes">
          <div className="a-carte">
            <h2>Équipe — {dept.titre}</h2>
            {!equipe.some((l) => l.role === "responsable") && <p className="a-alerte">Aucune responsable : choisissez-en une ci-dessous (rôle « Responsable »).</p>}
            {equipe.length === 0 ? (
              <p className="a-vide">Personne dans ce département pour l'instant.</p>
            ) : (
              <ul className="a-equipe">
                {equipe.map((l) => {
                  const p = qui(l.membre_slug);
                  return (
                    <li key={l.id} className={`r-${l.role}`}>
                      {p?.photo ? <img src={p.photo} alt="" /> : <span className="a-avatar">{p?.nom?.[0] ?? "?"}</span>}
                      <div className="a-equipe-texte">
                        <strong>{p?.nom ?? `${l.membre_slug} (fiche introuvable)`}</strong>
                        <span>{p?.detail}</span>
                        <input
                          defaultValue={l.mission ?? ""}
                          maxLength={200}
                          placeholder="Mission dans le département (facultatif)"
                          onBlur={(e) => majMission(l, e.target.value.trim())}
                          aria-label="Mission dans le département"
                        />
                      </div>
                      <select value={l.role} onChange={(e) => changerRole(l, e.target.value as Lien["role"])} aria-label="Rôle dans le département">
                        {Object.entries(ROLES_DEPT).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                      </select>
                      <span className="a-ordre">
                        <button className="a-btn a-petit" onClick={() => deplacer(l, -1)} aria-label="Monter">↑</button>
                        <button className="a-btn a-petit" onClick={() => deplacer(l, 1)} aria-label="Descendre">↓</button>
                      </span>
                      <button className="a-btn a-petit a-danger" onClick={() => retirer(l)}>Retirer</button>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>

          <div className="a-carte">
            <h2>Ajouter une personne</h2>
            <input type="search" placeholder="Rechercher un nom…" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Rechercher une personne" />
            <ul className="a-choix">
              {disponibles.map((p) => (
                <li key={p.slug}>
                  <span>
                    <strong>{p.nom}</strong>
                    <small>{p.detail}</small>
                  </span>
                  <button className="a-btn a-petit" onClick={() => ajouter(p.slug)}>+ Membre</button>
                  <button className="a-btn a-petit" onClick={() => ajouter(p.slug, "responsable")} title="Devient responsable (l'actuelle redevient membre)">Responsable</button>
                </li>
              ))}
              {disponibles.length === 0 && <li className="a-vide">Tout le monde est déjà dans ce département, ou aucun résultat.</li>}
            </ul>
            <p className="a-aide">Une personne absente de la liste ? Ajoutez-la d'abord dans « Bureau » ou « Annuaire ».</p>
            {sansDept.length > 0 && (
              <details className="a-secret">
                <summary>{sansDept.length} personne{sansDept.length > 1 ? "s" : ""} dans aucun département</summary>
                <p>{sansDept.map((p) => p.nom).join(", ")}</p>
              </details>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
