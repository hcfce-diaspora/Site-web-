import { Link } from "react-router-dom";
import PageHero from "../components/PageHero";
import { AXES } from "../lib/content";
import { SITE } from "../lib/site";


export default function LeHcfced() {
  return (
    <>
      <PageHero eyebrow="Qui sommes-nous ?" title="Ensemble, allons plus loin." image="/img/groupe-qui-sommes-nous.webp" />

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
        <h2 className="reveal">Ce qui nous anime</h2>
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
        <h2>Rencontrez les femmes qui portent le réseau</h2>
        <div className="actions center">
          <Link to="/membres" className="btn btn-gold">Découvrir le bureau et les membres</Link>
          <Link to="/departements" className="btn btn-ghost">Nos départements</Link>
        </div>
      </section>
    </>
  );
}
