import { Link } from "react-router-dom";
import PageHero from "../components/PageHero";
import { useBureau } from "../lib/data";
import BureauGrille from "../components/BureauGrille";

export default function Bureau() {
  const BUREAU = useBureau();
  return (
    <>
      <PageHero eyebrow="Bureau exécutif 2026" title="Les femmes qui font vivre le Haut Conseil">
        Leadership, engagement, impact : découvrez les visages et les fonctions des membres du bureau.
      </PageHero>
      <section className="section">
        <BureauGrille membres={BUREAU} />
      </section>
      <section className="section cta reveal">
        <h2>Envie de vous engager à leurs côtés ?</h2>
        <Link to="/adherer" className="btn btn-gold">Rejoindre le réseau</Link>
      </section>
    </>
  );
}
