import { useEffect, useState } from "react";
import { client, dateHeure, erreurLisible, exporterCsv } from "../lib";

type J = { id: number; created_at: string; email: string | null; table_nom: string; action: string; resume: string | null };
const ACTIONS: Record<string, string> = { INSERT: "Ajout", UPDATE: "Modification", DELETE: "Suppression" };
const TABLES: Record<string, string> = {
  membres_bureau: "Bureau", annuaire_membres: "Annuaire", departements: "Départements", evenements: "Événements", actualites: "Actualités",
  galerie: "Galerie", partenaires: "Partenaires", activites: "Activités", faq: "Questions fréquentes", parametres_site: "Réglages",
  demandes_adhesion: "Adhésions", messages_contact: "Messages", administrateurs: "Comptes",
};

/** Journal : qui a fait quoi, et quand (super administratrice). */
export default function Journal({ notifier }: { notifier: (m: string, ok?: boolean) => void }) {
  const [lignes, setLignes] = useState<J[]>([]);
  const [table, setTable] = useState("");
  useEffect(() => {
    (async () => {
      let q = (await client()).from("journal_activite").select("*").order("created_at", { ascending: false }).limit(300);
      if (table) q = q.eq("table_nom", table);
      const { data, error } = await q;
      if (error) notifier(erreurLisible(error), false);
      setLignes((data as J[]) ?? []);
    })();
  }, [table]);
  return (
    <section>
      <header className="a-entete">
        <div>
          <h1>Journal des actions</h1>
          <p className="a-aide">Les 300 dernières actions. « Visiteur » = envoi d'un formulaire du site.</p>
        </div>
        <button className="a-btn" onClick={() => exporterCsv("journal", lignes as unknown as Record<string, unknown>[])} disabled={!lignes.length}>Exporter</button>
      </header>
      <div className="a-barre">
        <select value={table} onChange={(e) => setTable(e.target.value)} aria-label="Filtrer">
          <option value="">Toutes les rubriques</option>
          {Object.entries(TABLES).map(([k, l]) => <option key={k} value={k}>{l}</option>)}
        </select>
      </div>
      <table className="a-table">
        <thead><tr><th>Date</th><th>Qui</th><th>Action</th><th>Rubrique</th><th>Élément</th></tr></thead>
        <tbody>
          {lignes.map((l) => (
            <tr key={l.id}>
              <td>{dateHeure(l.created_at)}</td>
              <td>{l.email ?? "Visiteur"}</td>
              <td>{ACTIONS[l.action] ?? l.action}</td>
              <td>{TABLES[l.table_nom] ?? l.table_nom}</td>
              <td>{l.resume ?? "—"}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}
