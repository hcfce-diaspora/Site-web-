import { useEffect, type RefObject } from "react";

/**
 * Fait apparaître en douceur les éléments « .reveal » quand ils entrent à l'écran.
 * Utilise IntersectionObserver (intégré au navigateur, aucune bibliothèque).
 * Les éléments ajoutés APRÈS l'affichage (données chargées depuis la base : annuaire, événements…)
 * sont aussi pris en charge, sinon ils resteraient invisibles et laisseraient des trous.
 */
export function useReveal(root: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const racine = root.current;
    if (!racine) return;
    const vus = new WeakSet<Element>();
    const io =
      "IntersectionObserver" in window
        ? new IntersectionObserver(
            (entries) =>
              entries.forEach((e) => {
                if (e.isIntersecting) {
                  e.target.classList.add("in");
                  io?.unobserve(e.target);
                }
              }),
            // déclenché juste avant l'entrée à l'écran : jamais de zone vide
            { rootMargin: "0px 0px 25% 0px" },
          )
        : null;

    const preparer = () => {
      racine.querySelectorAll<HTMLElement>(".reveal:not(.in)").forEach((el) => {
        if (vus.has(el)) return;
        vus.add(el);
        // Décalage en cascade : chaque élément reçoit son rang parmi ses voisins « .reveal ».
        if (!el.style.transitionDelay) {
          const sibs = el.parentElement ? Array.from(el.parentElement.children).filter((c) => c.classList.contains("reveal")) : [];
          el.style.setProperty("--ri", String(Math.max(0, sibs.indexOf(el))));
        }
        if (io) io.observe(el);
        else el.classList.add("in");
      });
    };
    preparer();
    // Nouveaux éléments (contenu de la base arrivé après coup) : on les observe aussi
    const mo = new MutationObserver(preparer);
    mo.observe(racine, { childList: true, subtree: true });
    return () => {
      mo.disconnect();
      io?.disconnect();
    };
  }, [root]);
}
