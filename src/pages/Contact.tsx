import PageHero from "../components/PageHero";
import MailForm from "../components/MailForm";
import { SocialIcon } from "../components/SocialIcon";
import { useReglages } from "../lib/data";

export default function Contact() {
  const R = useReglages();
  return (
    <>
      <PageHero eyebrow="Contact" title="Écrivez-nous">
        Une question ? Nous vous répondons.
      </PageHero>
      <section className="section contact-grid">
        <div className="contact-cards">
          <a className="card contact-card reveal" href={`mailto:${R.email}`} style={{ ["--accent" as string]: "var(--yellow)" }}>
            <span className="eyebrow">E-mail</span>
            <strong>{R.email}</strong>
          </a>
          <div className="card contact-card reveal" style={{ ["--accent" as string]: "var(--blue-light)" }}>
            <span className="eyebrow">Siège</span>
            <address>{R.adresse_rue}<br />{R.adresse_ville}</address>
          </div>
          <div className="card contact-card reveal" style={{ ["--accent" as string]: "var(--magenta)" }}>
            <span className="eyebrow">Réseaux sociaux</span>
            <div className="socials">
              {R.reseaux.map((r) => (
                <a key={r.nom} href={r.url} target="_blank" rel="noopener noreferrer" aria-label={r.nom} title={r.nom}>
                  <SocialIcon name={r.nom} />
                </a>
              ))}
            </div>
          </div>
        </div>
        <div className="panel reveal">
          <h2>Envoyer un message</h2>
          <MailForm
            subject={(v) => `[${v.objet ?? "Contact"}] ${v.nom ?? ""}`.trim()}
            table="messages_contact"
            submitLabel="Envoyer"
            fields={[
              { name: "nom", label: "Nom et prénom", required: true, autoComplete: "name" },
              { name: "email", label: "E-mail", type: "email", required: true, autoComplete: "email" },
              { name: "objet", label: "Objet", type: "select", required: true, options: ["Adhésion", "Partenariat", "Presse", "Événement", "Autre"] },
              { name: "message", label: "Message", type: "textarea", required: true },
            ]}
            notice={<>Vos informations servent uniquement à vous répondre. Voir la <a href="/confidentialite">politique de confidentialité</a>.</>}
          />
        </div>
      </section>
    </>
  );
}
