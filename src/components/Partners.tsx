import { Link } from "react-router-dom";
import { usePartenaires } from "../lib/data";
import type { Partenaire } from "../lib/content";

const EMPLACEMENTS = 6;

/** Section partenaires : logos en défilement lent ; emplacements sobres tant que les logos ne sont pas fournis. */
export default function Partners({ titre = "Ils nous accompagnent", cta = true }: { titre?: string; cta?: boolean }) {
  const PARTENAIRES = usePartenaires();
  const vides = PARTENAIRES.length === 0;
  const items: Partenaire[] = vides ? Array.from({ length: EMPLACEMENTS }, (_, i) => ({ nom: `Emplacement ${i + 1}`, categorie: "partenaire" as const })) : PARTENAIRES;
  // Le défilement continu n'a de sens qu'avec de vrais logos ; la piste est doublée pour boucler sans saut.
  const piste = vides ? items : [...items, ...items];

  return (
    <section className="section partenaires" aria-labelledby="titre-partenaires">
      <div className="section-head">
        <div>
          <p className="eyebrow reveal">Partenaires</p>
          <h2 className="reveal" id="titre-partenaires">{titre}</h2>
        </div>
        <p className="muted reveal">Institutions, entreprises et réseaux qui soutiennent l'entrepreneuriat féminin de la diaspora.</p>
      </div>
      <div className={vides ? "logos statique reveal" : "logos reveal"}>
        <ul className="piste">
          {piste.map((p, i) => (
            <li key={`${p.nom}-${i}`} className="logo-slot" aria-hidden={i >= items.length || undefined}>
              {p.logo ? (
                p.site ? (
                  <a href={p.site} target="_blank" rel="noopener noreferrer" tabIndex={i >= items.length ? -1 : undefined}>
                    <img src={p.logo} alt={p.nom} loading="lazy" />
                  </a>
                ) : (
                  <img src={p.logo} alt={p.nom} loading="lazy" />
                )
              ) : vides ? (
                <span>Votre logo ici</span>
              ) : (
                <span>{p.nom}</span>
              )}
            </li>
          ))}
        </ul>
      </div>
      {cta && (
        <div className="part-cta reveal">
          <div>
            <strong>Devenir partenaire du HCFCED</strong>
            <span>Visibilité, engagement et accès à un réseau de dirigeantes de France, d'Afrique et du monde.</span>
          </div>
          <Link to="/partenaires" className="btn btn-plein">Proposer un partenariat</Link>
        </div>
      )}
    </section>
  );
}
