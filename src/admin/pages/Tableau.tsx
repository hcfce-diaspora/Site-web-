import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { client, dateHeure, DROITS, type Role } from "../lib";

type Stat = { label: string; valeur: number | string; lien: string; alerte?: boolean };

/** Vue d'ensemble : ce qui demande une action, puis l'état des contenus. */
export default function Tableau({ role, nom }: { role: Role; nom: string }) {
  const [stats, setStats] = useState<Stat[]>([]);
  const [demandes, setDemandes] = useState<Record<string, string>[]>([]);
  const [messages, setMessages] = useState<Record<string, string>[]>([]);

  useEffect(() => {
    (async () => {
      const sb = await client();
      const compte = async (t: string, f?: (q: any) => any) => {
        let q = sb.from(t).select("id", { count: "exact", head: true });
        if (f) q = f(q);
        return (await q).count ?? 0;
      };
      const today = new Date().toISOString().slice(0, 10);
      const s: Stat[] = [];
      if (DROITS.adhesions.includes(role)) {
        s.push({ label: "Nouvelles demandes d'adhésion", valeur: await compte("demandes_adhesion", (q) => q.eq("statut", "nouvelle")), lien: "/adhesions", alerte: true });
        s.push({ label: "Messages non traités", valeur: await compte("messages_contact", (q) => q.eq("traite", false)), lien: "/messages", alerte: true });
        const d = await sb.from("demandes_adhesion").select("id, created_at, prenom, nom, entreprise, statut").order("created_at", { ascending: false }).limit(5);
        setDemandes((d.data as Record<string, string>[]) ?? []);
        const m = await sb.from("messages_contact").select("id, created_at, nom, objet, traite").order("created_at", { ascending: false }).limit(5);
        setMessages((m.data as Record<string, string>[]) ?? []);
      }
      if (DROITS.contenus.includes(role)) {
        s.push({ label: "Événements à venir", valeur: await compte("evenements", (q) => q.gte("fin", today)), lien: "/contenus/evenements" });
        s.push({ label: "Actualités en brouillon", valeur: await compte("actualites", (q) => q.eq("publie", false)), lien: "/contenus/actualites" });
        s.push({ label: "Membres du bureau", valeur: await compte("membres_bureau"), lien: "/contenus/bureau" });
        s.push({ label: "Partenaires", valeur: await compte("partenaires"), lien: "/contenus/partenaires" });
      }
      s.push({ label: "Fiches annuaire publiées", valeur: await compte("annuaire_membres", (q) => q.eq("publie", true)), lien: "/contenus/annuaire" });
      setStats(s);
    })();
  }, [role]);

  return (
    <section>
      <header className="a-entete">
        <div>
          <h1>Bonjour {nom.split(" ")[0]}</h1>
          <p className="a-aide">Voici l'essentiel du jour.</p>
        </div>
        <a className="a-btn" href="/" target="_blank" rel="noopener">Voir le site ↗</a>
      </header>

      <div className="a-stats">
        {stats.map((s) => (
          <Link key={s.label} to={s.lien} className={s.alerte && Number(s.valeur) > 0 ? "a-stat alerte" : "a-stat"}>
            <strong>{s.valeur}</strong>
            <span>{s.label}</span>
          </Link>
        ))}
      </div>

      {DROITS.adhesions.includes(role) && (
        <div className="a-deux">
          <div className="a-carte">
            <h2>Dernières demandes d'adhésion</h2>
            {demandes.length ? (
              <ul className="a-mini">
                {demandes.map((d) => (
                  <li key={d.id}>
                    <Link to={`/adhesions#${d.id}`}><strong>{d.prenom} {d.nom}</strong> · {d.entreprise}</Link>
                    <span className={`a-statut s-${d.statut}`}>{STATUTS[d.statut]}</span>
                    <small>{dateHeure(d.created_at)}</small>
                  </li>
                ))}
              </ul>
            ) : <p className="a-vide">Aucune demande pour l'instant.</p>}
          </div>
          <div className="a-carte">
            <h2>Derniers messages</h2>
            {messages.length ? (
              <ul className="a-mini">
                {messages.map((m) => (
                  <li key={m.id}>
                    <Link to={`/messages#${m.id}`}><strong>{m.nom}</strong> · {m.objet}</Link>
                    <span className={m.traite ? "a-statut s-acceptee" : "a-statut s-nouvelle"}>{m.traite ? "Traité" : "À traiter"}</span>
                    <small>{dateHeure(m.created_at)}</small>
                  </li>
                ))}
              </ul>
            ) : <p className="a-vide">Aucun message pour l'instant.</p>}
          </div>
        </div>
      )}
    </section>
  );
}

export const STATUTS: Record<string, string> = { nouvelle: "Nouvelle", en_cours: "En cours", acceptee: "Acceptée", refusee: "Refusée" };
