import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import PageHero from "../components/PageHero";
import { BUREAU } from "../lib/content";

const N = BUREAU.length;
const STEP = 360 / N;

/** Carrousel 3D (CSS) : les portraits tournent sur un anneau ; flèches, clavier ou clic pour choisir. */
function Ring() {
  const [i, setI] = useState(0);
  const [auto, setAuto] = useState(() => !window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  const go = useCallback((d: number) => setI((v) => v + d), []);
  useEffect(() => {
    if (!auto) return;
    const t = setInterval(() => go(1), 3800);
    return () => clearInterval(t);
  }, [auto, go]);
  const active = ((i % N) + N) % N;
  const m = BUREAU[active];
  const stop = () => setAuto(false);

  return (
    <div className="ring-wrap" onPointerEnter={stop}>
      <div className="ring-stage" onKeyDown={(e) => { if (e.key === "ArrowRight") { stop(); go(1); } if (e.key === "ArrowLeft") { stop(); go(-1); } }}>
        <div className="ring" style={{ transform: `translateZ(calc(var(--r) * -1)) rotateY(${-i * STEP}deg)` }}>
          {BUREAU.map((b, k) => (
            <button
              key={b.slug}
              className={k === active ? "ring-card is-active" : "ring-card"}
              style={{ transform: `rotateY(${k * STEP}deg) translateZ(var(--r))` }}
              onClick={() => { stop(); setI(i + (((k - active + N + Math.floor(N / 2)) % N) - Math.floor(N / 2))); }}
              aria-label={`${b.nom}, ${b.fonction}`}
              tabIndex={k === active ? 0 : -1}
            >
              <img src={b.photo} alt="" width="420" height="420" loading="lazy" />
            </button>
          ))}
        </div>
      </div>
      <div className="ring-info" aria-live="polite">
        <h2>{m.nom}</h2>
        <p>{m.fonction}</p>
      </div>
      <div className="ring-controls">
        <button className="round" onClick={() => { stop(); go(-1); }} aria-label="Membre précédent">←</button>
        <span>{active + 1} / {N}</span>
        <button className="round" onClick={() => { stop(); go(1); }} aria-label="Membre suivant">→</button>
      </div>
    </div>
  );
}

export default function Bureau() {
  return (
    <>
      <PageHero eyebrow="Bureau exécutif 2026" title="Les femmes qui font vivre le Haut Conseil">
        Leadership, engagement, impact : découvrez les visages et les fonctions des membres du bureau.
      </PageHero>
      <section className="section">
        <Ring />
      </section>
      <section className="section">
        <h2 className="reveal">Toute l'équipe</h2>
        <ul className="members">
          {BUREAU.map((b, k) => (
            <li className="member reveal" key={b.slug} style={{ transitionDelay: `${(k % 3) * 0.08}s` }}>
              <img src={b.photo} alt={`Portrait de ${b.nom}`} width="420" height="420" loading="lazy" />
              <div>
                <h3>{b.nom}</h3>
                <p>{b.fonction}</p>
              </div>
            </li>
          ))}
        </ul>
      </section>
      <section className="section cta reveal">
        <h2>Envie de vous engager à leurs côtés ?</h2>
        <Link to="/adherer" className="btn btn-gold">Rejoindre le réseau</Link>
      </section>
    </>
  );
}
