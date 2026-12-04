import Icone from "./Icone";

const COULEURS = ["var(--green)", "var(--magenta)", "#d9a800"];

type Activite = { cle: string; titre: string; texte: string; image?: string };

/** Carte d'activité illustrée : utilisée à l'identique sur l'accueil et sur « Nos activités ». */
export default function ActCarte({ a, i }: { a: Activite; i: number }) {
  return (
    <article className="act-carte reveal" style={{ ["--ac" as string]: COULEURS[i % 3] }}>
      <div className="act-img">
        <img src={a.image ?? `/img/activites/${a.cle}-2.webp`} alt="" width="960" height="600" loading="lazy" />
        <span className="act-num" aria-hidden="true">{String(i + 1).padStart(2, "0")}</span>
      </div>
      <div className="act-corps">
        <span className="act-icone"><Icone nom={a.cle} /></span>
        <h3>{a.titre}</h3>
        <p>{a.texte}</p>
      </div>
    </article>
  );
}
