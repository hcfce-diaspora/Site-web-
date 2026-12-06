import { useEffect, useState, type ReactNode } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { SITE } from "../lib/site";
import { SocialIcon } from "./SocialIcon";
import { useReglages } from "../lib/data";
import JoinTransition from "./JoinTransition";

/** Menu principal ; « À propos » regroupe tout ce qui présente l'association (comme sur les sites de réseaux comparables). */
const NAV: { to: string; label: string; sous?: [string, string][] }[] = [
  {
    to: "/a-propos",
    label: "À propos",
    sous: [
      ["/a-propos", "Qui sommes-nous"],
      ["/a-propos#bureau", "Le bureau"],
      ["/departements", "Les départements"],
      ["/partenaires", "Nos partenaires"],
    ],
  },
  { to: "/activites", label: "Nos activités" },
  { to: "/evenements", label: "Événements" },
  {
    to: "/actualites",
    label: "Actualités",
    sous: [
      ["/actualites", "Toutes les actualités"],
      ["/galerie", "Galerie photos et vidéos"],
    ],
  },
  { to: "/membres", label: "Annuaire" },
  { to: "/contact", label: "Contact" },
];

export default function Layout({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const [defile, setDefile] = useState(false);
  const [haut, setHaut] = useState(false);
  useEffect(() => {
    // Barre de progression de lecture + en-tête « posé » après défilement (léger, sans bibliothèque)
    let attente = 0;
    const maj = () => {
      attente = 0;
      const y = window.scrollY;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      document.documentElement.style.setProperty("--lu", String(max > 0 ? Math.min(1, y / max) : 0));
      setDefile(y > 12);
      setHaut(y > 900);
    };
    const surDefil = () => { if (!attente) attente = requestAnimationFrame(maj); };
    maj();
    window.addEventListener("scroll", surDefil, { passive: true });
    window.addEventListener("resize", surDefil);
    return () => { window.removeEventListener("scroll", surDefil); window.removeEventListener("resize", surDefil); };
  }, []);
  const { pathname } = useLocation();
  useEffect(() => {
    setOpen(false);
  }, [pathname]);
  // Menu mobile ouvert : la page ne défile plus derrière, la touche Échap le ferme.
  useEffect(() => {
    document.body.classList.toggle("menu-open", open);
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);
  const R = useReglages();
  const [bandeauFerme, setBandeauFerme] = useState(false);

  return (
    <>
      <a className="skip" href="#contenu">Aller au contenu</a>
      {R.bandeau && !bandeauFerme && (
        <div className="bandeau" role="status">
          <p>{R.bandeau}</p>
          <button onClick={() => setBandeauFerme(true)} aria-label="Fermer l'annonce">✕</button>
        </div>
      )}
      <div className="progression" aria-hidden="true" />
      <header className={defile ? "header defile" : "header"}>
        <Link to="/" className="brand" aria-label="Accueil">
          <img className="brand-logo" src="/logo-hcfce-sm.webp" alt={SITE.nom} width="239" height="207" fetchPriority="high" />
          <span className="brand-slogan">« {R.slogan} »</span>
        </Link>
        <button className={open ? "burger is-open" : "burger"} aria-expanded={open} aria-controls="menu" aria-label={open ? "Fermer le menu" : "Ouvrir le menu"} onClick={() => setOpen(!open)}>
          <span />
          <span />
          <span />
        </button>
        <nav id="menu" className={open ? "nav open" : "nav"} aria-label="Navigation principale">
          {NAV.map((n, i) =>
            n.sous ? (
              <div className="nav-groupe" key={n.to} style={{ ["--d" as string]: `${0.05 + i * 0.05}s` }}>
                <NavLink to={n.to} className={n.sous.some(([to]) => to.split("#")[0] === pathname) ? "active" : ""} aria-haspopup="true">
                  {n.label}
                  <svg className="chevron" viewBox="0 0 12 12" aria-hidden="true">
                    <path d="m3 4.5 3 3 3-3" />
                  </svg>
                </NavLink>
                <div className="sous-menu">
                  {n.sous.map(([to, label]) => (
                    <Link key={to} to={to}>
                      {label}
                    </Link>
                  ))}
                </div>
              </div>
            ) : (
              <NavLink key={n.to} to={n.to} style={{ ["--d" as string]: `${0.05 + i * 0.05}s` }}>
                {n.label}
              </NavLink>
            ),
          )}
          <NavLink to="/faire-un-don" className="nav-don" style={{ ["--d" as string]: "0.35s" }}>
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z" fill="currentColor" /></svg>
            Faire un don
          </NavLink>
          <NavLink to="/adherer" className="btn btn-gold" style={{ ["--d" as string]: "0.4s" }}>Adhérer</NavLink>
          <div className="nav-socials">
            {R.reseaux.map((r) => (
              <a key={r.nom} href={r.url} target="_blank" rel="noopener noreferrer" aria-label={r.nom}>
                <SocialIcon name={r.nom} />
              </a>
            ))}
          </div>
        </nav>
      </header>

      <JoinTransition />
      <main id="contenu">{children}</main>

      <button className={haut ? "remonter visible" : "remonter"} onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })} aria-label="Remonter en haut de la page" tabIndex={haut ? 0 : -1}>
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 19V5M5 12l7-7 7 7" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
      </button>
      <footer className="footer">
        <div className="footer-grid">
          <div className="footer-brand">
            <img className="footer-logo" src="/logo-hcfce-sm.webp" alt={SITE.nom} width="239" height="207" loading="lazy" />
            <p>{SITE.devise}.</p>
            <div className="socials">
              {R.reseaux.map((r) => (
                <a key={r.nom} href={r.url} target="_blank" rel="noopener noreferrer" aria-label={`${SITE.sigle} sur ${r.nom}`} title={r.nom}>
                  <SocialIcon name={r.nom} />
                </a>
              ))}
            </div>
          </div>
          <nav className="footer-col" aria-label="L'association">
            <h2>L'association</h2>
            <Link to="/a-propos">Qui sommes-nous</Link>
            <Link to="/a-propos#bureau">Le bureau</Link>
            <Link to="/departements">Les départements</Link>
            <Link to="/partenaires">Nos partenaires</Link>
          </nav>
          <nav className="footer-col" aria-label="Agir">
            <h2>Agir</h2>
            <Link to="/activites">Nos activités</Link>
            <Link to="/evenements">Événements</Link>
            <Link to="/actualites">Actualités</Link>
            <Link to="/membres">Annuaire</Link>
            <Link to="/galerie">Galerie</Link>
            <Link to="/adherer">Adhésion et paiement</Link>
            <Link to="/faire-un-don">Faire un don</Link>
          </nav>
          <div className="footer-col">
            <h2>Nous joindre</h2>
            <address>
              {R.adresse_rue}
              <br />
              {R.adresse_ville}
            </address>
            <a href={`mailto:${R.email}`}>{R.email}</a>
            {R.telephone && <a href={`tel:${R.telephone.replace(/[^0-9+]/g, "")}`}>{R.telephone}</a>}
          </div>
        </div>
        <div className="footer-bottom">
          <p>
            © {new Date().getFullYear()} {SITE.sigle} · Association loi 1901 · RNA {SITE.rna} · SIREN {SITE.siren}
          </p>
          <nav aria-label="Liens légaux">
            <Link to="/mentions-legales">Mentions légales</Link>
            <Link to="/confidentialite">Confidentialité</Link>
          </nav>
        </div>
      </footer>
    </>
  );
}
