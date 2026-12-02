import { Link } from "react-router-dom";
import PageHero from "../components/PageHero";
import { useBureau, useDepartements } from "../lib/data";
import Presentation from "../components/Presentation";

export default function Departements() {
  const BUREAU = useBureau();
  const DEPARTEMENTS = useDepartements();
  return (
    <>
      <PageHero eyebrow="Nos missions" title="Des pôles au service de l'action">
        Chaque département porte des projets concrets et permet aux membres de contribuer selon leur expérience et leurs aspirations.
      </PageHero>
      <Presentation
        label="Présentation des départements"
        slides={DEPARTEMENTS.map((d) => {
          const resp = BUREAU.find((b) => b.slug === d.responsable);
          return {
            key: d.n,
            photo: resp?.photo,
            badge: d.n,
            eyebrow: `Département ${d.n}`,
            title: d.titre,
            subtitle: resp ? `Responsable : ${resp.nom}` : undefined,
            text: d.texte,
            accent: d.couleur,
          };
        })}
      />
      <section className="section cta reveal">
        <h2>Vous voulez contribuer à un département ?</h2>
        <p className="lead">Chaque membre peut rejoindre le pôle qui correspond à son expérience.</p>
        <Link to="/adherer" className="btn btn-gold">Devenir membre</Link>
      </section>
    </>
  );
}
