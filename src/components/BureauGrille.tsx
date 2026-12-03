import type { Membre } from "../lib/content";

/** Membres du bureau en cartes simples : photo (buste), nom, fonction. */
export default function BureauGrille({ membres }: { membres: (Membre & { biographie?: string })[] }) {
  return (
    <ul className="annuaire-grille bureau-grille">
      {membres.map((b, i) => (
        <li className="reveal" key={b.slug} style={{ transitionDelay: `${(i % 4) * 0.06}s` }}>
          <article className="fiche-carte statique">
            <div className="fc-photo">
              <img src={b.photo.replace(".webp", "-400.webp")} alt={`Portrait de ${b.nom}`} width="400" height="505" loading="lazy" />
            </div>
            <div className="fc-corps">
              <h3>{b.nom}</h3>
              <p className={i === 0 ? "bg-fonction presidente" : "bg-fonction"}>{b.fonction}</p>
              {b.biographie && <p className="fc-ent">{b.biographie}</p>}
            </div>
          </article>
        </li>
      ))}
    </ul>
  );
}
