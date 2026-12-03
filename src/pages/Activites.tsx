import { useRef } from "react";
import { Link } from "react-router-dom";
import PageHero from "../components/PageHero";
import Icone from "../components/Icone";
import { useActivites } from "../lib/data";
import { useReveal } from "../hooks/useReveal";

const ETAPES = [
  { titre: "Adhérez", texte: "Remplissez la demande en ligne." },
  { titre: "Choisissez", texte: "Ateliers, mentorat, rencontres : selon vos besoins." },
  { titre: "Participez", texte: "Les dates sont publiées dans l'agenda." },
];

export default function Activites() {
  const ACTIVITES = useActivites();
  const root = useRef<HTMLDivElement>(null);
  useReveal(root);
  return (
    <div ref={root}>
      <PageHero eyebrow="Nos activités" title="Ce que nous faisons ensemble">
        Pour apprendre, se rencontrer et faire grandir son entreprise.
      </PageHero>

      <section className="section">
        <div className="grid3 activites">
          {ACTIVITES.map((a, i) => (
            <article className="activite reveal" key={a.cle} style={{ transitionDelay: `${(i % 3) * 0.08}s` }}>
              <div className="activite-img">
                <img src={a.image ?? `/img/activites/${a.cle}.webp`} alt="" width="960" height="600" loading="lazy" />
                <span className="pilier-icone">
                  <Icone nom={a.cle} />
                </span>
              </div>
              <div className="activite-corps">
                <h3>{a.titre}</h3>
                <p>{a.texte}</p>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="section">
        <h2 className="reveal">Comment participer ?</h2>
        <ol className="histoire etapes">
          {ETAPES.map((e, i) => (
            <li className="reveal" key={e.titre} style={{ transitionDelay: `${i * 0.08}s` }}>
              <span className="h-date">Étape {i + 1}</span>
              <strong>{e.titre}</strong>
              <span>{e.texte}</span>
            </li>
          ))}
        </ol>
      </section>

      <section className="section cta reveal">
        <h2>Prête à participer ?</h2>
        <div className="actions center">
          <Link to="/adherer" className="btn btn-gold">Adhérer</Link>
          <Link to="/evenements" className="btn btn-ghost">Voir l'agenda</Link>
        </div>
      </section>
    </div>
  );
}
