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

const ETAPES = ["Vous remplissez le questionnaire", "Le bureau étudie votre candidature", "Vous recevez les modalités de paiement", "Bienvenue dans le réseau !"];

/** Adhésion et paiement : avantages, étapes, paiement en ligne, règlement intérieur, FAQ, demande d'adhésion. */
/** Coordonnées de virement (saisies dans le tableau de bord). */
function Virement({ R }: { R: ReturnType<typeof useReglages> }) {
  return (
    <div className="paiement virement">
      <h3>Coordonnées pour le virement</h3>
      <p className="muted">Adhésion 100 € · contribution 20 € par mois, soit 240 € par an (en 1, 2, 3 ou 4 fois).</p>
      <dl>
        <div><dt>Bénéficiaire</dt><dd>{R.virement_titulaire}</dd></div>
        <div><dt>IBAN</dt><dd><code>{R.virement_iban}</code> <button type="button" className="copier" onClick={() => navigator.clipboard?.writeText(R.virement_iban.replace(/\s/g, ""))}>Copier</button></dd></div>
        {R.virement_bic && <div><dt>BIC</dt><dd><code>{R.virement_bic}</code></dd></div>}
        {R.virement_banque && <div><dt>Banque</dt><dd>{R.virement_banque}</dd></div>}
      </dl>
      <p className="muted">Libellé : « Adhésion HCFCED » ou « Contribution HCFCED », suivi de votre nom et prénom.</p>
    </div>
  );
}

export default function Adherer() {
  const FAQ = useFaq();
  const R = useReglages();
  const paiements = [
    { t: "Adhésion", prix: "100 €", d: "Une seule fois. Comprend l'écharpe, le couvre-chef et la carte de membre.", lien: R.adhesion_lien, btn: "Régler mon adhésion" },
    { t: "Contribution", prix: "20 € / mois", d: "Soit 240 € par an, payable en 1, 2, 3 ou 4 fois. Période : du 1er janvier au 31 décembre 2027.", lien: R.cotisation_lien, btn: "Régler ma contribution" },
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
              <p className="paiement-prix">{p.prix}</p>
              <p>{p.d}</p>
              {p.lien ? (
                <a className="btn btn-plein" href={p.lien} target="_blank" rel="noopener noreferrer">{p.btn}</a>
              ) : (
                <p className="muted">{R.virement_iban ? "Règlement par virement : coordonnées ci-dessous." : "Le bureau vous indique les modalités de paiement après votre candidature."}</p>
              )}
            </article>
          ))}
        </div>
        {R.virement_iban && (
          <p className="reveal">
            <strong>Comment régler :</strong> faites votre virement, puis joignez la capture dans le questionnaire ci-dessous. L'équipe la vérifie et valide votre adhésion.{" "}
            <a href="#demande">Aller au questionnaire</a>
          </p>
        )}
        {(R.adhesion_lien || R.cotisation_lien) && <p className="muted reveal">Paiement en ligne sécurisé sur une plateforme dédiée aux associations. Un reçu vous est envoyé par e-mail.</p>}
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
          <h2>Questionnaire d'adhésion</h2>
          <p className="muted">Le HCFCED œuvre pour la promotion du leadership féminin et de l'entrepreneuriat. Après examen de votre candidature, les modalités de paiement vous seront communiquées.</p>
          <MailForm
            subject={(v) => `Demande d'adhésion — ${v.prenom ?? ""} ${v.nom ?? ""}`.trim()}
            table="demandes_adhesion"
            submitLabel="Envoyer ma candidature"
            reglement={R.reglement_url ? { url: R.reglement_url, version: R.reglement_version } : undefined}
            fields={[
              { name: "prenom", label: "Prénom(s)", required: true, autoComplete: "given-name", partie: "Vous" },
              { name: "nom", label: "Nom", required: true, autoComplete: "family-name" },
              { name: "date_naissance", label: "Date de naissance", type: "date", required: true, extra: true },
              { name: "nationalite", label: "Nationalité", required: true, extra: true },
              { name: "pays", label: "Pays de résidence", required: true, autoComplete: "country-name", extra: true },
              { name: "ville", label: "Ville de résidence", required: true, autoComplete: "address-level2" },
              { name: "email", label: "Adresse e-mail", type: "email", required: true, autoComplete: "email" },
              { name: "telephone", label: "Numéro de téléphone (WhatsApp)", type: "tel", required: true, autoComplete: "tel" },
              { name: "profession", label: "Profession / fonction actuelle", required: true, autoComplete: "organization-title", extra: true, partie: "Votre activité" },
              { name: "entreprise", label: "Nom de votre entreprise / organisation", required: true, autoComplete: "organization" },
              { name: "secteur", label: "Secteur d'activité", type: "select", required: true, options: ["Commerce", "Entrepreneuriat", "Immobilier", "Beauté / Mode", "Technologie", "Formation / Coaching", "Santé", "Finance", "Autre"] },
              { name: "anciennete", label: "Depuis combien d'années êtes-vous entrepreneure ?", type: "radio", options: ["Moins de 1 an", "1 à 3 ans", "3 à 5 ans", "Plus de 5 ans"], extra: true },
              { name: "message", label: "Pourquoi souhaitez-vous rejoindre le HCFCED ?", type: "textarea", required: true, partie: "Votre projet" },
              { name: "projet", label: "Êtes-vous débutante ou souhaitez-vous vous lancer en entrepreneuriat ?", aide: "Si oui, exposez-nous votre idée.", type: "textarea", extra: true },
              { name: "attentes", label: "Quelles sont vos attentes en rejoignant le réseau ?", type: "textarea", required: true },
              { name: "activites", label: "Seriez-vous intéressée par les activités suivantes ?", type: "checkboxes", options: ["Conférences", "Événements de networking", "Panels et formations", "Projets entrepreneuriaux", "Représentation internationale", "Actions solidaires", "Mentorat"], extra: true },
              { name: "frais_lus", label: "Avez-vous pris connaissance des frais d'adhésion ?", aide: "Adhésion 100 € · contribution 20 € par mois, soit 240 € par an.", type: "radio", required: true, options: ["Oui", "Non"], extra: true, partie: "Engagement" },
              { name: "confirmation", label: "Je confirme ma volonté de rejoindre le Haut Conseil des Femmes Cheffes d'Entreprise de la Diaspora (HCFCED).", type: "radio", required: true, options: ["Oui"], extra: true },
              ...(R.virement_iban
                ? [{ name: "justificatif", label: "Capture ou reçu de votre virement", aide: "Photo d'écran, JPG, PNG ou PDF, 5 Mo maximum.", type: "file" as const, required: true, partie: "Paiement", avant: <Virement R={R} /> }]
                : []),
            ]}
            notice={<>Vos informations servent uniquement à traiter votre demande. Voir la <Link to="/confidentialite">politique de confidentialité</Link>.</>}
          />
        </div>
      </section>
    </>
  );
}
