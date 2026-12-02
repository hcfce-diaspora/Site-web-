import PageHero from "../components/PageHero";
import MailForm from "../components/MailForm";
import { FAQ } from "../lib/content";

const AVANTAGES = [
  { t: "Un réseau", d: "Des dirigeantes et porteuses de projets en France, en Afrique et dans la diaspora." },
  { t: "De l'accompagnement", d: "Mentorat, formations et partage d'expertise au sein des départements." },
  { t: "De la visibilité", d: "Vos réussites mises en lumière lors des événements et sur nos supports." },
  { t: "Des opportunités", d: "Partenariats, achats groupés et ouverture vers de nouveaux marchés." },
];

const ETAPES = ["Vous envoyez votre demande", "Le bureau l'étudie et vous contacte", "Vous réglez la cotisation", "Bienvenue dans le réseau !"];

export default function Adherer() {
  return (
    <>
      <PageHero eyebrow="Rejoindre le HCFCED" title="Votre ambition mérite un réseau à sa hauteur">
        Vous êtes cheffe d'entreprise ou porteuse de projet ? Rejoignez une communauté de femmes engagées.
      </PageHero>
      <section className="section">
        <div className="grid4">
          {AVANTAGES.map((a, i) => (
            <article className="axis reveal" key={a.t} style={{ ["--accent" as string]: ["var(--blue-light)", "var(--green)", "var(--magenta)", "var(--yellow)"][i], transitionDelay: `${i * 0.08}s` }}>
              <span className="axis-dot" aria-hidden="true" />
              <h3>{a.t}</h3>
              <p>{a.d}</p>
            </article>
          ))}
        </div>
      </section>
      <section className="section">
        <h2 className="reveal">Comment ça se passe</h2>
        <ol className="steps reveal">
          {ETAPES.map((e, i) => (
            <li key={e}><span>{i + 1}</span>{e}</li>
          ))}
        </ol>
        <p className="muted reveal">
          Cotisation : 10 € par mois pour les événements (statuts de l'association). L'envoi d'une demande ne vaut pas validation de l'adhésion.
        </p>
      </section>
      <section className="section">
        <h2 className="reveal">Questions fréquentes</h2>
        <div className="faq">
          {FAQ.map((f) => (
            <details className="reveal" key={f.q}>
              <summary>{f.q}</summary>
              <p>{f.r}</p>
            </details>
          ))}
        </div>
      </section>
      <section className="section">
        <div className="panel reveal">
          <h2>Votre demande d'adhésion</h2>
          <MailForm
            subject={(v) => `Demande d'adhésion — ${v.prenom ?? ""} ${v.nom ?? ""}`.trim()}
            table="demandes_adhesion"
            submitLabel="Envoyer ma demande"
            fields={[
              { name: "prenom", label: "Prénom", required: true, autoComplete: "given-name" },
              { name: "nom", label: "Nom", required: true, autoComplete: "family-name" },
              { name: "email", label: "E-mail", type: "email", required: true, autoComplete: "email" },
              { name: "telephone", label: "Téléphone", type: "tel", autoComplete: "tel" },
              { name: "entreprise", label: "Entreprise ou projet", required: true, autoComplete: "organization" },
              { name: "secteur", label: "Secteur d'activité", required: true },
              { name: "ville", label: "Ville et pays d'activité", required: true },
              { name: "attentes", label: "Vos attentes", type: "select", required: true, options: ["Réseau", "Accompagnement", "Événements", "Visibilité", "Tout cela à la fois"] },
              { name: "site_web", label: "Site professionnel (facultatif)", type: "url" },
              { name: "message", label: "Quelques mots sur vous", type: "textarea" },
            ]}
            notice={<>Vos informations servent uniquement à traiter votre demande. Voir la <a href="/confidentialite">politique de confidentialité</a>.</>}
          />
        </div>
      </section>
    </>
  );
}
