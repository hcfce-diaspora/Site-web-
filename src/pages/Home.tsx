import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { can3D } from "../hooks/use3DCapable";
import { useScrollProgress } from "../hooks/useScrollProgress";

// La 3D est chargée à part : le texte s'affiche immédiatement, le globe arrive ensuite.
const Globe = lazy(() => import("../three/Globe"));
gsap.registerPlugin(ScrollTrigger);

const PILIERS = [
  { n: "01", accent: "var(--blue-light)", titre: "Connecter", texte: "Relier les femmes chefs d'entreprise de la diaspora entre la France, l'Afrique et le monde." },
  { n: "02", accent: "var(--green)", titre: "Accompagner", texte: "Partager les expériences, ouvrir des portes, soutenir chaque projet à chaque étape." },
  { n: "03", accent: "var(--magenta)", titre: "Valoriser", texte: "Rendre visibles les réussites des femmes entrepreneures et inspirer la génération suivante." },
];

/** Effet de carte qui s'incline en 3D sous le pointeur. */
function Tilt({ children, accent }: { children: React.ReactNode; accent?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const move = (e: React.PointerEvent) => {
    const el = ref.current!, r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
    el.style.transform = `perspective(900px) rotateY(${x * 10}deg) rotateX(${-y * 10}deg) translateZ(0)`;
  };
  return (
    <div ref={ref} className="card tilt" style={{ ["--accent" as string]: accent }} onPointerMove={move} onPointerLeave={() => (ref.current!.style.transform = "")}>
      {children}
    </div>
  );
}

/** Entrée cinématographique : une seule fois par visite, jamais si les animations sont réduites. */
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

function Intro({ onDone }: { onDone: () => void }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const tl = gsap.timeline({ onComplete: onDone });
    tl.from(".intro-logo", { scale: 0.7, opacity: 0, rotateX: 25, duration: 1, ease: "power3.out" })
      .from(".intro-line", { scaleX: 0, duration: 0.7, ease: "power2.inOut" }, "-=0.3")
      .from(".intro-tag", { opacity: 0, y: 10, duration: 0.5 }, "-=0.2")
      .to(ref.current, { opacity: 0, duration: 0.8, delay: 0.5, ease: "power2.in" });
    return () => {
      tl.kill();
    };
  }, [onDone]);
  return (
    <div ref={ref} className="intro" aria-hidden="true">
      <img className="intro-logo" src="/logo-hcfce.webp" alt="" width="510" height="414" />
      <div className="intro-line" />
      <p className="intro-tag">La force d'un réseau, l'audace des femmes</p>
    </div>
  );
}

export default function Home() {
  const [with3D] = useState(can3D);
  const [intro, setIntro] = useState(shouldPlayIntro);
  const root = useRef<HTMLDivElement>(null);
  useScrollProgress();

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const ctx = gsap.context(() => {
      gsap.from(".hero > *", { y: 30, opacity: 0, duration: 1, stagger: 0.12, ease: "power3.out", delay: intro ? 2.6 : 0.2 });
      gsap.utils.toArray<HTMLElement>(".reveal").forEach((el) =>
        gsap.from(el, { y: 50, opacity: 0, duration: 0.9, ease: "power3.out", scrollTrigger: { trigger: el, start: "top 85%" } }),
      );
    }, root);
    return () => ctx.revert();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div ref={root}>
      {intro && <Intro onDone={() => setIntro(false)} />}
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
          {PILIERS.map((p) => (
            <div className="reveal" key={p.n}>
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
