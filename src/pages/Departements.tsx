import { Link } from "react-router-dom";
import PageHero from "../components/PageHero";
import { useBureau, useDepartements } from "../lib/data";

export default function Departements() {
  const BUREAU = useBureau();
  const DEPARTEMENTS = useDepartements();
  return (
    <>
      <PageHero eyebrow="Nos missions" title="Des pôles au service de l'action">
        Chaque département porte des projets concrets et permet aux membres de contribuer selon leur expérience et leurs aspirations.
      </PageHero>
      <section className="section">
        <div className="grid3">
          {DEPARTEMENTS.map((d, i) => {
            const resp = BUREAU.find((b) => b.slug === d.responsable);
            return (
              <article className="card dept reveal" key={d.n} style={{ transitionDelay: `${(i % 3) * 0.08}s` }}>
                <span className="num">{d.n}</span>
                <h3>{d.titre}</h3>
                <p>{d.texte}</p>
                <div className="dept-resp">
                  {resp ? (
                    <>
                      <img src={resp.photo.replace(".webp", "-400.webp")} alt="" width="46" height="46" loading="lazy" />
                      <span>
                        Responsable
                        <strong>{resp.nom}</strong>
                      </span>
                    </>
                  ) : (
                    <span>Responsable à venir</span>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      </section>
      <section className="section cta reveal">
        <h2>Vous voulez contribuer à un département ?</h2>
        <p className="lead">Chaque membre peut rejoindre le pôle qui correspond à son expérience.</p>
        <Link to="/adherer" className="btn btn-gold">Devenir membre</Link>
      </section>
    </>
  );
}
