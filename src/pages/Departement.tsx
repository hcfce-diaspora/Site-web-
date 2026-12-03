import { Link, Navigate, useParams } from "react-router-dom";
import { FicheCarte } from "../components/Annuaire";
import { useAnnuaire, useDepartements } from "../lib/data";

const ROLE = { responsable: "Responsable du département", adjointe: "Adjointe", membre: "Membre" } as const;

/** Page d'un département : mission, actions, responsable, adjointes et membres, contact. */
export default function Departement() {
  const { slug } = useParams();
  const DEPARTEMENTS = useDepartements();
  const PERSONNES = useAnnuaire();
  const i = DEPARTEMENTS.findIndex((d) => d.slug === slug);
  const d = DEPARTEMENTS[i];
  if (!d) return <Navigate to="/departements" replace />;

  const personne = (s: string) => PERSONNES.find((p) => p.slug === s);
  const resp = d.equipe.find((e) => e.role === "responsable");
  const rp = resp && personne(resp.slug);
  const autres = d.equipe.filter((e) => e.role !== "responsable").map((e) => ({ e, p: personne(e.slug) })).filter((x) => x.p);
  const prec = DEPARTEMENTS[(i - 1 + DEPARTEMENTS.length) % DEPARTEMENTS.length]!;
  const suiv = DEPARTEMENTS[(i + 1) % DEPARTEMENTS.length]!;

  return (
    <>
      <header className="page-hero dept-hero" style={{ ["--accent" as string]: d.couleur }}>
        <div>
          <nav className="fil" aria-label="Fil d'Ariane">
            <Link to="/departements">Départements</Link> › <span>{d.titre}</span>
          </nav>
          <p className="eyebrow">Département {d.n}</p>
          <h1>{d.titre}</h1>
          <p className="lead">{d.texte}</p>
        </div>
        {d.image && <img className="dept-hero-img" src={d.image} alt="" />}
      </header>

      <section className="section dept-grille">
        <div className="dept-colonne">
          {rp ? (
            <article className="dept-responsable reveal">
              <img src={rp.photo} alt={`Portrait de ${rp.nom}`} width="900" height="1136" />
              <div>
                <p className="eyebrow">{ROLE.responsable}</p>
                <h2>{rp.nom}</h2>
                {rp.fonction && <p className="bg-fonction">{rp.fonction}</p>}
                {resp?.mission && <p>{resp.mission}</p>}
                <Link to={`/membres#${rp.slug}`} className="btn btn-ghost">Voir sa fiche</Link>
              </div>
            </article>
          ) : (
            <p className="panel muted reveal">La responsable de ce département sera bientôt annoncée.</p>
          )}
        </div>
        <div className="dept-colonne">
          {d.mission && (
            <div className="reveal">
              <h2>Notre mission</h2>
              <p className="lead">{d.mission}</p>
            </div>
          )}
          {d.actions.length > 0 && (
            <div className="reveal">
              <h2>Nos actions</h2>
              <ul className="dept-actions">
                {d.actions.map((a) => <li key={a}>{a}</li>)}
              </ul>
            </div>
          )}
          <div className="panel reveal dept-contact">
            <h2>Rejoindre ce département</h2>
            <p className="muted">Les membres du HCFCED peuvent s'engager dans le département de leur choix.</p>
            <div className="actions">
              <Link to="/adherer" className="btn btn-gold">Adhérer</Link>
              {d.email ? (
                <a href={`mailto:${d.email}`} className="btn btn-ghost">Écrire au département</a>
              ) : (
                <Link to="/contact" className="btn btn-ghost">Nous écrire</Link>
              )}
            </div>
          </div>
        </div>
      </section>

      <section className="section">
        <h2 className="reveal">L'équipe {autres.length > 0 && <small className="muted">({autres.length + (rp ? 1 : 0)} personnes)</small>}</h2>
        {autres.length ? (
          <ul className="annuaire-grille">
            {autres.map(({ e, p }) => (
              <li className="reveal" key={e.slug}>
                <div className="dept-membre">
                  <span className={`dept-role r-${e.role}`}>{ROLE[e.role]}</span>
                  <FicheCarte m={p!} lien />
                  {e.mission && <p className="dept-mission">{e.mission}</p>}
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <p className="muted reveal">Les membres de ce département seront présentées ici.</p>
        )}
      </section>

      <nav className="section dept-nav" aria-label="Autres départements">
        <Link to={`/departements/${prec.slug}`}>← {prec.n} · {prec.titre}</Link>
        <Link to={`/departements/${suiv.slug}`}>{suiv.n} · {suiv.titre} →</Link>
      </nav>
    </>
  );
}
