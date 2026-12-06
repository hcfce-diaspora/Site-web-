import { Link } from "react-router-dom";
import PageHero from "../components/PageHero";
import MailForm from "../components/MailForm";
import { useFaq, useReglages } from "../lib/data";

const AVANTAGES = [
  { t: "Un réseau", d: "Des dirigeantes de toute la diaspora." },
  { t: "De l'accompagnement", d: "Mentorat et formations." },
  { t: "De la visibilité", d: "Vos réussites mises en avant." },
  { t: "Des opportunités", d: "Partenariats et nouveaux marchés." },
];

const ETAPES = ["Vous envoyez votre demande", "Le bureau l'étudie et vous contacte", "Vous réglez en ligne", "Bienvenue dans le réseau !"];

/** Adhésion et paiement : avantages, étapes, paiement en ligne, règlement intérieur, FAQ, demande d'adhésion. */
export default function Adherer() {
  const FAQ = useFaq();
  const R = useReglages();
  const paiements = [
    { t: "Adhésion", d: "Pour devenir membre du réseau.", lien: R.adhesion_lien, btn: "Régler mon adhésion" },
    { t: "Cotisation", d: "Pour participer aux événements.", lien: R.cotisation_lien, btn: "Régler ma cotisation" },
  ];
  return (
    <>
      <PageHero eyebrow="Adhésion et paiement" title="Votre ambition mérite un réseau à sa hauteur">
        Cheffe d'entreprise ou porteuse de projet ? Rejoignez-nous.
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
      </section>
      <section className="section" id="paiement">
        <h2 className="reveal">Régler en ligne</h2>
        <p className="muted reveal">{R.adhesion_tarif}</p>
        <div className="paiement-grille">
          {paiements.map((p) => (
            <article className="paiement reveal" key={p.t}>
              <h3>{p.t}</h3>
              <p>{p.d}</p>
              {p.lien ? (
                <a className="btn btn-plein" href={p.lien} target="_blank" rel="noopener noreferrer">{p.btn}</a>
              ) : (
                <p className="muted">Paiement en ligne bientôt disponible. Le bureau vous indique les modalités après votre demande.</p>
              )}
            </article>
          ))}
        </div>
        <p className="muted reveal">Paiement sécurisé sur une plateforme dédiée aux associations. Un reçu vous est envoyé par e-mail.</p>
      </section>
      <section className="section" id="reglement">
        <h2 className="reveal">Règlement intérieur</h2>
        {R.reglement_url ? (
          <div className="reglement reveal">
            <iframe src={`${R.reglement_url}#view=FitH`} title="Règlement intérieur du HCFCED" loading="lazy" />
            <div className="reglement-actions">
              <a className="btn btn-ghost" href={R.reglement_url} target="_blank" rel="noopener noreferrer">Ouvrir en plein écran</a>
              <a className="btn btn-plein" href={`${R.reglement_url}?download=reglement-interieur-HCFCED.pdf`}>Télécharger (PDF)</a>
              {R.reglement_version && <span className="muted">{R.reglement_version}</span>}
            </div>
          </div>
        ) : (
          <p className="muted reveal">Le règlement intérieur sera bientôt consultable ici. Il vous est remis avec votre adhésion.</p>
        )}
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
      <section className="section" id="demande">
        <div className="panel reveal">
          <h2>Votre demande d'adhésion</h2>
          <MailForm
            subject={(v) => `Demande d'adhésion — ${v.prenom ?? ""} ${v.nom ?? ""}`.trim()}
            table="demandes_adhesion"
            submitLabel="Envoyer ma demande"
            reglement={R.reglement_url ? { url: R.reglement_url, version: R.reglement_version } : undefined}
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
            notice={<>Vos informations servent uniquement à traiter votre demande. Voir la <Link to="/confidentialite">politique de confidentialité</Link>.</>}
          />
        </div>
      </section>
    </>
  );
}
