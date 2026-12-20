import { Link } from "react-router-dom";
import type { FicheMembre } from "../lib/content";


/** Logo de l'entreprise ; sans logo, un monogramme sobre aux initiales. */
export function LogoEntreprise({ m, taille = 56 }: { m: FicheMembre; taille?: number }) {
  if (m.logo) return <img className="ent-logo" src={m.logo} alt={`Logo ${m.entreprise}`} width={taille} height={taille} loading="lazy" />;
  const base = m.entreprise || m.nom;
  const initiales = base
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]!.toUpperCase())
    .join("");
  return (
    <span className="ent-logo ent-mono" style={{ width: taille, height: taille }} aria-hidden="true">
      {initiales}
    </span>
  );
}

const lieu = (m: FicheMembre) => [m.ville, m.pays].filter(Boolean).join(", ");

/** Carte d'annuaire : photo, logo, fonction au bureau, nom, entreprise, résumé ; mène à la page de la membre. */
export function FicheCarte({ m }: { m: FicheMembre; lien?: boolean; onOpen?: () => void }) {
  return (
    <Link className="fiche-carte" to={`/membres/${m.slug}`}>
      <div className="fc-photo">
        <img
          // Version allégée seulement pour les photos livrées avec le site ; une photo envoyée depuis le tableau de bord est utilisée telle quelle
          src={/^\/img\/membres\/[a-z0-9-]+\.webp$/.test(m.photo) ? m.photo.replace(/\.webp$/, "-400.webp") : m.photo}
          onError={(e) => {
            const img = e.currentTarget;
            if (img.src !== new URL(m.photo, location.href).href) img.src = m.photo;
          }}
          alt={`Portrait de ${m.nom}`}
          width="400"
          height="500"
          loading="lazy"
        />
        {m.logo && <LogoEntreprise m={m} taille={52} />}
        {m.fonction && <span className={/^présidente$/i.test(m.fonction) ? "fc-bureau presidente" : "fc-bureau"}>{/^présidente$/i.test(m.fonction) ? "Présidente" : "Bureau"}</span>}
      </div>
      <div className="fc-corps">
        {m.secteur && <p className="fc-secteur">{m.secteur}</p>}
        <h3>{m.nom}</h3>
        {m.entreprise && <p className="fc-ent">{m.entreprise}</p>}
        {m.resume && <p className="fc-resume">{m.resume}</p>}
        {lieu(m) && <p className="fc-lieu">📍 {lieu(m)}</p>}
        <span className="fc-plus" aria-hidden="true">Découvrir son activité →</span>
      </div>
    </Link>
  );
}
