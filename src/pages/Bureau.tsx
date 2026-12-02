import { Link } from "react-router-dom";
import PageHero from "../components/PageHero";
import { useBureau } from "../lib/data";
import Presentation from "../components/Presentation";

export default function Bureau() {
  const BUREAU = useBureau();
  return (
    <>
      <PageHero eyebrow="Bureau exécutif 2026" title="Les femmes qui font vivre le Haut Conseil">
        Leadership, engagement, impact : découvrez les visages et les fonctions des membres du bureau.
      </PageHero>
      <Presentation
        label="Présentation des membres du bureau"
        slides={BUREAU.map((b, i) => ({
          key: b.slug,
          photo: b.photo,
          eyebrow: `Bureau exécutif 2026 · ${String(i + 1).padStart(2, "0")}`,
          title: b.nom,
          subtitle: b.fonction,
          text: b.biographie,
          accent: ["var(--yellow)", "var(--magenta)", "var(--blue-light)", "var(--green)"][i % 4],
        }))}
      />
      <section className="section">
        <h2 className="reveal">Toute l'équipe</h2>
        <ul className="members">
          {BUREAU.map((b, k) => (
            <li className="member reveal" key={b.slug} style={{ transitionDelay: `${(k % 3) * 0.08}s` }}>
              <img src={b.photo.replace(".webp", "-400.webp")} alt={`Portrait de ${b.nom}`} width="400" height="400" loading="lazy" />
              <div>
                <h3>{b.nom}</h3>
                <p>{b.fonction}</p>
              </div>
            </li>
          ))}
        </ul>
      </section>
      <section className="section cta reveal">
        <h2>Envie de vous engager à leurs côtés ?</h2>
        <Link to="/adherer" className="btn btn-gold">Rejoindre le réseau</Link>
      </section>
    </>
  );
}
