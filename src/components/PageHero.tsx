import type { ReactNode } from "react";

/** En-tête des pages intérieures : titre et introduction. */
export default function PageHero({ eyebrow, title, children, image }: { eyebrow: string; title: string; children?: ReactNode; image?: string }) {
  return (
    <section className={image ? "page-hero has-image" : "page-hero"}>
      <div className="page-hero-text">
        <p className="eyebrow">{eyebrow}</p>
        <h1>{title}</h1>
        {children && <div className="lead">{children}</div>}
      </div>
      {image && (
        <figure className="panorama">
          <img src={image} alt="Les membres du HCFCED" fetchPriority="high" />
        </figure>
      )}
    </section>
  );
}
