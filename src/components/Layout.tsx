import { useState, type ReactNode } from "react";
import { Link, NavLink } from "react-router-dom";
import { SITE } from "../lib/site";

const NAV = [
  ["/le-hcfced", "Le HCFCED"],
  ["/bureau", "Le bureau"],
  ["/departements", "Départements"],
  ["/evenements", "Événements"],
  ["/galerie", "Galerie"],
  ["/contact", "Contact"],
];

export default function Layout({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <a className="skip" href="#contenu">Aller au contenu</a>
      <header className="header">
        <Link to="/" className="brand" onClick={() => setOpen(false)}>
          <img className="brand-logo" src="/logo-hcfce-sm.webp" alt="Logo hcfce" width="134" height="110" />
          <span className="brand-text">
            <span className="brand-mark">{SITE.sigle}</span>
            <span className="brand-sub">{SITE.nom}</span>
          </span>
        </Link>
        <button className="burger" aria-expanded={open} aria-controls="menu" onClick={() => setOpen(!open)}>
          <span className="sr">Menu</span>☰
        </button>
        <nav id="menu" className={open ? "nav open" : "nav"} aria-label="Navigation principale">
          {NAV.map(([to, label]) => (
            <NavLink key={to} to={to} onClick={() => setOpen(false)}>{label}</NavLink>
          ))}
          <NavLink to="/adherer" className="btn btn-gold" onClick={() => setOpen(false)}>Adhérer</NavLink>
        </nav>
      </header>
      <main id="contenu">{children}</main>
      <footer className="footer">
        <div>
          <img className="footer-logo" src="/logo-hcfce-sm.webp" alt="Logo hcfce" width="134" height="110" loading="lazy" />
          <p><strong>{SITE.sigle}</strong> — {SITE.devise}.</p>
          <address>
            {SITE.siege.rue}, {SITE.siege.ville}
            <br />
            <a href={`mailto:${SITE.email}`}>{SITE.email}</a>
          </address>
          <div className="socials">
            {SITE.reseaux.map((r) => (
              <a key={r.nom} href={r.url} target="_blank" rel="noopener noreferrer">{r.nom}</a>
            ))}
          </div>
        </div>
        <nav aria-label="Liens légaux">
          <Link to="/contact">Contact</Link>
          <Link to="/mentions-legales">Mentions légales</Link>
          <Link to="/confidentialite">Confidentialité</Link>
        </nav>
        <p className="copy">© {new Date().getFullYear()} {SITE.sigle} — Association loi 1901 — RNA {SITE.rna} — SIREN {SITE.siren}</p>
      </footer>
    </>
  );
}
