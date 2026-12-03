import { useRef } from "react";
import { Link } from "react-router-dom";
import PageHero from "../components/PageHero";
import ActuCarte from "../components/ActuCarte";
import { useActualites } from "../lib/data";
import { useReveal } from "../hooks/useReveal";

export default function Actualites() {
  const ACTUALITES = useActualites();
  const root = useRef<HTMLDivElement>(null);
  useReveal(root);
  return (
    <div ref={root}>
      <PageHero eyebrow="Actualités" title="La vie du réseau">
        Les dernières nouvelles du HCFCED.
      </PageHero>
      <section className="section">
        <div className="actus">
          {ACTUALITES.map((a, i) => (
            <div className="reveal" key={a.slug} style={{ transitionDelay: `${(i % 3) * 0.06}s` }}>
              <ActuCarte a={a} complet />
            </div>
          ))}
        </div>
      </section>
      <section className="section cta reveal">
        <h2>En images</h2>
        <div className="actions center">
          <Link to="/galerie" className="btn btn-ghost">Voir la galerie</Link>
          <Link to="/evenements" className="btn btn-gold">Voir l'agenda</Link>
        </div>
      </section>
    </div>
  );
}
