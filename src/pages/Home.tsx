import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { can3D } from "../hooks/use3DCapable";
import { useScrollProgress } from "../hooks/useScrollProgress";
import { useReveal } from "../hooks/useReveal";

// La 3D est chargée à part : le texte s'affiche immédiatement, le globe arrive ensuite.
const loadGlobe = () => import("../three/Globe");
const Globe = lazy(loadGlobe);

const PILIERS = [
  { n: "01", accent: "var(--blue-light)", titre: "Connecter", texte: "Relier les femmes chefs d'entreprise de la diaspora entre la France, l'Afrique et le monde." },
  { n: "02", accent: "var(--green)", titre: "Accompagner", texte: "Partager les expériences, ouvrir des portes, soutenir chaque projet à chaque étape." },
  { n: "03", accent: "var(--magenta)", titre: "Valoriser", texte: "Rendre visibles les réussites des femmes entrepreneures et inspirer la génération suivante." },
];

/** Effet de carte qui s'incline en 3D sous le pointeur (souris uniquement). */
function Tilt({ children, accent }: { children: React.ReactNode; accent?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const move = (e: React.PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    const el = ref.current!, r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
    el.style.transform = `perspective(900px) rotateY(${x * 10}deg) rotateX(${-y * 10}deg)`;
  };
  return (
    <div ref={ref} className="card tilt" style={{ ["--accent" as string]: accent }} onPointerMove={move} onPointerLeave={() => (ref.current!.style.transform = "")}>
      {children}
    </div>
  );
}

/** Entrée animée : une seule fois par visite, jamais si les animations sont réduites. */
function shouldPlayIntro() {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return false;
  try {
    if (sessionStorage.getItem("hcfced-intro")) return false;
    sessionStorage.setItem("hcfced-intro", "1");
  } catch {
    /* stockage indisponible : on joue l'entrée */
  }
  return true;
}

export default function Home() {
  const [with3D] = useState(can3D);
  const [intro, setIntro] = useState(shouldPlayIntro);
  const root = useRef<HTMLDivElement>(null);
  useScrollProgress();
  useReveal(root);

  useEffect(() => {
    if (!intro) return;
    const t = setTimeout(() => setIntro(false), 1700); // durée de l'animation CSS .intro
    return () => clearTimeout(t);
  }, [intro]);

  return (
    <div ref={root} className={intro ? "home with-intro" : "home"}>
      {intro && (
        <div className="intro" aria-hidden="true">
          <img className="intro-logo" src="/logo-hcfce.webp" alt="" width="510" height="414" fetchPriority="high" />
          <div className="intro-line" />
        </div>
      )}
      <div className="scene" aria-hidden="true">
        {with3D ? (
          <Suspense fallback={<div className="orb" />}>
            <Globe />
          </Suspense>
        ) : (
          <div className="orb" />
        )}
      </div>

      <section className="hero">
        <p className="eyebrow">Entreprendre • Transmettre • Rayonner</p>
        <h1>
          La force d'un réseau,
          <br />
          <em>l'audace des femmes.</em>
        </h1>
        <p className="lead">
          Le Haut Conseil des Femmes Chefs d'Entreprise de la Diaspora promeut l'entrepreneuriat féminin et relie celles qui
          entreprennent entre la France, l'Afrique et le monde.
        </p>
        <div className="actions">
          <Link to="/adherer" className="btn btn-gold">Rejoindre le réseau</Link>
          <Link to="/le-hcfced" className="btn btn-ghost">Découvrir le HCFCED</Link>
        </div>
        <span className="scroll-hint" aria-hidden="true">Défiler</span>
      </section>

      <section className="section">
        <h2 className="reveal">Nos trois piliers</h2>
        <div className="grid3">
          {PILIERS.map((p, i) => (
            <div className="reveal" style={{ transitionDelay: `${i * 0.1}s` }} key={p.n}>
              <Tilt accent={p.accent}>
                <span className="num">{p.n}</span>
                <h3>{p.titre}</h3>
                <p>{p.texte}</p>
              </Tilt>
            </div>
          ))}
        </div>
      </section>

      <section className="section">
        <div className="split reveal">
          <div>
            <p className="eyebrow">Le bureau</p>
            <h2>Des femmes qui portent le réseau</h2>
            <p className="lead">Découvrez les membres du bureau et les responsables des six départements du HCFCED.</p>
            <Link to="/bureau" className="btn btn-ghost">Voir le bureau</Link>
          </div>
          <div className="stack" aria-hidden="true">
            {[0, 1, 2].map((i) => (
              <div key={i} className="portrait" style={{ ["--i" as string]: i }}>
                <span>Portrait à venir</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="panel reveal">
          <p className="eyebrow">Agenda</p>
          <h2>Les prochains événements</h2>
          <p className="lead">Rencontres, ateliers et soirées du réseau seront publiés ici dès leur annonce.</p>
          <Link to="/evenements" className="btn btn-ghost">Voir l'agenda</Link>
        </div>
      </section>

      <section className="section cta reveal">
        <h2>Vous êtes cheffe d'entreprise de la diaspora ?</h2>
        <p className="lead">Rejoignez un réseau qui vous ressemble et qui vous fait grandir.</p>
        <Link to="/adherer" className="btn btn-gold">Faire une demande d'adhésion</Link>
      </section>
    </div>
  );
}
