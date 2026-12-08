import { useEffect, useRef, useState } from "react";

/**
 * Diaporama de l'accueil : photos et vidéos qui se relaient en fondu.
 * – une vue toutes les 6 s (10 s pour les vidéos, le temps de les voir) ;
 * – pause au survol, au focus clavier et via le bouton ; points pour choisir une vue ;
 * – vidéos muettes, chargées seulement quand leur vue s'affiche ;
 * – « animations réduites » ou « économie de données » : pas de défilement automatique ni de vidéo.
 */
type Vue =
  | { type: "photo"; src: string; srcset?: string; mobile?: string; alt: string; position?: string; duree?: number }
  | { type: "mosaique"; images: { src: string; alt: string; poster?: string }[]; duree?: number };

const VUES: Vue[] = [
  {
    type: "photo",
    src: "/img/accueil-groupe.webp",
    srcset: "/img/accueil-groupe-1200.webp 1200w, /img/accueil-groupe.webp 2400w",
    mobile: "/img/accueil-groupe-mobile.webp",
    alt: "Les membres du HCFCED réunies, écharpe bleue aux couleurs du réseau",
    position: "50% 12%",
  },
  {
    type: "mosaique",
    duree: 10000,
    images: [
      { src: "/img/galerie/soiree-membre-2-800.webp", alt: "Une entrepreneure du réseau lors d'une soirée" },
      { src: "/videos/accueil-membres.mp4", poster: "/videos/accueil-membres.webp", alt: "Les membres du HCFCED en soirée (vidéo)" },
      { src: "/img/galerie/soiree-membre-1-800.webp", alt: "Moment de convivialité lors d'une rencontre" },
    ],
  },
  {
    type: "mosaique",
    images: [
      { src: "/img/galerie/soiree-presidente-800.webp", alt: "La présidente avec une invitée devant le mur des partenaires" },
      { src: "/img/galerie/soiree-membre-2-800.webp", alt: "Une entrepreneure du réseau lors d'une soirée" },
      { src: "/img/galerie/soiree-membre-1-800.webp", alt: "Moment de convivialité lors d'une rencontre" },
    ],
  },
  { type: "photo", src: "/img/groupe-qui-sommes-nous.webp", alt: "Femmes leaders du HCFCED : leadership, engagement, impact", position: "50% 30%" },
];

export default function Diaporama() {
  const [i, setI] = useState(0);
  const [pause, setPause] = useState(false);
  const [survol, setSurvol] = useState(false);
  const [auto, setAuto] = useState(false);
  const [vues, setVues] = useState<Set<number>>(() => new Set([0]));
  const racine = useRef<HTMLDivElement>(null);

  // Défilement automatique seulement si l'appareil le permet
  useEffect(() => {
    const reduit = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const eco = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
    setAuto(!reduit && !eco);
  }, []);

  useEffect(() => {
    if (!auto || pause || survol) return;
    const t = window.setTimeout(() => setI((n) => (n + 1) % VUES.length), VUES[i].duree ?? 6000);
    return () => window.clearTimeout(t);
  }, [i, auto, pause, survol]);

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
            {v.type === "mosaique" &&
              v.images.map((m) =>
                m.poster ? (
                  <video key={m.src} data-vue={n} muted loop playsInline preload="none" poster={charge ? m.poster : undefined} aria-label={m.alt}>
                    {charge && <source src={m.src} type="video/mp4" />}
                  </video>
                ) : (
                  charge && <img key={m.src} src={m.src} alt={m.alt} loading="lazy" />
                ),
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
