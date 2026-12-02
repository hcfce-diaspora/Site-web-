import { Link } from "react-router-dom";
import PageHero from "../components/PageHero";
import { AXES } from "../lib/content";
import { SITE } from "../lib/site";

const PILIERS = [
  { n: "01", titre: "Connecter", texte: "Créer des passerelles entre entrepreneures, institutions et partenaires.", c: "var(--blue-light)" },
  { n: "02", titre: "Accompagner", texte: "Partager des outils, des expertises et des opportunités de développement.", c: "var(--green)" },
  { n: "03", titre: "Valoriser", texte: "Mettre en lumière les parcours, les talents et les réussites de nos membres.", c: "var(--magenta)" },
];

export default function LeHcfced() {
  return (
    <>
      <PageHero eyebrow="Qui sommes-nous ?" title="Ensemble, allons plus loin." image="/img/galerie/groupe-1.webp">
        Un réseau de femmes entrepreneures de France, d'Afrique et de la diaspora.
      </PageHero>

      <section className="section split">
        <div className="reveal">
          <p className="eyebrow">Notre raison d'être</p>
          <h2>Faire émerger une nouvelle génération de femmes leaders</h2>
          <p className="lead">
            Nous mettons en commun les expériences, les compétences et les réseaux. Le {SITE.sigle} crée un cadre d'entraide, de
            visibilité et de coopération économique entre les femmes chefs d'entreprise de France, d'Afrique et de la diaspora.
          </p>
        </div>
        <blockquote className="quote reveal">
          « Donner à chaque femme entrepreneure les moyens de développer son potentiel et de prendre pleinement sa place. »
        </blockquote>
      </section>

      <section className="section">
        <h2 className="reveal">Nos missions</h2>
        <div className="grid3">
          {PILIERS.map((p, i) => (
            <article className="card reveal" style={{ ["--accent" as string]: p.c, transitionDelay: `${i * 0.1}s` }} key={p.n}>
              <span className="num">{p.n}</span>
              <h3>{p.titre}</h3>
              <p>{p.texte}</p>
            </article>
          ))}
        </div>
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
            <p className="muted">Objet : {SITE.objet.toLowerCase()}, et tous objets similaires, connexes ou complémentaires.</p>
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
          <Link to="/bureau" className="btn btn-gold">Découvrir le bureau</Link>
          <Link to="/departements" className="btn btn-ghost">Nos départements</Link>
        </div>
      </section>
    </>
  );
}
