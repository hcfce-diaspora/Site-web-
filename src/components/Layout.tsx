import { useEffect, useState, type ReactNode } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { SITE } from "../lib/site";
import { SocialIcon } from "./SocialIcon";
import JoinTransition from "./JoinTransition";

const NAV = [
  ["/le-hcfced", "Le HCFCED"],
  ["/bureau", "Le bureau"],
  ["/membres", "Membres"],
  ["/departements", "Départements"],
  ["/evenements", "Événements"],
  ["/galerie", "Galerie"],
  ["/contact", "Contact"],
];

export default function Layout({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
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

  return (
    <>
      <a className="skip" href="#contenu">Aller au contenu</a>
      <header className="header">
        <Link to="/" className="brand" aria-label="Accueil">
          <img className="brand-logo" src="/logo-hcfce-sm.webp" alt={SITE.nom} width="239" height="207" fetchPriority="high" />
          <span className="brand-slogan">« {SITE.slogan} »</span>
        </Link>
        <button className={open ? "burger is-open" : "burger"} aria-expanded={open} aria-controls="menu" aria-label={open ? "Fermer le menu" : "Ouvrir le menu"} onClick={() => setOpen(!open)}>
          <span />
          <span />
          <span />
        </button>
        <nav id="menu" className={open ? "nav open" : "nav"} aria-label="Navigation principale">
          {NAV.map(([to, label], i) => (
            <NavLink key={to} to={to} style={{ ["--d" as string]: `${0.05 + i * 0.05}s` }}>
              {label}
            </NavLink>
          ))}
          <NavLink to="/adherer" className="btn btn-gold" style={{ ["--d" as string]: "0.4s" }}>Adhérer</NavLink>
          <div className="nav-socials">
            {SITE.reseaux.map((r) => (
              <a key={r.nom} href={r.url} target="_blank" rel="noopener noreferrer" aria-label={r.nom}>
                <SocialIcon name={r.nom} />
              </a>
            ))}
          </div>
        </nav>
      </header>

      <JoinTransition />
      <main id="contenu">{children}</main>

      <footer className="footer">
        <div className="footer-grid">
          <div className="footer-brand">
            <img className="footer-logo" src="/logo-hcfce-sm.webp" alt={SITE.nom} width="239" height="207" loading="lazy" />
            <p>{SITE.devise}.</p>
            <div className="socials">
              {SITE.reseaux.map((r) => (
                <a key={r.nom} href={r.url} target="_blank" rel="noopener noreferrer" aria-label={`${SITE.sigle} sur ${r.nom}`} title={r.nom}>
                  <SocialIcon name={r.nom} />
                </a>
              ))}
            </div>
          </div>
          <nav className="footer-col" aria-label="Le réseau">
            <h2>Le réseau</h2>
            <Link to="/le-hcfced">Le HCFCED</Link>
            <Link to="/bureau">Le bureau</Link>
            <Link to="/membres">Annuaire des membres</Link>
            <Link to="/departements">Départements</Link>
            <Link to="/partenaires">Partenaires</Link>
          </nav>
          <nav className="footer-col" aria-label="Agir">
            <h2>Agir</h2>
            <Link to="/evenements">Événements</Link>
            <Link to="/galerie">Galerie</Link>
            <Link to="/adherer">Adhérer</Link>
            <Link to="/contact">Contact</Link>
          </nav>
          <div className="footer-col">
            <h2>Nous joindre</h2>
            <address>
              {SITE.siege.rue}
              <br />
              {SITE.siege.ville}
            </address>
            <a href={`mailto:${SITE.email}`}>{SITE.email}</a>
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
