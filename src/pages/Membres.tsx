import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import PageHero from "../components/PageHero";
import { FicheCarte, FicheDetail } from "../components/Annuaire";
import { useAnnuaire, useDepartements } from "../lib/data";

const norm = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

export default function Membres() {
  const ANNUAIRE = useAnnuaire();
  const DEPTS = useDepartements();
  const { hash } = useLocation();
  const navigate = useNavigate();
  const [q, setQ] = useState("");
  const [secteur, setSecteur] = useState("");
  const dlg = useRef<HTMLDialogElement>(null);

  // La fiche ouverte suit l'adresse (/membres#slug) : lien partageable, bouton « retour » du navigateur.
  const ouverte = ANNUAIRE.find((m) => m.slug === decodeURIComponent(hash.slice(1)));
  useEffect(() => {
    if (!ouverte) dlg.current?.close();
    else if (!dlg.current?.open) dlg.current?.showModal();
  }, [ouverte]);
  const ouvrir = (slug: string) => navigate(`/membres#${slug}`);
  const fermer = () => ouverte && navigate("/membres", { replace: true });

  const secteurs = useMemo(() => [...new Set(ANNUAIRE.filter((m) => !m.fonction).map((m) => m.secteur).filter(Boolean))].sort(), [ANNUAIRE]);
  const liste = ANNUAIRE.filter((m) => {
    if (secteur && m.secteur !== secteur) return false;
    if (!q) return true;
    const t = norm([m.nom, m.entreprise, m.secteur, m.activite, m.ville, m.pays, ...m.services].join(" "));
    return norm(q).split(/\s+/).every((w) => t.includes(w));
  });

  // L'annuaire liste les membres ; le bureau est présenté dans « À propos » (sa fiche reste accessible par lien).
  const membres = liste.filter((m) => !m.fonction);

  return (
    <>
      <PageHero eyebrow="Annuaire" title="Les entreprises de nos membres">
        Trouvez une entrepreneure, un savoir-faire, un service.
      </PageHero>

      <section className="section">
        <div className="annuaire-outils reveal" role="search">
          <label>
            <span className="sr">Rechercher une membre, une entreprise ou une activité</span>
            <input type="search" placeholder="Rechercher : nom, entreprise, activité, ville…" value={q} onChange={(e) => setQ(e.target.value)} />
          </label>
          {secteurs.length > 0 && (
            <div className="filtres" aria-label="Filtrer par secteur">
              <button type="button" className={secteur ? "" : "on"} onClick={() => setSecteur("")}>Tous</button>
              {secteurs.map((s) => (
                <button type="button" key={s} className={secteur === s ? "on" : ""} onClick={() => setSecteur(s)}>
                  {s}
                </button>
              ))}
            </div>
          )}
          <p className="muted annuaire-compte" aria-live="polite">
            {membres.length} membre{membres.length > 1 ? "s" : ""}
          </p>
        </div>

        {q && membres.length === 0 && <p className="muted center-text">Aucune membre ne correspond à cette recherche.</p>}

        {membres.length > 0 ? (
          <ul className="annuaire-grille">
            {membres.map((m, i) => (
              <li className="reveal" key={m.slug} id={m.slug} style={{ transitionDelay: `${(i % 4) * 0.06}s` }}>
                <FicheCarte m={m} onOpen={() => ouvrir(m.slug)} />
              </li>
            ))}
          </ul>
        ) : (
          !q && (
            <p className="muted reveal">
              Les fiches des membres seront publiées ici, avec leur accord. Le bureau est présenté dans{" "}
              <Link to="/a-propos#bureau">À propos</Link>.
            </p>
          )
        )}
      </section>

      <section className="section cta reveal">
        <h2>Vous êtes membre ? Complétez votre fiche</h2>
        <Link to="/contact" className="btn btn-gold">Mettre à jour ma fiche</Link>
      </section>

      <dialog ref={dlg} className="fiche-dialog" aria-labelledby="fiche-titre" onClose={fermer} onClick={(e) => e.target === dlg.current && fermer()}>
        {ouverte && (
          <FicheDetail
            m={ouverte}
            departements={DEPTS.flatMap((d) => d.equipe.filter((e) => e.slug === ouverte.slug).map((e) => ({ slug: d.slug, titre: d.titre, role: e.role })))}
          />
        )}
        <button className="round close" onClick={fermer} aria-label="Fermer la fiche">✕</button>
      </dialog>
    </>
  );
}
