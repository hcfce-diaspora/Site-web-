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
          <img className="entier" src={image} alt="Les membres du HCFCED" fetchPriority="high" />
          {/* Mobile : la photo coupée en trois parties empilées (qui se chevauchent), en grand pour bien voir les visages */}
          <img className="moitie m-g" src={image} alt="" aria-hidden="true" />
          <img className="moitie m-c" src={image} alt="" aria-hidden="true" />
          <img className="moitie m-d" src={image} alt="" aria-hidden="true" />
        </figure>
      )}
    </section>
  );
}
