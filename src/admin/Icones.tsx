/** Icônes au trait de l'administration (24×24, couleur héritée). */
const P: Record<string, string[]> = {
  accueil: ["M3 11l9-7 9 7", "M5 10v10h14V10", "M10 20v-6h4v6"],
  adhesion: ["M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2", "M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z", "M19 8v6", "M22 11h-6"],
  message: ["M4 4h16v12H5.2L4 17.2z", "M8 9h8", "M8 12h5"],
  reglages: ["M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z", "M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"],
  bureau: ["M12 3l2.5 5 5.5.8-4 3.9 1 5.5L12 15.6 7 18.2l1-5.5-4-3.9 5.5-.8z"],
  annuaire: ["M4 4h13a2 2 0 0 1 2 2v14H6a2 2 0 0 1-2-2z", "M8 4v16", "M11 9h5", "M11 13h4"],
  departements: ["M3 21h18", "M5 21V7l7-4 7 4v14", "M9 21v-5h6v5", "M9 10h.01M15 10h.01"],
  evenements: ["M4 5h16v15H4z", "M4 10h16", "M9 3v4M15 3v4"],
  actualites: ["M4 5h12v14H6a2 2 0 0 1-2-2z", "M16 9h3v8a2 2 0 0 1-2 2", "M7 9h6M7 13h6"],
  galerie: ["M3 5h18v14H3z", "M3 16l5-5 4 4 3-3 6 6", "M15.5 9.5h.01"],
  partenaires: ["M8 12l3 3 5-6", "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z"],
  activites: ["M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z", "M9 19h6", "M10 22h4"],
  faq: ["M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z", "M9.1 9a3 3 0 0 1 5.8 1c0 2-3 3-3 3", "M12 17h.01"],
  equipes: ["M17 21v-2a4 4 0 0 0-3-3.9", "M7 21v-2a4 4 0 0 1 3-3.9", "M12 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6z", "M19 10a2.5 2.5 0 1 0 0-5", "M5 10a2.5 2.5 0 1 1 0-5"],
  medias: ["M4 4h16v16H4z", "M9 9h.01", "M20 15l-5-5L5 20"],
  comptes: ["M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z", "M9 12l2 2 4-4"],
  journal: ["M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z", "M12 7v5l3 2"],
  sortie: ["M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4", "M16 17l5-5-5-5", "M21 12H9"],
  externe: ["M14 4h6v6", "M20 4l-9 9", "M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"],
  plus: ["M12 5v14", "M5 12h14"],
  alerte: ["M12 3l9.5 17h-19z", "M12 10v4", "M12 17h.01"],
  ok: ["M5 12l5 5 9-10"],
  cadenas: ["M5 11h14v10H5z", "M8 11V7a4 4 0 0 1 8 0v4"],
};

export default function I({ n, className = "a-ico" }: { n: string; className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
      {(P[n] ?? P.plus).map((d) => <path key={d} d={d} />)}
    </svg>
  );
}
