import { useEffect, useRef, useState } from "react";

/**
 * Chiffre qui « se compte » quand il apparaît à l'écran (1,6 s, ralenti à la fin).
 * Garde le texte autour du nombre (« + », « € »…) ; une année part de 25 ans plus tôt.
 * Sans animation si la personne l'a désactivée dans son système. Le vrai chiffre est dans la page (Google).
 */
export default function Compteur({ valeur }: { valeur: string }) {
  const m = valeur.match(/^(\D*)(\d[\d\s]*)(.*)$/);
  const cible = m ? Number(m[2]!.replace(/\s/g, "")) : NaN;
  const depart = cible >= 1900 && cible <= 2100 ? cible - 25 : 0;
  const ref = useRef<HTMLElement>(null);
  const [n, setN] = useState<number | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || Number.isNaN(cible) || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    setN(depart);
    let raf = 0;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e?.isIntersecting) return;
        io.disconnect();
        const t0 = performance.now();
        const pas = (t: number) => {
          const p = Math.min(1, (t - t0) / 1600);
          setN(Math.round(depart + (cible - depart) * (1 - Math.pow(1 - p, 3))));
          if (p < 1) raf = requestAnimationFrame(pas);
        };
        raf = requestAnimationFrame(pas);
      },
      { threshold: 0.4 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [cible, depart]);

  if (!m || Number.isNaN(cible)) return <strong>{valeur}</strong>;
  const affiche = n === null ? m[2] : cible >= 1900 && cible <= 2100 ? String(n) : n.toLocaleString("fr-FR");
  return (
    <strong ref={ref} aria-label={valeur}>
      <span aria-hidden="true">
        {m[1]}
        {affiche}
        {m[3]}
      </span>
    </strong>
  );
}
