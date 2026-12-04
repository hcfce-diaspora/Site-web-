import { useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { useReveal } from "../hooks/useReveal";
import { useActivites, useActualites, useAnnuaire, useBureau, useEvenements, useReglages } from "../lib/data";
import ActuCarte from "../components/ActuCarte";
import Compteur from "../components/Compteur";
import EventCarte from "../components/EventCarte";
import Partners from "../components/Partners";
import { FicheCarte } from "../components/Annuaire";
import ActCarte from "../components/ActCarte";

const ICONES = {
  // Réseau : des points reliés entre eux
  connecter: (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="5" r="2.4" />
      <circle cx="5" cy="18" r="2.4" />
      <circle cx="19" cy="18" r="2.4" />
      <path d="M10.8 7.1 6.2 15.9M13.2 7.1l4.6 8.8M7.4 18h9.2" />
    </svg>
  ),
  // Accompagnement : deux mains qui se serrent
  accompagner: (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="m11 17 2 2a1.4 1.4 0 0 0 2-2" />
      <path d="m14 14 2.5 2.5a1.4 1.4 0 0 0 2-2l-3.9-3.9a2.8 2.8 0 0 0-4 0l-.9.9a1.4 1.4 0 0 1-2-2l2.8-2.8a5 5 0 0 1 6 -.8l.5.3a2 2 0 0 0 1.4.2L21 5" />
      <path d="m21 3 1 11h-2M3 3 2 14l6.5 6.5a1.4 1.4 0 0 0 2-2M3 4h8" />
    </svg>
  ),
  // Valorisation : une étoile
  valoriser: (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="m12 2.8 2.8 5.7 6.3.9-4.6 4.4 1.1 6.2L12 17l-5.6 3 1.1-6.2L2.9 9.4l6.3-.9z" />
    </svg>
  ),
};

const PILIERS = [
  { icone: ICONES.connecter, titre: "Connecter", texte: "Mettre en relation les entrepreneures de la diaspora." },
  { icone: ICONES.accompagner, titre: "Accompagner", texte: "Conseils, formations et soutien à chaque étape." },
  { icone: ICONES.valoriser, titre: "Valoriser", texte: "Faire connaître les réussites de nos membres." },
];

/**
 * Accueil immersif : la photo de groupe occupe l'écran à l'arrivée ; au défilement elle se range dans un cadre
 * (nette, simplement recadrée) et le texte apparaît en dessous. Le texte est présent dans la page dès le départ (Google).
 */
function HeroImmersif() {
  const R = useReglages();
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
      el.style.setProperty("--t", Math.min(1, Math.max(0, (p - 0.45) / 0.45)).toFixed(4));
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
          <p className="eyebrow">{R.accueil_surtitre}</p>
          <h1 id="titre-accueil">
            {R.accueil_titre}
            <br />
            <em>{R.accueil_titre_accent}</em>
          </h1>
          <span className="hi-filet" aria-hidden="true"><i /><i /><i /></span>
          <p className="lead">{R.accueil_texte}</p>
          <div className="actions">
            <Link to="/adherer" className="btn btn-plein">Rejoindre le réseau</Link>
            <Link to="/a-propos" className="btn btn-ghost">Découvrir le HCFCED</Link>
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
  const ACTUALITES = useActualites();
  const R = useReglages();
  const ACTIVITES = useActivites();
  const root = useRef<HTMLDivElement>(null);
  useReveal(root);
  const presidente = BUREAU[0];
  const fichePresidente = presidente && ANNUAIRE.find((m) => m.slug === presidente.slug);

  return (
    <div ref={root} className="home">
      <HeroImmersif />

      <section className="chiffres" aria-label="Chiffres clés">
        {R.chiffres.map(({ valeur, libelle: l }, i) => (
          <div className="chiffre reveal" key={l} style={{ transitionDelay: `${i * 0.06}s` }}>
            <Compteur valeur={valeur || (/membre/i.test(l) ? String(ANNUAIRE.length) : "")} />
            <span>{l}</span>
          </div>
        ))}
      </section>

      <section className="section mission">
        <div className="mission-head">
          <h2 className="reveal">Notre mission</h2>
        </div>
        <div className="grid3 piliers">
          {PILIERS.map((p, i) => (
            <article
              className="pilier reveal"
              style={{ transitionDelay: `${i * 0.12}s`, ["--ac" as string]: ["var(--green)", "var(--magenta)", "#d9a800"][i], ["--i" as string]: i }}
              key={p.titre}
            >
              <span className="pilier-etape" aria-hidden="true">{String(i + 1).padStart(2, "0")}</span>
              <span className="pilier-icone">{p.icone}</span>
              <h3>{p.titre}</h3>
              <p>{p.texte}</p>
            </article>
          ))}
        </div>
      </section>

      {presidente && (
        <section className="section pres-bloc" aria-labelledby="titre-presidente">
          <div className="pres-carte reveal">
            <figure className="pres-portrait">
              <span className="pres-cadre">
                <img
                  src={presidente.slug === "ange-sephora-boua" ? "/img/membres/ange-sephora-boua-rond.webp" : presidente.photo}
                  alt={`${presidente.nom}, Présidente du HCFCED`}
                  width="640"
                  height="640"
                  loading="lazy"
                />
              </span>
              <figcaption>
                <span>Présidente du HCFCED</span>
              </figcaption>
            </figure>
            <div className="pres-texte">
              <p className="eyebrow">Le mot de la Présidente</p>
              <h2 id="titre-presidente" className="sr">Le mot de la Présidente</h2>
              <blockquote className="pres-citation">
                <span className="pres-guillemet" aria-hidden="true">“</span>
                <p>{R.mot_presidente || R.slogan}</p>
              </blockquote>
              {!R.mot_presidente && <p className="pres-source">La devise du réseau</p>}
              {fichePresidente?.titre && (
                <p className="pres-parcours">
                  {fichePresidente.titre}
                  {fichePresidente.statut ? ` · ${fichePresidente.statut}` : ""}
                </p>
              )}
              <div className="pres-signature">
                <span className="pres-nom">{fichePresidente?.nom ?? presidente.nom}</span>
                <span className="pres-role">Présidente du Haut Conseil des Femmes Chefs d'Entreprise de la Diaspora</span>
              </div>
              <div className="actions">
                <Link to={`/membres/${presidente.slug}`} className="btn btn-plein">Découvrir son parcours</Link>
                <Link to="/a-propos#bureau" className="btn btn-ghost">Le bureau exécutif</Link>
              </div>
            </div>
          </div>
        </section>
      )}

      <section className="section">
        <div className="section-head">
          <div>
            <p className="eyebrow reveal">Nos activités</p>
            <h2 className="reveal">Ce que nous faisons</h2>
          </div>
          <Link to="/activites" className="btn btn-ghost reveal">Toutes nos activités</Link>
        </div>
        <div className="act-grille act-accueil">
          {ACTIVITES.map((a, i) => <ActCarte a={a} i={i} key={a.cle} />)}
        </div>
      </section>

      <section className="section">
        <div className="section-head">
          <div>
            <p className="eyebrow reveal">Le bureau</p>
            <h2 className="reveal">Des femmes qui portent le réseau</h2>
          </div>
          <Link to="/a-propos#bureau" className="btn btn-ghost reveal">Voir tout le bureau</Link>
        </div>
        <ul className="annuaire-grille">
          {BUREAU.filter((b) => !/^présidente$/i.test(b.fonction)).slice(0, 4).map((b) => {
            // fiche complète si elle existe dans l'annuaire, sinon carte simple à partir du bureau
            const f = ANNUAIRE.find((m) => m.slug === b.slug);
            return f ? { ...f, fonction: b.fonction } : { slug: b.slug, nom: b.nom, photo: b.photo, fonction: b.fonction, entreprise: "", secteur: "", ville: "", pays: "", activite: "", services: [] };
          }).map((m, i) => (
            <li className="reveal" key={m.slug} style={{ transitionDelay: `${i * 0.08}s` }}>
              <FicheCarte m={m} lien />
            </li>
          ))}
        </ul>
      </section>

      <section className="section">
        <div className="section-head">
          <div>
            <p className="eyebrow reveal">Agenda</p>
            <h2 className="reveal">Les prochains événements</h2>
          </div>
          <Link to="/evenements" className="btn btn-ghost reveal">Tout l'agenda</Link>
        </div>
        {(() => {
          const today = new Date().toISOString().slice(0, 10);
          const prochains = EVENEMENTS.filter((e) => e.fin >= today).sort((a, b) => a.debut.localeCompare(b.debut)).slice(0, 3);
          return prochains.length ? (
            <div className="ev-grille">
              {prochains.map((e, i) => (
                <div className="reveal" key={e.slug} style={{ transitionDelay: `${i * 0.08}s` }}>
                  <EventCarte e={e} />
                </div>
              ))}
            </div>
          ) : (
            <p className="muted reveal">Les prochaines dates seront annoncées ici.</p>
          );
        })()}
      </section>

      <section className="section">
        <div className="section-head">
          <div>
            <p className="eyebrow reveal">Actualités</p>
            <h2 className="reveal">La vie du réseau</h2>
          </div>
          <Link to="/actualites" className="btn btn-ghost reveal">Toutes les actualités</Link>
        </div>
        <div className="actus">
          {ACTUALITES.slice(0, 3).map((a, i) => (
            <div className="reveal" key={a.slug} style={{ transitionDelay: `${i * 0.08}s` }}>
              <ActuCarte a={a} />
            </div>
          ))}
        </div>
      </section>

      <Partners />

      <section className="section cta reveal">
        <h2>Vous êtes cheffe d'entreprise de la diaspora ou porteuse de projets&nbsp;?</h2>
        <Link to="/adherer" className="btn btn-gold">Faire une demande d'adhésion</Link>
      </section>
    </div>
  );
}
