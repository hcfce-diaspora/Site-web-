import { Link } from "react-router-dom";
import PageHero from "../components/PageHero";
import EventCarte from "../components/EventCarte";
import { useEvenements } from "../lib/data";

/** Agenda : événements à venir d'abord (du plus proche au plus lointain), puis les événements passés. */
export default function Evenements() {
  const EVENEMENTS = useEvenements();
  const today = new Date().toISOString().slice(0, 10);
  const aVenir = EVENEMENTS.filter((e) => e.fin >= today).sort((a, b) => a.debut.localeCompare(b.debut));
  const passes = EVENEMENTS.filter((e) => e.fin < today).sort((a, b) => b.debut.localeCompare(a.debut));
  return (
    <>
      <PageHero eyebrow="Agenda" title="Nos rencontres et événements">
        Rencontres, ateliers et salons du réseau.
      </PageHero>
      <section className="section">
        <h2 className="reveal">À venir</h2>
        {aVenir.length ? (
          <div className="ev-grille">
            {aVenir.map((e, i) => (
              <div className="reveal" key={e.slug} style={{ transitionDelay: `${(i % 3) * 0.08}s` }}>
                <EventCarte e={e} />
              </div>
            ))}
          </div>
        ) : (
          <p className="muted reveal">Les prochaines dates seront annoncées ici.</p>
        )}
      </section>
      {passes.length > 0 && (
        <section className="section">
          <h2 className="reveal">Événements passés</h2>
          <div className="ev-grille">
            {passes.map((e, i) => (
              <div className="reveal" key={e.slug} style={{ transitionDelay: `${(i % 3) * 0.08}s` }}>
                <EventCarte e={e} />
              </div>
            ))}
          </div>
        </section>
      )}
      <section className="section cta reveal">
        <h2>Ne manquez aucun rendez-vous</h2>
        <Link to="/contact" className="btn btn-ghost">Nous contacter</Link>
      </section>
    </>
  );
}
