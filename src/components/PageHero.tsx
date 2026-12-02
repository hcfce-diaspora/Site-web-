import type { ReactNode } from "react";

/** En-tête des pages intérieures : titre, introduction et sphères lumineuses aux couleurs du logo (CSS seul, très léger). */
export default function PageHero({ eyebrow, title, children, image }: { eyebrow: string; title: string; children?: ReactNode; image?: string }) {
  return (
    <section className={image ? "page-hero has-image" : "page-hero"}>
      <div className="orbs" aria-hidden="true">
        <span className="o1" />
        <span className="o2" />
        <span className="o3" />
      </div>
      {image && <img className="page-hero-img" src={image} alt="" fetchPriority="high" />}
      <div className="page-hero-text">
        <p className="eyebrow">{eyebrow}</p>
        <h1>{title}</h1>
        {children && <div className="lead">{children}</div>}
      </div>
    </section>
  );
}
