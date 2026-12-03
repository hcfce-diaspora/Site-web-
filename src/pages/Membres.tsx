import { useMemo, useState } from "react";
import { Link, Navigate, useLocation } from "react-router-dom";
import PageHero from "../components/PageHero";
import { FicheCarte } from "../components/Annuaire";
import { useAnnuaire } from "../lib/data";

const norm = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

/** Annuaire : toutes les membres, recherche et filtre par domaine ; chaque carte mène à la page de la membre. */
export default function Membres() {
  const ANNUAIRE = useAnnuaire();
  const { hash } = useLocation();
  const [q, setQ] = useState("");
  const [cat, setCat] = useState("");

  const categories = useMemo(() => [...new Set(ANNUAIRE.map((m) => m.categorie).filter(Boolean) as string[])].sort(), [ANNUAIRE]);
  const liste = useMemo(
    () =>
      ANNUAIRE.filter((m) => {
        if (cat && m.categorie !== cat) return false;
        if (!q) return true;
        const t = norm([m.nom, m.entreprise, m.secteur, m.resume, m.ville, m.pays, ...m.services, ...(m.activites ?? []).map((a) => a.nom)].join(" "));
        return norm(q).split(/\s+/).every((w) => t.includes(w));
      }).sort((a, b) => a.nom.localeCompare(b.nom, "fr")),
    [ANNUAIRE, q, cat],
  );

  // Anciennes adresses (/membres#identifiant) : vers la page de la membre
  if (hash && ANNUAIRE.some((m) => m.slug === hash.slice(1))) return <Navigate to={`/membres/${hash.slice(1)}`} replace />;

  return (
    <>
      <PageHero eyebrow="Annuaire" title="Les entrepreneures du réseau">
        {ANNUAIRE.length} femmes, leurs entreprises et leurs savoir-faire. Trouvez un produit, un service, une partenaire.
      </PageHero>

      <section className="section">
        <div className="annuaire-outils reveal" role="search">
          <label>
            <span className="sr">Rechercher une membre, une entreprise ou un service</span>
            <input type="search" placeholder="Rechercher : traiteur, mariage, couture, voyage…" value={q} onChange={(e) => setQ(e.target.value)} />
          </label>
          {categories.length > 0 && (
            <div className="filtres" aria-label="Filtrer par domaine">
              <button type="button" className={cat ? "" : "on"} onClick={() => setCat("")}>Tous les domaines</button>
              {categories.map((c) => (
                <button type="button" key={c} className={cat === c ? "on" : ""} onClick={() => setCat(c)}>
                  {c}
                </button>
              ))}
            </div>
          )}
          <p className="muted annuaire-compte" aria-live="polite">
            {liste.length} entrepreneure{liste.length > 1 ? "s" : ""}
          </p>
        </div>

        <ul className="annuaire-grille">
          {liste.map((m, i) => (
            <li className="reveal" key={m.slug} style={{ transitionDelay: `${(i % 4) * 0.05}s` }}>
              <FicheCarte m={m} />
            </li>
          ))}
        </ul>
        {liste.length === 0 && <p className="muted center-text">Aucune membre ne correspond à cette recherche.</p>}
      </section>

      <section className="section cta reveal">
        <h2>Vous êtes membre ? Complétez votre fiche</h2>
        <Link to="/contact" className="btn btn-gold">Mettre à jour ma fiche</Link>
      </section>
    </>
  );
}
