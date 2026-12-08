import { useRef } from "react";
import { Link } from "react-router-dom";
import PageHero from "../components/PageHero";
import { DOCUMENTS, HISTOIRE, VALEURS } from "../lib/content";
import { useReveal } from "../hooks/useReveal";
import { SITE } from "../lib/site";

/** À propos : qui sommes-nous, histoire, valeurs, bureau, carte d'identité. */
export default function APropos() {
  const root = useRef<HTMLDivElement>(null);
  useReveal(root);

  return (
    <div ref={root}>
      <PageHero eyebrow="À propos" title="Qui sommes-nous ?" image="/img/groupe-qui-sommes-nous.webp" />

      <section className="section split">
        <div className="reveal">
          <p className="eyebrow">Notre raison d'être</p>
          <h2>Faire émerger une nouvelle génération de femmes leaders</h2>
          <p className="lead">Un espace de solidarité, de formation et de mise en réseau pour les femmes cheffes d'entreprise et porteuses de projet de la diaspora.</p>
          <p className="muted">Partager nos expériences, renforcer nos compétences, gagner en visibilité et en influence.</p>
        </div>
        <blockquote className="quote reveal">
          « Donner à chaque femme entrepreneure les moyens de développer son potentiel et de prendre pleinement sa place. »
        </blockquote>
      </section>

      <section className="section">
        <h2 className="reveal">Notre histoire</h2>
        <ol className="histoire">
          {HISTOIRE.map((h, i) => (
            <li className="reveal" key={h.date} style={{ transitionDelay: `${i * 0.08}s` }}>
              <span className="h-date">{h.date}</span>
              <strong>{h.titre}</strong>
              <span>{h.texte}</span>
            </li>
          ))}
        </ol>
      </section>

      <section className="section">
        <h2 className="reveal">Nos valeurs</h2>
        <div className="valeurs">
          {VALEURS.map((a, i) => (
            <article className="axis reveal" style={{ ["--accent" as string]: a.couleur, transitionDelay: `${i * 0.08}s` }} key={a.titre}>
              <span className="axis-dot" aria-hidden="true" />
              <h3>{a.titre}</h3>
              <p>{a.texte}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="section" id="bureau">
        <div className="section-head">
          <div>
            <p className="eyebrow reveal">L'équipe</p>
            <h2 className="reveal">Le bureau exécutif 2026</h2>
          </div>
          <Link to="/departements" className="btn btn-ghost reveal">Nos départements</Link>
        </div>
        <div className="affiches-bureau">
          {[
            { slug: "ange-sephora-boua", img: "/img/bureau/affiche-presidente.webp", alt: "Affiche : Ange Sephora Boua, présidente, bureau exécutif 2026" },
            { slug: "gylly-jacquet", img: "/img/bureau/affiche-vice-presidente.webp", alt: "Affiche : Gylly Jacquet, vice-présidente, bureau exécutif 2026" },
          ].map((a) => (
            <Link to={`/membres/${a.slug}`} className="affiche reveal" key={a.slug}>
              <img src={a.img} alt={a.alt} width="793" height="1122" loading="lazy" />
            </Link>
          ))}
        </div>
      </section>

      <section className="section" id="documents">
        <h2 className="reveal">Documents à télécharger</h2>
        <div className="docs">
          {DOCUMENTS.map((d) => (
            <a className="doc reveal" key={d.url} href={d.url} target="_blank" rel="noopener noreferrer">
              <span className="doc-icone" aria-hidden="true">PDF</span>
              <span className="doc-texte">
                <strong>{d.titre}</strong>
                <span>{d.texte}</span>
                <em>Télécharger · {d.poids}</em>
              </span>
            </a>
          ))}
        </div>
      </section>
      <section className="section">
        <div className="panel facts reveal">
          <div>
            <p className="eyebrow">Carte d'identité</p>
            <h2>Une association loi 1901</h2>
            <p className="muted">Objet : {SITE.objet.toLowerCase()}.</p>
          </div>
          <dl>
            <div><dt>Création</dt><dd>{SITE.dateDeclaration}</dd></div>
            <div><dt>Siège</dt><dd>{SITE.siege.ville.replace(/^\d+\s/, "")}</dd></div>
            <div><dt>N° RNA</dt><dd>{SITE.rna}</dd></div>
            <div><dt>SIREN</dt><dd>{SITE.siren}</dd></div>
          </dl>
        </div>
      </section>

      <section className="section cta reveal">
        <h2>Envie de nous rejoindre ?</h2>
        <div className="actions center">
          <Link to="/adherer" className="btn btn-gold">Adhérer</Link>
          <Link to="/activites" className="btn btn-ghost">Nos activités</Link>
        </div>
      </section>
    </div>
  );
}
