import { useRef } from "react";
import { Link } from "react-router-dom";
import PageHero from "../components/PageHero";
import { AXES, HISTOIRE } from "../lib/content";
import { useBureau } from "../lib/data";
import { useReveal } from "../hooks/useReveal";
import { SITE } from "../lib/site";

/** À propos : qui sommes-nous, histoire, valeurs, bureau, carte d'identité. */
export default function APropos() {
  const BUREAU = useBureau();
  const root = useRef<HTMLDivElement>(null);
  useReveal(root);

  return (
    <div ref={root}>
      <PageHero eyebrow="À propos" title="Qui sommes-nous ?" image="/img/groupe-qui-sommes-nous.webp" />

      <section className="section split">
        <div className="reveal">
          <p className="eyebrow">Notre raison d'être</p>
          <h2>Faire émerger une nouvelle génération de femmes leaders</h2>
          <p className="lead">Entraide, visibilité et coopération entre femmes chefs d'entreprise.</p>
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
        <div className="grid4">
          {AXES.map((a, i) => (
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
        <ul className="annuaire-grille">
          {BUREAU.map((b, i) => (
            <li className="reveal" key={b.slug} style={{ transitionDelay: `${(i % 4) * 0.06}s` }}>
              <article className="fiche-carte statique">
                <div className="fc-photo">
                  <img src={b.photo.replace(".webp", "-400.webp")} alt={`Portrait de ${b.nom}`} width="400" height="505" loading="lazy" />
                </div>
                <div className="fc-corps">
                  <h3>{b.nom}</h3>
                  <p className={i === 0 ? "bg-fonction presidente" : "bg-fonction"}>{b.fonction}</p>
                </div>
              </article>
            </li>
          ))}
        </ul>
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
