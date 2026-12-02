import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";

/**
 * Transition immersive vers la page « Adhérer » : au clic sur n'importe quel lien d'adhésion,
 * un cercle aux couleurs du logo s'ouvre depuis le bouton, l'emblème apparaît avec un mot d'accueil,
 * puis la page d'adhésion se dévoile. Sans effet si la personne a réduit les animations.
 */
export default function JoinTransition() {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [burst, setBurst] = useState<{ x: number; y: number; phase: "in" | "out" } | null>(null);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const link = (e.target as HTMLElement).closest?.('a[href="/adherer"]');
      if (!link || pathname === "/adherer") return;
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      e.preventDefault();
      e.stopPropagation();
      const r = link.getBoundingClientRect();
      setBurst({ x: r.left + r.width / 2, y: r.top + r.height / 2, phase: "in" });
      window.setTimeout(() => {
        navigate("/adherer");
        setBurst((b) => (b ? { ...b, phase: "out" } : b));
      }, 1150);
      window.setTimeout(() => setBurst(null), 2000);
    };
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, [navigate, pathname]);

  if (!burst) return null;
  return (
    <div
      className={`join-burst ${burst.phase}`}
      style={{ ["--x" as string]: `${burst.x}px`, ["--y" as string]: `${burst.y}px` }}
      aria-hidden="true"
    >
      <span className="jb-ring r1" />
      <span className="jb-ring r2" />
      <span className="jb-ring r3" />
      <div className="jb-center">
        <img src="/icon-512.png" alt="" width="512" height="512" />
        <p>Bienvenue dans le réseau</p>
      </div>
    </div>
  );
}
