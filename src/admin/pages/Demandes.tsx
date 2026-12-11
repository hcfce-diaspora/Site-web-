import { useEffect, useMemo, useState } from "react";
import { useLocation } from "react-router-dom";
import { client, dateHeure, erreurLisible, exporterCsv, type Role } from "../lib";
import { STATUTS } from "./Tableau";

type D = Record<string, string | boolean | null> & { id: string };

/** Demandes d'adhésion : tri par statut, fiche complète, note interne, réponse par e-mail, export. */
export default function Demandes({ role, notifier }: { role: Role; notifier: (m: string, ok?: boolean) => void }) {
  const [liste, setListe] = useState<D[]>([]);
  const [filtre, setFiltre] = useState("nouvelle");
  const [q, setQ] = useState("");
  const { hash } = useLocation();
  const [ouverte, setOuverte] = useState<string>(hash.slice(1));

  async function charger() {
    const { data, error } = await (await client()).from("demandes_adhesion").select("*").order("created_at", { ascending: false });
    if (error) notifier(erreurLisible(error), false);
    setListe((data as D[]) ?? []);
  }
  useEffect(() => {
    void charger();
  }, []);
  useEffect(() => {
    if (hash) {
      setOuverte(hash.slice(1));
      setFiltre("");
    }
  }, [hash]);

  const vues = useMemo(
    () =>
      liste.filter(
        (d) =>
          (!filtre || d.statut === filtre) &&
          (!q || [d.prenom, d.nom, d.email, d.entreprise, d.ville, d.secteur].join(" ").toLowerCase().includes(q.toLowerCase())),
      ),
    [liste, filtre, q],
  );

  async function maj(d: D, champs: Partial<D>, msg: string) {
    const sb = await client();
    const { data: u } = await sb.auth.getUser();
    const { error } = await sb.from("demandes_adhesion").update({ ...champs, traitee_par: u.user?.id }).eq("id", d.id);
    if (error) return notifier(erreurLisible(error), false);
    notifier(msg);
    void charger();
  }

  /** Ouvre la capture du virement via un lien temporaire (10 min) : le coffre reste privé. */
  async function voirJustificatif(chemin: string) {
    const fenetre = window.open("", "_blank");
    const { data, error } = await (await client()).storage.from("justificatifs").createSignedUrl(chemin, 600);
    if (error || !data) {
      fenetre?.close();
      return notifier(erreurLisible(error), false);
    }
    if (fenetre) fenetre.location.href = data.signedUrl;
    else window.location.href = data.signedUrl;
  }

  async function supprimer(d: D) {
    if (!window.confirm(`Supprimer définitivement la demande de ${d.prenom} ${d.nom} ? (droit à l'effacement RGPD)`)) return;
    const { error } = await (await client()).from("demandes_adhesion").delete().eq("id", d.id);
    if (error) return notifier(erreurLisible(error), false);
    notifier("Demande supprimée.");
    void charger();
  }

  const compte = (s: string) => liste.filter((d) => d.statut === s).length;

  return (
    <section>
      <header className="a-entete">
        <div>
          <h1>Demandes d'adhésion</h1>
          <p className="a-aide">Données personnelles : à ne pas copier hors de cet espace. Supprimez les demandes refusées après 3 ans maximum.</p>
        </div>
        <button className="a-btn" onClick={() => exporterCsv("demandes-adhesion", vues as Record<string, unknown>[])} disabled={!vues.length}>Exporter (Excel)</button>
      </header>
      <div className="a-barre">
        <div className="a-onglets" role="tablist">
          {[["nouvelle", "Nouvelles"], ["en_cours", "En cours"], ["acceptee", "Acceptées"], ["refusee", "Refusées"], ["", "Toutes"]].map(([k, l]) => (
            <button key={k} role="tab" aria-selected={filtre === k} className={filtre === k ? "on" : ""} onClick={() => setFiltre(k)}>
              {l} {k && <em>{compte(k)}</em>}
            </button>
          ))}
        </div>
        <input type="search" placeholder="Rechercher…" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Rechercher" />
      </div>
      {vues.length === 0 ? (
        <p className="a-vide">Aucune demande ici.</p>
      ) : (
        <ul className="a-fiches">
          {vues.map((d) => (
            <li key={d.id} id={d.id} className={ouverte === d.id ? "ouverte" : ""}>
              <button className="a-fiche-titre" onClick={() => setOuverte(ouverte === d.id ? "" : d.id)} aria-expanded={ouverte === d.id}>
                <strong>{d.prenom} {d.nom}</strong>
                <span>{d.entreprise} · {d.ville}</span>
                <span className={`a-statut s-${d.statut}`}>{STATUTS[String(d.statut)]}</span>
                {d.justificatif && d.paiement === "a_verifier" ? <span className="a-statut p-a_verifier">Paiement à vérifier</span> : null}
                <small>{dateHeure(String(d.created_at))}</small>
              </button>
              {ouverte === d.id && (
                <div className="a-fiche-corps">
                  <dl>
                    <div><dt>E-mail</dt><dd><a href={`mailto:${d.email}`}>{d.email}</a></dd></div>
                    <div><dt>Téléphone</dt><dd>{d.telephone ? <a href={`tel:${d.telephone}`}>{d.telephone}</a> : "—"}</dd></div>
                    <div><dt>Secteur</dt><dd>{d.secteur}</dd></div>
                    <div><dt>Attentes</dt><dd>{d.attentes}</dd></div>
                    <div><dt>Site web</dt><dd>{d.site_web || "—"}</dd></div>
                    {d.reponses && typeof d.reponses === "object" &&
                      Object.entries(d.reponses as Record<string, string>).map(([q, r]) => (
                        <div key={q}><dt>{q}</dt><dd>{r}</dd></div>
                      ))}
                    <div>
                      <dt>Paiement</dt>
                      <dd>
                        {d.justificatif ? (
                          <>
                            <span className={`a-statut p-${d.paiement}`}>{d.paiement === "valide" ? "Validé" : d.paiement === "refuse" ? "Refusé" : "À vérifier"}</span>{" "}
                            <button className="a-btn a-petit" onClick={() => voirJustificatif(String(d.justificatif))}>Voir la capture</button>{" "}
                            {d.paiement !== "valide" && <button className="a-btn a-petit a-btn-plein" onClick={() => maj(d, { paiement: "valide" }, "Paiement validé.")}>Valider le paiement</button>}{" "}
                            {d.paiement !== "refuse" && <button className="a-btn a-petit" onClick={() => maj(d, { paiement: "refuse" }, "Paiement refusé.")}>Refuser</button>}
                          </>
                        ) : (
                          "Aucun justificatif joint"
                        )}
                      </dd>
                    </div>
                    <div><dt>Règlement intérieur</dt><dd>{d.reglement_accepte ? `Lu et accepté${d.reglement_version ? ` (${d.reglement_version})` : ""}` : "—"}</dd></div>
                  </dl>
                  {d.message && <p className="a-message">{d.message}</p>}
                  <label className="a-champ">
                    <span className="a-label">Note interne (visible seulement par l'équipe)</span>
                    <textarea rows={3} maxLength={3000} defaultValue={String(d.note_interne ?? "")} onBlur={(e) => e.target.value !== (d.note_interne ?? "") && maj(d, { note_interne: e.target.value }, "Note enregistrée.")} />
                  </label>
                  <div className="a-actions">
                    <a className="a-btn" href={`mailto:${d.email}?subject=${encodeURIComponent("Votre demande d'adhésion au HCFCED")}`}>Répondre par e-mail</a>
                    {d.statut !== "en_cours" && <button className="a-btn" onClick={() => maj(d, { statut: "en_cours" }, "Demande passée « en cours ».")}>En cours</button>}
                    {d.statut !== "acceptee" && <button className="a-btn a-btn-plein" onClick={() => maj(d, { statut: "acceptee" }, "Demande acceptée.")}>Accepter</button>}
                    {d.statut !== "refusee" && <button className="a-btn" onClick={() => maj(d, { statut: "refusee" }, "Demande refusée.")}>Refuser</button>}
                    {role === "super_admin" && <button className="a-btn a-danger" onClick={() => supprimer(d)}>Supprimer</button>}
                  </div>
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
