import { Link } from "react-router-dom";
import PageHero from "../components/PageHero";
import { BUREAU, DEPARTEMENTS } from "../lib/content";

export default function Departements() {
  return (
    <>
      <PageHero eyebrow="Nos missions" title="Des pôles au service de l'action">
        Chaque département porte des projets concrets et permet aux membres de contribuer selon leur expérience et leurs aspirations.
      </PageHero>
      <section className="section">
        <div className="grid3 depts">
          {DEPARTEMENTS.map((d, i) => {
            const resp = BUREAU.find((b) => b.slug === d.responsable);
            return (
              <article className="card dept reveal" style={{ ["--accent" as string]: d.couleur, transitionDelay: `${(i % 3) * 0.1}s` }} key={d.n}>
                <span className="num">{d.n}</span>
                <h3>{d.titre}</h3>
                <p>{d.texte}</p>
                {resp && (
                  <div className="dept-resp">
                    <img src={resp.photo} alt="" width="420" height="420" loading="lazy" />
                    <span>
                      Responsable
                      <strong>{resp.nom}</strong>
                    </span>
                  </div>
                )}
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
