import { Link } from "react-router-dom";
import PageHero from "../components/PageHero";
import { useAnnuaire, useDepartements } from "../lib/data";

/** Liste des départements : chaque carte mène à la page du département (responsable, équipe, actions). */
export default function Departements() {
  const PERSONNES = useAnnuaire();
  const DEPARTEMENTS = useDepartements();
  return (
    <>
      <PageHero eyebrow="Nos départements" title="Des pôles au service de l'action">
        Dix pôles pour agir ensemble. Choisissez-en un pour découvrir son équipe.
      </PageHero>
      <section className="section">
        <div className="grid3 dept-liste">
          {DEPARTEMENTS.map((d, i) => {
            const r = d.equipe.find((e) => e.role === "responsable");
            const resp = r && PERSONNES.find((p) => p.slug === r.slug);
            const n = d.equipe.length;
            return (
              <Link to={`/departements/${d.slug}`} className="card dept dept-lien reveal" key={d.slug} style={{ ["--accent" as string]: d.couleur, transitionDelay: `${(i % 3) * 0.08}s` }}>
                {d.image && (
                  <span className="dept-img">
                    <img src={d.image} alt="" width="800" height="600" loading="lazy" />
                    <span className="num">{d.n}</span>
                  </span>
                )}
                {!d.image && <span className="num">{d.n}</span>}
                <h3>{d.titre}</h3>
                <p>{d.texte}</p>
                {resp && (
                <div className="dept-resp">
                  {resp ? (
                    <>
                      <img src={/^\/img\/membres\/[a-z0-9-]+\.webp$/.test(resp.photo) ? resp.photo.replace(/\.webp$/, "-400.webp") : resp.photo} alt="" width="46" height="46" loading="lazy" />
                      <span>
                        Responsable
                        <strong>{resp.nom}</strong>
                      </span>
                    </>
                  ) : null}
                </div>
                )}
                <span className="dept-plus">
                  {n > 0 ? `${n} membre${n > 1 ? "s" : ""} · ` : ""}Voir le département →
                </span>
              </Link>
            );
          })}
        </div>
      </section>
      <section className="section cta reveal">
        <h2>Vous voulez contribuer à un département ?</h2>
        <Link to="/adherer" className="btn btn-gold">Devenir membre</Link>
      </section>
    </>
  );
}
