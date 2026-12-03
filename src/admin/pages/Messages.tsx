import { useEffect, useMemo, useState } from "react";
import { useLocation } from "react-router-dom";
import { client, dateHeure, erreurLisible, exporterCsv, type Role } from "../lib";

type M = { id: string; created_at: string; nom: string; email: string; objet: string; message: string; traite: boolean };

export default function Messages({ role, notifier }: { role: Role; notifier: (m: string, ok?: boolean) => void }) {
  const [liste, setListe] = useState<M[]>([]);
  const [filtre, setFiltre] = useState<"a_traiter" | "traites" | "tous">("a_traiter");
  const [objet, setObjet] = useState("");
  const { hash } = useLocation();
  const [ouvert, setOuvert] = useState(hash.slice(1));

  async function charger() {
    const { data, error } = await (await client()).from("messages_contact").select("*").order("created_at", { ascending: false });
    if (error) notifier(erreurLisible(error), false);
    setListe((data as M[]) ?? []);
  }
  useEffect(() => {
    void charger();
  }, []);
  useEffect(() => {
    if (hash) {
      setOuvert(hash.slice(1));
      setFiltre("tous");
    }
  }, [hash]);

  const vues = useMemo(
    () => liste.filter((m) => (filtre === "tous" || (filtre === "traites") === m.traite) && (!objet || m.objet === objet)),
    [liste, filtre, objet],
  );

  async function basculer(m: M) {
    const { error } = await (await client()).from("messages_contact").update({ traite: !m.traite }).eq("id", m.id);
    if (error) return notifier(erreurLisible(error), false);
    notifier(m.traite ? "Remis « à traiter »." : "Marqué comme traité.");
    void charger();
  }
  async function supprimer(m: M) {
    if (!window.confirm(`Supprimer définitivement le message de ${m.nom} ?`)) return;
    const { error } = await (await client()).from("messages_contact").delete().eq("id", m.id);
    if (error) return notifier(erreurLisible(error), false);
    notifier("Message supprimé.");
    void charger();
  }

  return (
    <section>
      <header className="a-entete">
        <div>
          <h1>Messages du formulaire de contact</h1>
          <p className="a-aide">Répondez depuis votre messagerie, puis marquez le message comme traité.</p>
        </div>
        <button className="a-btn" onClick={() => exporterCsv("messages", vues as unknown as Record<string, unknown>[])} disabled={!vues.length}>Exporter (Excel)</button>
      </header>
      <div className="a-barre">
        <div className="a-onglets" role="tablist">
          {([["a_traiter", "À traiter"], ["traites", "Traités"], ["tous", "Tous"]] as const).map(([k, l]) => (
            <button key={k} role="tab" aria-selected={filtre === k} className={filtre === k ? "on" : ""} onClick={() => setFiltre(k)}>
              {l} {k === "a_traiter" && <em>{liste.filter((m) => !m.traite).length}</em>}
            </button>
          ))}
        </div>
        <select value={objet} onChange={(e) => setObjet(e.target.value)} aria-label="Filtrer par objet">
          <option value="">Tous les objets</option>
          {["Adhésion", "Partenariat", "Presse", "Événement", "Autre"].map((o) => <option key={o}>{o}</option>)}
        </select>
      </div>
      {vues.length === 0 ? (
        <p className="a-vide">Aucun message ici.</p>
      ) : (
        <ul className="a-fiches">
          {vues.map((m) => (
            <li key={m.id} id={m.id} className={ouvert === m.id ? "ouverte" : ""}>
              <button className="a-fiche-titre" onClick={() => setOuvert(ouvert === m.id ? "" : m.id)} aria-expanded={ouvert === m.id}>
                <strong>{m.nom}</strong>
                <span>{m.objet}</span>
                <span className={m.traite ? "a-statut s-acceptee" : "a-statut s-nouvelle"}>{m.traite ? "Traité" : "À traiter"}</span>
                <small>{dateHeure(m.created_at)}</small>
              </button>
              {ouvert === m.id && (
                <div className="a-fiche-corps">
                  <p className="a-message">{m.message}</p>
                  <div className="a-actions">
                    <a className="a-btn a-btn-plein" href={`mailto:${m.email}?subject=${encodeURIComponent(`Re : ${m.objet} — HCFCED`)}`}>Répondre à {m.email}</a>
                    <button className="a-btn" onClick={() => basculer(m)}>{m.traite ? "Remettre à traiter" : "Marquer comme traité"}</button>
                    {role === "super_admin" && <button className="a-btn a-danger" onClick={() => supprimer(m)}>Supprimer</button>}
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
