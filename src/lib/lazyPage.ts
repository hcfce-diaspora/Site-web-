import { lazy, type ComponentType } from "react";

/**
 * Chargement d'une page à la demande, résistant aux mises à jour du site :
 * après un nouveau déploiement, les anciens fichiers n'existent plus. Si le chargement échoue,
 * on recharge la page une seule fois pour récupérer la nouvelle version (au lieu de figer le site).
 */
const loaders: (() => Promise<unknown>)[] = [];

export function lazyPage<T extends ComponentType<any>>(load: () => Promise<{ default: T }>) {
  loaders.push(load);
  return lazy(async () => {
    try {
      const mod = await load();
      try { sessionStorage.removeItem("hcfced-reloaded"); } catch { /* ignoré */ }
      return mod;
    } catch (err) {
      if (typeof window !== "undefined") {
        let already = false;
        try { already = sessionStorage.getItem("hcfced-reloaded") === "1"; sessionStorage.setItem("hcfced-reloaded", "1"); } catch { /* ignoré */ }
        if (!already) {
          window.location.reload();
          return new Promise<never>(() => {}); // on attend le rechargement
        }
      }
      throw err;
    }
  });
}

/** Précharge toutes les pages quand le navigateur est inactif : les clics suivants sont instantanés. */
export function prefetchPages() {
  const run = () => loaders.forEach((l) => l().catch(() => {}));
  const w = window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number };
  if (w.requestIdleCallback) w.requestIdleCallback(run, { timeout: 4000 });
  else setTimeout(run, 2500);
}
