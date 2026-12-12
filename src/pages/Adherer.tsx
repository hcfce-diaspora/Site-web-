import { Link } from "react-router-dom";
import PageHero from "../components/PageHero";
import MailForm from "../components/MailForm";
import { useFaq, useReglages } from "../lib/data";
import { CHARTE } from "../lib/content";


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
  return (
    <>
      <PageHero eyebrow="Adhésion et paiement" title="Votre ambition mérite un réseau à sa hauteur">
        Adhésion 100 € · contribution 20 € par mois. Remplissez le questionnaire, joignez votre virement, l'équipe valide.
      </PageHero>
      <section className="section adh-form" id="demande">
        <div className="panel reveal">
          <h2>Questionnaire d'adhésion</h2>
          <p className="muted">Le HCFCED œuvre pour la promotion du leadership féminin et de l'entrepreneuriat. Après examen de votre candidature, les modalités de paiement vous seront communiquées.</p>
          <MailForm
            subject={(v) => `Demande d'adhésion — ${v.prenom ?? ""} ${v.nom ?? ""}`.trim()}
            table="demandes_adhesion"
            etapes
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
      <section className="section" id="reglement">
        <h2 className="reveal">Règlement intérieur</h2>
        <p className="lead reveal">La charte de comportement crée un cadre bienveillant, respectueux et sécurisant pour toutes les femmes de l'association. Lisez chacun des 12 principes avant de cocher votre engagement dans le questionnaire.</p>
        <ol className="charte">
          {CHARTE.map((c, i) => (
            <li key={c.titre} className="reveal">
              <details>
                <summary><span className="charte-num">{i + 1}</span>{c.titre}</summary>
                <p>{c.texte}</p>
                <p className="charte-retenir"><strong>À retenir :</strong> {c.retenir}</p>
              </details>
            </li>
          ))}
        </ol>
        <div className="reglement-actions reveal">
          <a className="btn btn-plein" href={R.reglement_url} target="_blank" rel="noopener noreferrer" download={R.reglement_url.startsWith("/") ? "charte-de-comportement-HCFCED.pdf" : undefined}>Télécharger le règlement (PDF)</a>
          {R.reglement_version && <span className="muted">{R.reglement_version}</span>}
        </div>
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
    </>
  );
}
