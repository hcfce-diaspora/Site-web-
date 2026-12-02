import { Link } from "react-router-dom";
import PageHero from "../components/PageHero";
import { useEvenements } from "../lib/data";

const fmt = (d: string, opts: Intl.DateTimeFormatOptions) => new Date(`${d}T12:00:00`).toLocaleDateString("fr-FR", opts);

function statut(debut: string, fin: string) {
  const today = new Date().toISOString().slice(0, 10);
  if (today < debut) return { label: "À venir", cls: "soon" };
  if (today > fin) return { label: "Passé", cls: "past" };
  return { label: "En ce moment", cls: "now" };
}

export default function Evenements() {
  const EVENEMENTS = useEvenements();
  const list = [...EVENEMENTS].sort((a, b) => a.debut.localeCompare(b.debut));
  return (
    <>
      <PageHero eyebrow="Agenda" title="Nos rencontres et événements">
        Des moments pour se rencontrer, apprendre, exposer son savoir-faire et construire de nouvelles collaborations.
      </PageHero>
      <section className="section">
        <ol className="timeline">
          {list.map((e, i) => {
            const s = statut(e.debut, e.fin);
            const memeJour = e.debut === e.fin;
            return (
              <li className={`event reveal ${s.cls}`} key={e.titre} style={{ transitionDelay: `${i * 0.08}s` }}>
                <div className="event-date" aria-hidden="true">
                  <strong>{fmt(e.debut, { day: "numeric" })}{!memeJour && `–${fmt(e.fin, { day: "numeric" })}`}</strong>
                  <span>{fmt(e.debut, { month: "short", year: "numeric" })}</span>
                </div>
                <div className="event-body">
                  <span className={`badge ${s.cls}`}>{s.label}</span>
                  <h2>{e.titre}</h2>
                  <p className="sr">
                    {memeJour ? fmt(e.debut, { dateStyle: "full" }) : `Du ${fmt(e.debut, { dateStyle: "long" })} au ${fmt(e.fin, { dateStyle: "long" })}`}
                  </p>
                  <p>{e.texte}</p>
                  {e.lieu && <p className="event-place">📍 {e.lieu}</p>}
                </div>
              </li>
            );
          })}
        </ol>
      </section>
      <section className="section cta reveal">
        <h2>Ne manquez aucun rendez-vous</h2>
        <p className="lead">Les annonces sont aussi publiées sur nos réseaux sociaux.</p>
        <Link to="/contact" className="btn btn-ghost">Nous contacter</Link>
      </section>
    </>
  );
}
