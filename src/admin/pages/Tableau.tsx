import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import I from "../Icones";
import { client, dateHeure, DROITS, type Role } from "../lib";

type Stat = { label: string; valeur: number; lien: string; icone: string; ton: "magenta" | "vert" | "bleu" | "jaune"; alerte?: boolean };
type ACompleter = { label: string; nombre: number; lien: string };
type Ligne = Record<string, string | boolean | null> & { id: string };

export const STATUTS: Record<string, string> = { nouvelle: "Nouvelle", en_cours: "En cours", acceptee: "Acceptée", refusee: "Refusée" };
const ACTIONS: Record<string, string> = { INSERT: "a ajouté", UPDATE: "a modifié", DELETE: "a supprimé" };
const RUBRIQUES: Record<string, string> = {
  membres_bureau: "le bureau", annuaire_membres: "l'annuaire", departements: "un département", departement_membres: "une équipe", evenements: "un événement",
  actualites: "une actualité", galerie: "la galerie", partenaires: "un partenaire", activites: "une activité", faq: "une question", parametres_site: "les réglages",
  demandes_adhesion: "une demande", messages_contact: "un message", administrateurs: "un compte",
};

/** Accueil de l'administration : à traiter, chiffres, actions rapides, éléments à compléter, activité récente. */
export default function Tableau({ role, nom }: { role: Role; nom: string }) {
  const [stats, setStats] = useState<Stat[]>([]);
  const [manques, setManques] = useState<ACompleter[]>([]);
  const [demandes, setDemandes] = useState<Ligne[]>([]);
  const [messages, setMessages] = useState<Ligne[]>([]);
  const [journal, setJournal] = useState<Ligne[]>([]);
  const contenus = DROITS.contenus.includes(role);
  const adhesions = DROITS.adhesions.includes(role);

  useEffect(() => {
    (async () => {
      const sb = await client();
      const compte = async (t: string, f?: (q: any) => any) => {
        let q: any = sb.from(t).select("id", { count: "exact", head: true });
        if (f) q = f(q);
        return ((await q) as { count: number | null }).count ?? 0;
      };
      const today = new Date().toISOString().slice(0, 10);
      const s: Stat[] = [];
      if (adhesions) {
        s.push({ label: "Demandes d'adhésion à traiter", valeur: await compte("demandes_adhesion", (q) => q.eq("statut", "nouvelle")), lien: "/adhesions", icone: "adhesion", ton: "magenta", alerte: true });
        s.push({ label: "Messages à traiter", valeur: await compte("messages_contact", (q) => q.eq("traite", false)), lien: "/messages", icone: "message", ton: "magenta", alerte: true });
        const d = await sb.from("demandes_adhesion").select("id, created_at, prenom, nom, entreprise, statut").order("created_at", { ascending: false }).limit(5);
        setDemandes((d.data as Ligne[]) ?? []);
        const m = await sb.from("messages_contact").select("id, created_at, nom, objet, traite").order("created_at", { ascending: false }).limit(5);
        setMessages((m.data as Ligne[]) ?? []);
      }
      s.push({ label: "Membres dans l'annuaire", valeur: await compte("annuaire_membres", (q) => q.eq("publie", true)), lien: "/contenus/annuaire", icone: "annuaire", ton: "vert" });
      if (contenus) {
        s.push({ label: "Événements à venir", valeur: await compte("evenements", (q) => q.gte("fin", today)), lien: "/contenus/evenements", icone: "evenements", ton: "bleu" });
        s.push({ label: "Actualités publiées", valeur: await compte("actualites", (q) => q.eq("publie", true)), lien: "/contenus/actualites", icone: "actualites", ton: "jaune" });
        s.push({ label: "Partenaires", valeur: await compte("partenaires"), lien: "/contenus/partenaires", icone: "partenaires", ton: "vert" });

        // Ce qui manque encore sur le site
        const [depts, equipes] = await Promise.all([sb.from("departements").select("id"), sb.from("departement_membres").select("departement_id, role")]);
        const sansResp = ((depts.data ?? []) as { id: string }[]).filter(
          (d) => !((equipes.data ?? []) as { departement_id: string; role: string }[]).some((e) => e.departement_id === d.id && e.role === "responsable"),
        ).length;
        const m: ACompleter[] = [
          { label: "événements sans affiche ni photo", nombre: await compte("evenements", (q) => q.is("image_url", null)), lien: "/contenus/evenements" },
          { label: "actualités en brouillon", nombre: await compte("actualites", (q) => q.eq("publie", false)), lien: "/contenus/actualites" },
          { label: "départements sans responsable", nombre: sansResp, lien: "/equipes" },
          { label: "départements sans image", nombre: await compte("departements", (q) => q.is("image_url", null)), lien: "/contenus/departements" },
          { label: "fiches annuaire non publiées", nombre: await compte("annuaire_membres", (q) => q.eq("publie", false)), lien: "/contenus/annuaire" },
        ];
        setManques(m.filter((x) => x.nombre > 0));
      }
      setStats(s);
      if (role === "super_admin") {
        const j = await sb.from("journal_activite").select("id, created_at, email, table_nom, action, resume").order("created_at", { ascending: false }).limit(6);
        setJournal((j.data as Ligne[]) ?? []);
      }
    })();
  }, [role, adhesions, contenus]);

  const jour = new Date().toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long", year: "numeric" });

  return (
    <section className="a-tableau">
      <header className="a-accueil">
        <div>
          <p className="a-date">{jour}</p>
          <h1>Bonjour {nom.split(" ")[0]} 👋</h1>
          <p className="a-aide">Voici ce qui demande votre attention aujourd'hui.</p>
        </div>
        <a className="a-btn" href="/" target="_blank" rel="noopener"><I n="externe" /> Voir le site</a>
      </header>

      <div className="a-stats">
        {stats.map((s) => (
          <Link key={s.label} to={s.lien} className={`a-stat t-${s.ton}${s.alerte && s.valeur > 0 ? " alerte" : ""}`}>
            <span className="a-stat-ico"><I n={s.icone} /></span>
            <strong>{s.valeur}</strong>
            <span>{s.label}</span>
          </Link>
        ))}
      </div>

      {contenus && (
        <div className="a-carte">
          <h2>Actions rapides</h2>
          <div className="a-rapides">
            <Link to="/contenus/evenements?nouveau=1"><I n="evenements" /> Ajouter un événement</Link>
            <Link to="/contenus/actualites?nouveau=1"><I n="actualites" /> Publier une actualité</Link>
            <Link to="/contenus/annuaire?nouveau=1"><I n="annuaire" /> Ajouter une membre</Link>
            <Link to="/contenus/galerie?nouveau=1"><I n="galerie" /> Ajouter une photo</Link>
            <Link to="/contenus/partenaires?nouveau=1"><I n="partenaires" /> Ajouter un partenaire</Link>
            <Link to="/reglages"><I n="reglages" /> Modifier les textes</Link>
          </div>
        </div>
      )}

      <div className="a-deux">
        {adhesions && (
          <div className="a-carte">
            <div className="a-carte-tete">
              <h2>Dernières demandes d'adhésion</h2>
              <Link to="/adhesions">Tout voir</Link>
            </div>
            {demandes.length ? (
              <ul className="a-mini">
                {demandes.map((d) => (
                  <li key={d.id}>
                    <Link to={`/adhesions#${d.id}`}>
                      <strong>{d.prenom} {d.nom}</strong>
                      <span>{d.entreprise}</span>
                    </Link>
                    <span className={`a-statut s-${d.statut}`}>{STATUTS[String(d.statut)]}</span>
                    <small>{dateHeure(String(d.created_at))}</small>
                  </li>
                ))}
              </ul>
            ) : <p className="a-vide"><I n="adhesion" /> Aucune demande pour l'instant.</p>}
          </div>
        )}
        {adhesions && (
          <div className="a-carte">
            <div className="a-carte-tete">
              <h2>Derniers messages</h2>
              <Link to="/messages">Tout voir</Link>
            </div>
            {messages.length ? (
              <ul className="a-mini">
                {messages.map((m) => (
                  <li key={m.id}>
                    <Link to={`/messages#${m.id}`}>
                      <strong>{m.nom}</strong>
                      <span>{m.objet}</span>
                    </Link>
                    <span className={m.traite ? "a-statut s-acceptee" : "a-statut s-nouvelle"}>{m.traite ? "Traité" : "À traiter"}</span>
                    <small>{dateHeure(String(m.created_at))}</small>
                  </li>
                ))}
              </ul>
            ) : <p className="a-vide"><I n="message" /> Aucun message pour l'instant.</p>}
          </div>
        )}
        {contenus && (
          <div className="a-carte">
            <h2>À compléter sur le site</h2>
            {manques.length ? (
              <ul className="a-manques">
                {manques.map((m) => (
                  <li key={m.label}>
                    <Link to={m.lien}><em>{m.nombre}</em> {m.label} <span aria-hidden="true">→</span></Link>
                  </li>
                ))}
              </ul>
            ) : <p className="a-vide a-vide-ok"><I n="ok" /> Tout est complet. Bravo !</p>}
          </div>
        )}
        {role === "super_admin" && (
          <div className="a-carte">
            <div className="a-carte-tete">
              <h2>Activité récente</h2>
              <Link to="/journal">Journal</Link>
            </div>
            {journal.length ? (
              <ul className="a-fil">
                {journal.map((j) => (
                  <li key={j.id}>
                    <span className={`a-point a-${String(j.action).toLowerCase()}`} aria-hidden="true" />
                    <span>
                      <strong>{j.email ? String(j.email).split("@")[0] : "Visiteur"}</strong> {ACTIONS[String(j.action)] ?? j.action} {RUBRIQUES[String(j.table_nom)] ?? j.table_nom}
                      {j.resume && <> : <em>{j.resume}</em></>}
                    </span>
                    <small>{dateHeure(String(j.created_at))}</small>
                  </li>
                ))}
              </ul>
            ) : <p className="a-vide">Aucune action enregistrée.</p>}
          </div>
        )}
      </div>
    </section>
  );
}
