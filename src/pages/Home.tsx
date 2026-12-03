import { useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { useReveal } from "../hooks/useReveal";
import { useAnnuaire, useBureau, useEvenements } from "../lib/data";
import Presentation from "../components/Presentation";
import Partners from "../components/Partners";
import { FicheCarte } from "../components/Annuaire";
import { MOT_PRESIDENTE } from "../lib/content";
import { SITE } from "../lib/site";

const PILIERS = [
  { n: "01", titre: "Connecter", texte: "Relier les femmes chefs d'entreprise de la diaspora entre la France, l'Afrique et le monde." },
  { n: "02", titre: "Accompagner", texte: "Partager les expériences, ouvrir des portes, soutenir chaque projet à chaque étape." },
  { n: "03", titre: "Valoriser", texte: "Rendre visibles les réussites des femmes entrepreneures et inspirer la génération suivante." },
];

/**
 * Accueil immersif : la photo de groupe occupe l'écran à l'arrivée ; au défilement elle se range dans un cadre
 * (nette, simplement recadrée) et le texte apparaît en dessous. Le texte est présent dans la page dès le départ (Google).
 */
function HeroImmersif() {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = ref.current!;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      el.style.setProperty("--p", "1");
      el.style.setProperty("--t", "1");
      return;
    }
    let raf = 0;
    const maj = () => {
      raf = 0;
      const r = el.getBoundingClientRect();
      const tot = el.offsetHeight - window.innerHeight;
      const p = Math.min(1, Math.max(0, -r.top / tot));
      el.style.setProperty("--p", p.toFixed(4));
      el.style.setProperty("--t", Math.min(1, Math.max(0, (p - 0.55) / 0.4)).toFixed(4));
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(maj);
    };
    maj();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <section ref={ref} className="hero-imm" aria-labelledby="titre-accueil">
      <div className="hi-sticky">
        <div className="hi-cadre">
          <picture>
            <source media="(max-width: 700px)" srcSet="/img/accueil-groupe-mobile.webp" />
            <img
              src="/img/accueil-groupe.webp"
              srcSet="/img/accueil-groupe-1200.webp 1200w, /img/accueil-groupe.webp 2400w"
              sizes="100vw"
              alt="Les membres du HCFCED réunies, écharpe bleue aux couleurs du réseau"
              width="2400"
              height="734"
              fetchPriority="high"
            />
          </picture>
        </div>
        <div className="hi-texte">
          <p className="eyebrow">Entreprendre · Transmettre · Rayonner</p>
          <h1 id="titre-accueil">
            La force d'un réseau,
            <br />
            <em>l'audace des femmes.</em>
          </h1>
          <p className="lead">
            Le Haut Conseil des Femmes Chefs d'Entreprise de la Diaspora promeut l'entrepreneuriat féminin et relie celles qui
            entreprennent entre la France, l'Afrique et le monde.
          </p>
          <div className="actions">
            <Link to="/adherer" className="btn btn-plein">Rejoindre le réseau</Link>
            <Link to="/le-hcfced" className="btn btn-ghost">Découvrir le HCFCED</Link>
          </div>
        </div>
        <span className="hi-hint" aria-hidden="true">Défiler</span>
      </div>
    </section>
  );
}

export default function Home() {
  const BUREAU = useBureau();
  const ANNUAIRE = useAnnuaire();
  const EVENEMENTS = useEvenements();
  const root = useRef<HTMLDivElement>(null);
  useReveal(root);
  const presidente = BUREAU[0];

  return (
    <div ref={root} className="home">
      <HeroImmersif />

      <section className="section">
        <p className="eyebrow reveal">Notre mission</p>
        <h2 className="reveal">Nos trois piliers</h2>
        <div className="grid3">
          {PILIERS.map((p, i) => (
            <article className="card pilier reveal" style={{ transitionDelay: `${i * 0.1}s` }} key={p.n}>
              <span className="num">{p.n}</span>
              <h3>{p.titre}</h3>
              <p>{p.texte}</p>
            </article>
          ))}
        </div>
      </section>

      {presidente && (
        <section className="section presidente">
          <div className="presidente-portrait reveal">
            <img src={presidente.photo} alt={`${presidente.nom}, Présidente du HCFCED`} width="900" height="1136" loading="lazy" />
            <span className="presidente-badge">Présidente</span>
          </div>
          <div className="presidente-texte reveal">
            <p className="eyebrow">Le mot de la Présidente</p>
            <h2>{presidente.nom}</h2>
            <p className="presidente-role">Présidente du Haut Conseil</p>
            {/* Tant que le mot de la Présidente n'est pas fourni, on affiche la devise du réseau (jamais une citation inventée). */}
            <blockquote className="presidente-mot">« {MOT_PRESIDENTE || SITE.slogan} »</blockquote>
            <p className="presidente-signature">
              <span aria-hidden="true" />
              {MOT_PRESIDENTE ? `${presidente.nom}, Présidente` : `La devise du ${SITE.sigle}`}
            </p>
          </div>
        </section>
      )}

      <section className="section pres-head">
        <p className="eyebrow reveal">Le bureau</p>
        <h2 className="reveal">Des femmes qui portent le réseau</h2>
      </section>
      <Presentation
        label="Présentation du bureau"
        slides={BUREAU.slice(1, 4).map((b) => ({
          key: b.slug,
          photo: b.photo,
          eyebrow: "Bureau exécutif 2026",
          title: b.nom,
          subtitle: b.fonction,
          accent: "var(--green)",
        }))}
      />
      <section className="section center-text">
        <Link to="/bureau" className="btn btn-ghost reveal">Découvrir tout le bureau</Link>
      </section>

      <section className="section">
        <div className="section-head">
          <div>
            <p className="eyebrow reveal">L'annuaire</p>
            <h2 className="reveal">Nos membres et leurs entreprises</h2>
          </div>
          <p className="muted reveal">Découvrez les entrepreneures du réseau, leurs activités et leurs savoir-faire.</p>
        </div>
        <ul className="annuaire-grille">
          {ANNUAIRE.slice(0, 4).map((m, i) => (
            <li className="reveal" key={m.slug} style={{ transitionDelay: `${i * 0.08}s` }}>
              <FicheCarte m={m} lien />
            </li>
          ))}
        </ul>
        <p className="center-text">
          <Link to="/membres" className="btn btn-ghost reveal">Voir tout l'annuaire</Link>
        </p>
      </section>

      <section className="section">
        <div className="panel reveal">
          <p className="eyebrow">Agenda</p>
          <h2>Les prochains événements</h2>
          {(() => {
            const today = new Date().toISOString().slice(0, 10);
            const next = EVENEMENTS.filter((e) => e.fin >= today).sort((a, b) => a.debut.localeCompare(b.debut))[0];
            return next ? (
              <p className="lead">
                <strong className="next-date">
                  {new Date(`${next.debut}T12:00:00`).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" })}
                </strong>{" "}
                — {next.titre}
                {next.lieu && `, ${next.lieu}`}. {next.texte}
              </p>
            ) : (
              <p className="lead">Rencontres, ateliers et soirées du réseau seront publiés ici dès leur annonce.</p>
            );
          })()}
          <Link to="/evenements" className="btn btn-ghost">Voir l'agenda</Link>
        </div>
      </section>

      <Partners />

      <section className="section cta reveal">
        <h2>Vous êtes cheffe d'entreprise de la diaspora ?</h2>
        <p className="lead">Rejoignez un réseau qui vous ressemble et qui vous fait grandir.</p>
        <Link to="/adherer" className="btn btn-gold">Faire une demande d'adhésion</Link>
      </section>
    </div>
  );
}
