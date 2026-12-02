import { useState, type ReactNode } from "react";
import { Link, NavLink } from "react-router-dom";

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
          <span className="brand-mark">HCFCED</span>
          <span className="brand-sub">Haut Conseil des Femmes Cheffes d'Entreprise de la Diaspora</span>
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
          <strong>HCFCED</strong>
          <p>La force d'un réseau, l'audace des femmes.</p>
        </div>
        <nav aria-label="Liens légaux">
          <Link to="/contact">Contact</Link>
          <Link to="/mentions-legales">Mentions légales</Link>
          <Link to="/confidentialite">Confidentialité</Link>
        </nav>
        <p className="copy">© {new Date().getFullYear()} HCFCED</p>
      </footer>
    </>
  );
}
