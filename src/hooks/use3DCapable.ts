/**
 * Décide si l'appareil reçoit l'expérience 3D complète ou la version allégée :
 * pas de 3D si la personne a demandé moins d'animations, si WebGL est absent
 * ou si l'appareil a peu de mémoire.
 */
export function can3D(): boolean {
  if (typeof window === "undefined") return false;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return false;
  const mem = (navigator as Navigator & { deviceMemory?: number }).deviceMemory;
  if (mem !== undefined && mem < 4) return false;
  try {
    const c = document.createElement("canvas");
    return !!(c.getContext("webgl2") || c.getContext("webgl"));
  } catch {
    return false;
  }
}
