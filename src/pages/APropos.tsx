import { useRef, type CSSProperties, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { DOCUMENTS } from "../lib/content";
import { useReveal } from "../hooks/useReveal";

/**
 * À propos : reprend fidèlement le dossier de présentation du HCFCED,
 * une « page » du dossier = un bloc (portrait à gauche, texte à droite, coin coloré).
 */
const PILIERS: [string, string][] = [
  ["Entrepreneuriat", "#f5c400"],
  ["Diaspora", "#2f8a1f"],
  ["Impact", "#b03b8a"],
  ["Développement", "#2a7fbf"],
];

function Bloc({ id, titre, photo, alt, couleur, children }: { id?: string; titre: string; photo: string; alt: string; couleur: string; children: ReactNode }) {
  return (
    <section id={id} className="ap-bloc reveal" style={{ "--ac": couleur } as CSSProperties}>
      <figure className="ap-photo">
        <img src={photo} alt={alt} loading="lazy" />
      </figure>
      <div className="ap-contenu">
        <h2 className="ap-titre">{titre}</h2>
        {children}
      </div>
      <img className="ap-logo" src="/logo-hcfce-sm.webp" alt="" aria-hidden="true" />
    </section>
  );
}

const PROGRAMME: [string, string, string][] = [
  ["✦", "Lancement officiel du HCFCED (27 mars 2026)", "#f5c400"],
  ["🤝", "Rencontres stratégiques du réseau", "#2f8a1f"],
  ["🎓", "Formations & renforcement des compétences", "#b03b8a"],
  ["🤲", "Mentorat entrepreneurial", "#2a7fbf"],
  ["♥", "Actions de cohésion et de bien-être", "#b03b8a"],
  ["✓", "Valorisation des parcours et des réussites féminines", "#2f8a1f"],
  ["💬", "Forum du Leadership Féminin de la Diaspora", "#2a7fbf"],
  ["★", "Dîner de Gala de fin d'année", "#f5c400"],
];

export default function APropos() {
  const root = useRef<HTMLDivElement>(null);
  useReveal(root);

  return (
    <div ref={root} className="apropos">
      {/* Couverture */}
      <header className="ap-couverture">
        <div className="ap-couv-gauche">
          <img src="/img/apropos/couverture.webp" alt="Les membres du HCFCED en tenue blanche, écharpe et chapeau bleus" />
          <div className="ap-couv-titre">
            <p className="ap-couv-sur">À propos</p>
            <h1>Qui nous sommes</h1>
            <p>Haut Conseil des Femmes Cheffes d'Entreprise de la Diaspora</p>
          </div>
        </div>
        <ul className="ap-piliers" aria-label="Nos piliers">
          {PILIERS.map(([t, c], i) => (
            <li key={t} style={{ "--ac": c, "--i": i } as CSSProperties}>{t}</li>
          ))}
        </ul>
      </header>

      <Bloc titre="L'organisation" photo="/img/apropos/organisation.webp" alt="Ange Boua, présidente du HCFCED" couleur="#2f8a1f">
        <p>
          <strong>Le Haut Conseil des Femmes Cheffes d'Entreprise de la Diaspora</strong> est une organisation qui rassemble, valorise et accompagne les femmes entrepreneures issues de la diaspora.
        </p>
        <p>
          Créé pour répondre aux enjeux spécifiques rencontrés par les femmes cheffes d'entreprise de la diaspora, le HCFCED se positionne comme <strong>un espace structuré de solidarité, de réflexion stratégique, de formation et de mise en réseau.</strong>
        </p>
        <p>
          La branche France du Haut Conseil, présidée par Madame Ange Boua et récemment ouverte, s'inscrit dans une dynamique ambitieuse visant à <strong>renforcer le leadership économique féminin</strong>, à favoriser la coopération internationale et à créer des ponts durables entre la diaspora et les pays d'origine.
        </p>
      </Bloc>

      <Bloc titre="Notre mission & vision" photo="/img/apropos/mission.webp" alt="Une membre du HCFCED, écharpe bleue" couleur="#f5c400">
        <p>
          La mission du HCFCED est de <strong>créer un cadre fédérateur et inspirant</strong> permettant aux femmes cheffes d'entreprise de la diaspora de :
        </p>
        <ul>
          <li><strong>partager</strong> leurs expériences et expertises,</li>
          <li><strong>renforcer</strong> leurs compétences managériales,</li>
          <li><strong>accroître</strong> leur visibilité et leur influence.</li>
        </ul>
        <p>
          Nous croyons que les femmes cheffes d'entreprise sont <strong>des leviers majeurs de croissance, d'innovation et de transformation,</strong> capables d'impacter positivement et de participer au rayonnement de la diaspora à l'échelle mondiale.
        </p>
      </Bloc>

      <Bloc titre="Nos valeurs" photo="/img/apropos/valeurs.webp" alt="Une membre du HCFCED, chapeau et écharpe bleus" couleur="#2a7fbf">
        <p>Les actions du Haut Conseil reposent sur des valeurs fortes et partagées :</p>
        <ul>
          <li><strong>Solidarité :</strong> encourager l'entraide et le soutien mutuel</li>
          <li><strong>Excellence :</strong> promouvoir la compétence, la rigueur et la performance</li>
          <li><strong>Leadership féminin :</strong> renforcer la confiance et la légitimité des femmes</li>
          <li><strong>Transmission :</strong> partager les savoirs et les expériences</li>
          <li><strong>Impact :</strong> inscrire chaque action dans une logique de transformation durable</li>
        </ul>
      </Bloc>

      <Bloc titre="Le public concerné" photo="/img/apropos/public.webp" alt="Une membre du HCFCED en tenue blanche" couleur="#2f8a1f">
        <p>Le HCFCED s'adresse principalement à :</p>
        <ul className="ap-aere">
          <li><strong>Femmes cheffes d'entreprise, entrepreneures,</strong> indépendantes ou porteuses de projets</li>
          <li>Issues de la <strong>diaspora</strong></li>
          <li><strong>Installées en France</strong> et/ou développant des activités à l'international</li>
          <li><strong>Évoluant dans des secteurs variés :</strong> commerce, services, industrie créative, conseil, innovation, restauration, culture, etc.</li>
        </ul>
      </Bloc>

      <section className="ap-bloc ap-sans-photo reveal" style={{ "--ac": "#b03b8a" } as CSSProperties}>
        <div className="ap-contenu">
          <h2 className="ap-titre">Programme annuel</h2>
          <p>
            L'année est basée sur une <strong>programmation structurée autour de rencontres, de formations et d'événements à fort impact</strong> pour renforcer le leadership économique des femmes de la diaspora :
          </p>
          <ul className="ap-programme">
            {PROGRAMME.map(([ic, t, c]) => (
              <li key={t}><span style={{ color: c }} aria-hidden="true">{ic}</span>{t}</li>
            ))}
          </ul>
          <p><Link to="/evenements" className="btn btn-plein">Voir l'agenda complet</Link></p>
        </div>
        <img className="ap-logo" src="/logo-hcfce-sm.webp" alt="" aria-hidden="true" />
      </section>

      <Bloc id="bureau" titre="Gouvernance" photo="/img/apropos/gouvernance.webp" alt="Une membre du HCFCED, écharpe bleue" couleur="#f5c400">
        <p>
          Le Haut Conseil est animé par la présidente mais également par une <strong>équipe dirigeante composée de femmes entrepreneures engagées,</strong> aux parcours diversifiés et complémentaires.
        </p>
        <p>La gouvernance repose sur :</p>
        <ul>
          <li>un bureau exécutif,</li>
          <li>des instances consultatives,</li>
          <li>et un réseau de membres actives contribuant aux orientations stratégiques et aux actions du HCFCED.</li>
        </ul>
        <p><strong>Cette organisation garantit une gestion rigoureuse, une vision partagée et une prise de décision collective.</strong></p>
        <div className="ap-affiches">
          {[
            { slug: "ange-sephora-boua", img: "/img/bureau/affiche-presidente.webp", alt: "Ange Sephora Boua, présidente, bureau exécutif 2026" },
            { slug: "gylly-jacquet", img: "/img/bureau/affiche-vice-presidente.webp", alt: "Gylly Jacquet, vice-présidente, bureau exécutif 2026" },
          ].map((a) => (
            <Link to={`/membres/${a.slug}`} className="affiche" key={a.slug}>
              <img src={a.img} alt={a.alt} width="793" height="1122" loading="lazy" />
            </Link>
          ))}
        </div>
        <p><Link to="/departements" className="btn btn-ghost">Nos départements</Link></p>
      </Bloc>

      <Bloc titre="Nos partenaires" photo="/img/apropos/partenaires.webp" alt="Deux membres du HCFCED" couleur="#2a7fbf">
        <p>Le HCFCED développe des partenariats avec :</p>
        <ul>
          <li>des institutions publiques et privées,</li>
          <li>des entreprises,</li>
          <li>des établissements financiers,</li>
          <li>des organisations engagées en faveur de l'entrepreneuriat féminin et de la diaspora.</li>
        </ul>
        <p>
          Ces collaborations visent à <strong>co-construire des programmes à fort impact, favoriser l'accès aux ressources et renforcer l'écosystème entrepreneurial féminin.</strong>
        </p>
        <p><Link to="/partenaires" className="btn btn-ghost">Voir nos partenaires</Link></p>
      </Bloc>

      {/* Dernière page du dossier : contact */}
      <section className="ap-fin reveal">
        <div className="ap-fin-gauche">
          <p className="ap-fin-texte">
            <strong>Le Haut Conseil des Femmes Cheffes d'Entreprise de la Diaspora se tient à la disposition de l'ensemble des partenaires, institutions et médias souhaitant accompagner et soutenir cette dynamique collective.</strong>
          </p>
          <p className="ap-fin-tel">
            <span aria-hidden="true">✆</span>
            <span>
              <a href="tel:+33782388237">+33 7 82 38 82 37</a>
              <a href="tel:+33764414033">+33 7 64 41 40 33</a>
            </span>
          </p>
          <img src="/img/apropos/equipe.webp" alt="L'équipe du HCFCED" loading="lazy" />
        </div>
        <ul className="ap-piliers" aria-hidden="true">
          {PILIERS.map(([t, c], i) => (
            <li key={t} style={{ "--ac": c, "--i": i } as CSSProperties}>{t}</li>
          ))}
        </ul>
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
    </div>
  );
}
