import { useEffect, useMemo, useRef, useState } from "react";
import { DIAPORAMA_DEFAUT } from "../lib/content";
import { useReglages } from "../lib/data";

/**
 * Diaporama de l'accueil : photos et vidéos qui se relaient en fondu.
 * – une vue toutes les 6 s (10 s pour les vidéos, le temps de les voir) ;
 * – pause au survol, au focus clavier et via le bouton ; points pour choisir une vue ;
 * – vidéos muettes, chargées seulement quand leur vue s'affiche ;
 * – « animations réduites » ou « économie de données » : pas de défilement automatique ni de vidéo.
 */
type Vue =
  | { type: "photo"; src: string; srcset?: string; mobile?: string; alt: string; position?: string; duree?: number }
  | { type: "video"; src: string; poster: string; alt: string; position?: string; duree?: number };

/** Vues par défaut ; la première garde ses versions adaptées au téléphone. */
const VUES_DEFAUT: Vue[] = DIAPORAMA_DEFAUT.map((v, n) =>
  n === 0 && v.type === "photo"
    ? { type: "photo", src: v.src, alt: v.alt, position: v.position, srcset: "/img/accueil-groupe-1200.webp 1200w, /img/accueil-groupe.webp 2400w", mobile: "/img/accueil-groupe-mobile.webp" }
    : v.type === "video"
      ? { type: "video", src: v.src, poster: v.poster ?? "", alt: v.alt, position: v.position, duree: 12000 }
      : { type: "photo", src: v.src, alt: v.alt, position: v.position },
);

export default function Diaporama() {
  const R = useReglages();
  // Vues choisies dans le tableau de bord (Réglages › Diaporama), sinon celles par défaut
  const VUES: Vue[] = useMemo(() => R.diaporama.length
    ? R.diaporama.map((v) =>
        v.type === "video"
          ? { type: "video", src: v.src, poster: v.poster ?? "", alt: v.alt, position: v.position, duree: 12000 }
          : v.src === "/img/accueil-groupe.webp"
            ? { type: "photo", src: v.src, alt: v.alt, position: v.position, srcset: "/img/accueil-groupe-1200.webp 1200w, /img/accueil-groupe.webp 2400w", mobile: "/img/accueil-groupe-mobile.webp" }
            : { type: "photo", src: v.src, alt: v.alt, position: v.position },
      )
    : VUES_DEFAUT, [R.diaporama]);
  const [i, setI] = useState(0);
  const [pause, setPause] = useState(false);
  const [survol, setSurvol] = useState(false);
  const [auto, setAuto] = useState(false);
  const [vues, setVues] = useState<Set<number>>(() => new Set([0]));
  const racine = useRef<HTMLDivElement>(null);
  useEffect(() => { if (i >= VUES.length) setI(0); }, [i, VUES.length]);

  // Défilement automatique seulement si l'appareil le permet
  useEffect(() => {
    const reduit = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const eco = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
    setAuto(!reduit && !eco);
  }, []);

  useEffect(() => {
    if (!auto || pause || survol) return;
    const t = window.setTimeout(() => setI((n) => (n + 1) % VUES.length), VUES[i]?.duree ?? 6000);
    return () => window.clearTimeout(t);
  }, [i, auto, pause, survol, VUES]);

  // Mémorise les vues déjà affichées (leurs médias restent chargés) et prépare la suivante
  useEffect(() => {
    setVues((v) => new Set(v).add(i).add((i + 1) % VUES.length));
    racine.current?.querySelectorAll<HTMLVideoElement>("video").forEach((v) => {
      const active = Number(v.dataset.vue) === i;
      if (active && auto && !pause) v.play().catch(() => {});
      else v.pause();
    });
  }, [i, auto, pause]);

  return (
    <div
      ref={racine}
      className="diapo"
      aria-roledescription="carrousel"
      aria-label="Le HCFCED en images"
      onMouseEnter={() => setSurvol(true)}
      onMouseLeave={() => setSurvol(false)}
      onFocus={() => setSurvol(true)}
      onBlur={() => setSurvol(false)}
    >
      {VUES.map((v, n) => {
        const charge = vues.has(n);
        return (
          <div className={`diapo-vue diapo-${v.type}${n === i ? " active" : ""}`} key={n} aria-hidden={n !== i} role="group" aria-roledescription="vue" aria-label={`${n + 1} sur ${VUES.length}`}>
            {v.type === "photo" && charge && (
              <picture>
                {v.mobile && <source media="(max-width: 700px)" srcSet={v.mobile} />}
                <img src={v.src} srcSet={v.srcset} sizes="100vw" alt={v.alt} style={{ objectPosition: v.position }} fetchPriority={n === 0 ? "high" : "auto"} />
              </picture>
            )}
            {v.type === "video" && (
              <video data-vue={n} muted loop playsInline preload="none" poster={charge ? v.poster : undefined} aria-label={v.alt} style={{ objectPosition: v.position }}>
                {charge && <source src={v.src} type="video/mp4" />}
              </video>
            )}
          </div>
        );
      })}
      <div className="diapo-commandes">
        {VUES.map((_, n) => (
          <button key={n} className={n === i ? "actif" : ""} onClick={() => setI(n)} aria-label={`Afficher la vue ${n + 1}`} aria-current={n === i} />
        ))}
        {auto && (
          <button className="diapo-pause" onClick={() => setPause((p) => !p)} aria-label={pause ? "Reprendre le défilement" : "Mettre en pause"}>
            {pause ? "▶" : "❚❚"}
          </button>
        )}
      </div>
    </div>
  );
}
