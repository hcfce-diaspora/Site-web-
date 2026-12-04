import { useRef } from "react";
import { Link } from "react-router-dom";
import PageHero from "../components/PageHero";
import Icone from "../components/Icone";
import ActCarte from "../components/ActCarte";
import { useActivites } from "../lib/data";
import { useReveal } from "../hooks/useReveal";

const COULEURS = ["var(--green)", "var(--magenta)", "#d9a800"];
const ETAPES = [
  { icone: "reseau", titre: "Adhérez", texte: "Une demande en ligne, étudiée par le bureau." },
  { icone: "projets", titre: "Choisissez", texte: "Ateliers, mentorat ou rencontres, selon vos besoins." },
  { icone: "visibilite", titre: "Participez", texte: "Les dates sont publiées dans l'agenda." },
];

/** Nos activités : cartes illustrées (photos de membres), parcours en 3 étapes, appel à rejoindre. */
export default function Activites() {
  const ACTIVITES = useActivites();
  const root = useRef<HTMLDivElement>(null);
  useReveal(root);
  return (
    <div ref={root} className="page-activites">
      <PageHero eyebrow="Nos activités" title="Ce que nous faisons ensemble">
        Apprendre, se rencontrer et faire grandir son entreprise, entre femmes qui entreprennent.
      </PageHero>

      <section className="section">
        <ul className="act-mots reveal" aria-label="Nos priorités">
          <li><Icone nom="formation" /> Se former</li>
          <li><Icone nom="reseau" /> Se rencontrer</li>
          <li><Icone nom="international" /> Se développer</li>
        </ul>
        <div className="act-grille">
          {ACTIVITES.map((a, i) => <ActCarte a={a} i={i} key={a.cle} />)}
        </div>
      </section>

      <section className="section">
        <div className="mission-head">
          <p className="eyebrow reveal">En pratique</p>
          <h2 className="reveal">Comment participer ?</h2>
        </div>
        <ol className="act-etapes reveal">
          {ETAPES.map((e, i) => (
            <li className="reveal" key={e.titre} style={{ transitionDelay: `${i * 0.25}s`, ["--ac" as string]: COULEURS[i], ["--i" as string]: i }}>
              <span className="act-etape-icone"><Icone nom={e.icone} /></span>
              <span className="act-etape-num">Étape {i + 1}</span>
              <strong>{e.titre}</strong>
              <span className="act-etape-texte">{e.texte}</span>
            </li>
          ))}
        </ol>
      </section>

      <section className="section">
        <div className="act-appel reveal">
          <div>
            <h2>Prête à participer ?</h2>
            <p>Rejoignez le réseau et accédez à toutes nos activités.</p>
          </div>
          <div className="actions">
            <Link to="/adherer" className="btn btn-plein">Adhérer</Link>
            <Link to="/evenements" className="btn btn-ghost">Voir l'agenda</Link>
          </div>
        </div>
      </section>
    </div>
  );
}
