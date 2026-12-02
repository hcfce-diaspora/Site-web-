import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { breadcrumb, seoFor } from "../lib/seo";
import { SITE } from "../lib/site";

/** Met à jour le titre, la description, l'adresse canonique et les données structurées à chaque changement de page. */
export default function Head() {
  const { pathname } = useLocation();
  useEffect(() => {
    const p = seoFor(pathname);
    document.title = p.title;
    const meta = (attr: "name" | "property", key: string, value: string) => {
      let el = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
      if (!el) {
        el = document.createElement("meta");
        el.setAttribute(attr, key);
        document.head.appendChild(el);
      }
      el.content = value;
    };
    meta("name", "description", p.description);
    meta("property", "og:title", p.title);
    meta("property", "og:description", p.description);
    meta("property", "og:url", `${SITE.url}${pathname}`);
    meta("property", "og:image", `${SITE.url}${p.image ?? "/og-image.png"}`);
    let canon = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!canon) {
      canon = document.createElement("link");
      canon.rel = "canonical";
      document.head.appendChild(canon);
    }
    canon.href = `${SITE.url}${p.path ? pathname : "/"}`;
    document.head.querySelectorAll('script[type="application/ld+json"]').forEach((s) => s.remove());
    [...(p.jsonld ?? []), breadcrumb(p)].filter(Boolean).forEach((j) => {
      const s = document.createElement("script");
      s.type = "application/ld+json";
      s.textContent = JSON.stringify(j);
      document.head.appendChild(s);
    });
  }, [pathname]);
  return null;
}
