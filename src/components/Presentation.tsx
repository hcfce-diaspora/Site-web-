import { useEffect, useRef, useState } from "react";

export type Slide = {
  key: string;
  photo?: string; // portrait ; sans photo, un grand numéro coloré le remplace
  badge?: string; // ex. « 01 »
  eyebrow?: string;
  title: string;
  subtitle?: string;
  text?: string;
  accent?: string;
};

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ease = (t: number) => 1 - Math.pow(1 - t, 3);

/**
 * Présentation immersive pilotée par le défilement : chaque personne arrive du fond de la scène,
 * avance vers le centre (léger balancement de marche), s'arrête dans la lumière pendant que ses
 * informations apparaissent, puis s'efface pour laisser place à la suivante.
 * Tout le contenu reste du vrai texte (lisible par Google et les lecteurs d'écran).
 * Animations réduites : simple liste.
 */
export default function Presentation({ slides, label }: { slides: Slide[]; label: string }) {
  const root = useRef<HTMLDivElement>(null);
  const figs = useRef<(HTMLDivElement | null)[]>([]);
  const infos = useRef<(HTMLDivElement | null)[]>([]);
  const [active, setActive] = useState(0);
  // Côté serveur (pages pré-générées pour Google) : version liste, entièrement lisible.
  const [reduced] = useState(() => typeof window === "undefined" || window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  const n = slides.length;

  useEffect(() => {
    if (reduced) return;
    let raf = 0;
    const update = () => {
      raf = 0;
      const el = root.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      const total = r.height - window.innerHeight;
      const p = clamp(-r.top / Math.max(total, 1));
      const f = p * n - 0.5; // position « flottante » dans la file : 0 = 1re personne au centre
      const wide = window.innerWidth > 900;
      slides.forEach((_, k) => {
        const fig = figs.current[k], info = infos.current[k];
        if (!fig || !info) return;
        const t = f - k; // < 0 : elle arrive ; 0 : au centre ; > 0 : elle repart
        let x = 0, y = 0, z = 0, rot = 0, op = 1, blur = 0;
        if (t < 0) {
          const a = ease(clamp(1 + t)); // 0 loin → 1 arrivée
          x = (1 - a) * (wide ? 34 : 18);
          z = (1 - a) * -1400;
          y = (1 - a) * -4 + Math.sin(a * Math.PI * 4) * (1 - a) * 2.2; // balancement de marche
          rot = (1 - a) * -18;
          op = clamp(a * 1.6);
          blur = (1 - a) * 10;
        } else {
          const d = ease(clamp(t * 1.4)); // elle s'efface vers la gauche
          x = d * (wide ? -42 : -30);
          z = d * -700;
          rot = d * 22;
          op = 1 - clamp(d * 1.3);
          blur = d * 8;
        }
        fig.style.transform = `translate3d(${x}vw, ${y}vh, ${z}px) rotateY(${rot}deg)`;
        fig.style.opacity = String(op);
        fig.style.filter = blur > 0.6 ? `blur(${blur.toFixed(1)}px)` : "none";
        fig.style.zIndex = String(100 - Math.round(Math.abs(t) * 10));
        const show = clamp(1 - Math.abs(t) * 2.6); // informations visibles autour du centre
        info.style.opacity = String(show);
        info.style.transform = `translateY(${(1 - show) * 30}px)`;
        info.style.visibility = show > 0.02 ? "visible" : "hidden";
      });
      setActive(Math.round(clamp(f, 0, n - 1)));
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(raf);
    };
  }, [n, reduced, slides]);

  const goTo = (k: number) => {
    const el = root.current!;
    const total = el.offsetHeight - window.innerHeight;
    window.scrollTo({ top: el.offsetTop + ((k + 0.5) / n) * total, behavior: "smooth" });
  };

  if (reduced) {
    return (
      <ul className="pres-static" aria-label={label}>
        {slides.map((s) => (
          <li key={s.key} style={{ ["--accent" as string]: s.accent }}>
            {s.photo ? <img src={s.photo} alt="" width="420" height="420" loading="lazy" /> : <span className="pres-badge">{s.badge}</span>}
            <div>
              {s.eyebrow && <p className="eyebrow">{s.eyebrow}</p>}
              <h3>{s.title}</h3>
              {s.subtitle && <p className="pres-sub">{s.subtitle}</p>}
              {s.text && <p className="muted">{s.text}</p>}
            </div>
          </li>
        ))}
      </ul>
    );
  }

  return (
    <div ref={root} className="pres" style={{ height: `${n * 85 + 100}vh` }} aria-label={label} role="region">
      <div className="pres-sticky">
        <div className="pres-light" aria-hidden="true" />
        <div className="pres-floor" aria-hidden="true" />
        <div className="pres-stage">
          {slides.map((s, k) => (
            <div key={s.key} className="pres-fig" ref={(el) => { figs.current[k] = el; }} style={{ ["--accent" as string]: s.accent ?? "var(--yellow)" }} aria-hidden="true">
              {s.photo ? (
                <img src={s.photo} srcSet={`${s.photo.replace(".webp", "-400.webp")} 400w, ${s.photo} 800w`} sizes="(max-width: 900px) 52vw, 340px" alt="" width="800" height="800" loading="lazy" decoding="async" />
              ) : (
                <span className="pres-badge">{s.badge}</span>
              )}
              <span className="pres-shadow" />
            </div>
          ))}
        </div>
        <div className="pres-infos">
          {slides.map((s, k) => (
            <div key={s.key} className="pres-info" ref={(el) => { infos.current[k] = el; }} style={{ ["--accent" as string]: s.accent ?? "var(--yellow)" }}>
              {s.eyebrow && <p className="eyebrow">{s.eyebrow}</p>}
              <h3>{s.title}</h3>
              {s.subtitle && <p className="pres-sub">{s.subtitle}</p>}
              {s.text && <p className="pres-text">{s.text}</p>}
            </div>
          ))}
        </div>
        <nav className="pres-dots" aria-label={`${label} : accès direct`}>
          {slides.map((s, k) => (
            <button key={s.key} className={k === active ? "on" : ""} onClick={() => goTo(k)} aria-label={s.title} aria-current={k === active} />
          ))}
          <span className="pres-count">{String(active + 1).padStart(2, "0")} / {String(n).padStart(2, "0")}</span>
        </nav>
      </div>
    </div>
  );
}
