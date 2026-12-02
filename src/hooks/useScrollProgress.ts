import { useEffect } from "react";

/** Avancement du défilement de la page (0 en haut, 1 en bas), partagé avec la scène 3D sans re-rendu React. */
export const scrollProgress = { current: 0 };

export function useScrollProgress() {
  useEffect(() => {
    const onScroll = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      scrollProgress.current = max > 0 ? window.scrollY / max : 0;
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
}
