import { Link } from "react-router-dom";
import type { FicheMembre } from "../lib/content";
import { SocialIcon } from "./SocialIcon";

const A_COMPLETER = "À compléter";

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

/** Carte d'annuaire : photo (buste), logo, nom, entreprise, secteur, lieu. */
export function FicheCarte({ m, lien, onOpen }: { m: FicheMembre; lien?: boolean; onOpen?: () => void }) {
  const contenu = (
    <>
      <div className="fc-photo">
        <img src={m.photo.replace(".webp", "-400.webp")} alt={`Portrait de ${m.nom}`} width="400" height="505" loading="lazy" />
        <LogoEntreprise m={m} taille={52} />
      </div>
      <div className="fc-corps">
        {m.secteur && <p className="fc-secteur">{m.secteur}</p>}
        <h3>{m.nom}</h3>
        {m.fonction && <p className={/^présidente$/i.test(m.fonction) ? "bg-fonction presidente" : "bg-fonction"}>{m.fonction}</p>}
        {m.entreprise && <p className="fc-ent">{m.entreprise}</p>}
        {lieu(m) && <p className="fc-lieu">{lieu(m)}</p>}
        <span className="fc-plus" aria-hidden="true">Voir la fiche →</span>
      </div>
    </>
  );
  if (lien) return <Link className="fiche-carte" to={`/membres#${m.slug}`}>{contenu}</Link>;
  return (
    <button type="button" className="fiche-carte" onClick={onOpen} aria-haspopup="dialog">
      {contenu}
    </button>
  );
}

/** Fiche détaillée : activité, services, coordonnées professionnelles. */
export function FicheDetail({ m, departements = [] }: { m: FicheMembre; departements?: { slug: string; titre: string; role: string }[] }) {
  return (
    <article className="fiche-detail">
      <div className="fd-photo">
        <img src={m.photo} alt={`Portrait de ${m.nom}`} width="900" height="1136" />
      </div>
      <div className="fd-texte">
        <div className="fd-ent">
          <LogoEntreprise m={m} taille={64} />
          <div>
            <p className="fc-secteur">{m.secteur || "Secteur à compléter"}</p>
            <p className="fd-ent-nom">{m.entreprise || "Entreprise à compléter"}</p>
          </div>
        </div>
        <h2 id="fiche-titre">{m.nom}</h2>
        {m.fonction && <p className="fd-fonction">{m.fonction} du HCFCED</p>}

        {departements.length > 0 && (
          <>
            <h3>Départements</h3>
            <ul className="fd-depts">
              {departements.map((d) => (
                <li key={d.slug}>
                  <Link to={`/departements/${d.slug}`}>{d.titre}</Link>
                  {d.role !== "membre" && <em> · {d.role === "responsable" ? "Responsable" : "Adjointe"}</em>}
                </li>
              ))}
            </ul>
          </>
        )}

        <h3>L'activité</h3>
        <p className={m.activite ? "" : "muted"}>{m.activite || "La présentation de l'activité sera bientôt disponible."}</p>

        {m.services.length > 0 && (
          <>
            <h3>Produits et services</h3>
            <ul className="fd-services">
              {m.services.map((s) => (
                <li key={s}>{s}</li>
              ))}
            </ul>
          </>
        )}

        <dl className="fd-infos">
          <div>
            <dt>Localisation</dt>
            <dd>{lieu(m) || A_COMPLETER}</dd>
          </div>
          {m.site && (
            <div>
              <dt>Site web</dt>
              <dd>
                <a href={m.site} target="_blank" rel="noopener noreferrer">{m.site.replace(/^https:\/\/(www\.)?/, "").replace(/\/$/, "")}</a>
              </dd>
            </div>
          )}
          {m.email && (
            <div>
              <dt>E-mail</dt>
              <dd>
                <a href={`mailto:${m.email}`}>{m.email}</a>
              </dd>
            </div>
          )}
          {m.telephone && (
            <div>
              <dt>Téléphone</dt>
              <dd>
                <a href={`tel:${m.telephone.replace(/[^0-9+]/g, "")}`}>{m.telephone}</a>
              </dd>
            </div>
          )}
        </dl>
        {!!m.reseaux?.length && (
          <div className="socials">
            {m.reseaux.map((r) => (
              <a key={r.url} href={r.url} target="_blank" rel="noopener noreferrer" aria-label={`${m.nom} sur ${r.nom}`}>
                <SocialIcon name={r.nom} />
              </a>
            ))}
          </div>
        )}
      </div>
    </article>
  );
}
