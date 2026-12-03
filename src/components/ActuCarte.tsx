import { Link } from "react-router-dom";
import type { Actualite } from "../lib/content";

export const dateFr = (d: string) => new Date(`${d}T12:00:00`).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" });

/** Carte d'actualité : date, titre, résumé ; « complet » affiche aussi le texte entier. */
export default function ActuCarte({ a, complet }: { a: Actualite; complet?: boolean }) {
  return (
    <article className="actu" id={a.slug}>
      {a.image && <img className="actu-img" src={a.image} alt="" width="800" height="450" loading="lazy" />}
      <div className="actu-corps">
        <time dateTime={a.date}>{dateFr(a.date)}</time>
        <h3>{a.titre}</h3>
        <p className="actu-resume">{a.resume}</p>
        {complet ? (
          <details>
            <summary>Lire la suite</summary>
            <p>{a.contenu}</p>
          </details>
        ) : (
          <Link to={`/actualites#${a.slug}`} className="actu-lien">Lire la suite →</Link>
        )}
      </div>
    </article>
  );
}
