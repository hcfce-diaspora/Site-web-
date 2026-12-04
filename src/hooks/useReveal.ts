import { useEffect, type RefObject } from "react";

/**
 * Fait apparaître en douceur les éléments « .reveal » quand ils entrent à l'écran.
 * Utilise IntersectionObserver (intégré au navigateur, aucune bibliothèque).
 */
export function useReveal(root: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const els = root.current?.querySelectorAll<HTMLElement>(".reveal");
    if (!els?.length) return;
    // Décalage en cascade : chaque élément reçoit son rang parmi ses voisins « .reveal ».
    els.forEach((el) => {
      if (el.style.transitionDelay) return;
      const sibs = el.parentElement ? Array.from(el.parentElement.children).filter((c) => c.classList.contains("reveal")) : [];
      el.style.setProperty("--ri", String(Math.max(0, sibs.indexOf(el))));
    });
    if (!("IntersectionObserver" in window)) {
      els.forEach((el) => el.classList.add("in"));
      return;
    }
    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add("in");
            io.unobserve(e.target);
          }
        }),
      // déclenché juste avant l'entrée à l'écran : jamais de zone vide
      { rootMargin: "0px 0px 25% 0px" },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [root]);
}
