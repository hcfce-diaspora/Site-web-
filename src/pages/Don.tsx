import { Link } from "react-router-dom";
import PageHero from "../components/PageHero";
import { useReglages } from "../lib/data";
import Virement from "../components/Virement";

const UTILITE = [
  { t: "Former", d: "Des ateliers accessibles à toutes." },
  { t: "Accompagner", d: "Du mentorat pour les porteuses de projet." },
  { t: "Faire rayonner", d: "Des événements qui donnent de la visibilité." },
];

/** Page « Faire un don » : don de 5 € ou montant libre, via la plateforme de paiement réglée dans le tableau de bord. */
export default function Don() {
  const R = useReglages();
  const libre = R.don_lien;
  const cinq = R.don_lien_5 || R.don_lien;
  return (
    <>
      <PageHero eyebrow="Faire un don" title="Soutenez l'entrepreneuriat féminin de la diaspora">
        Chaque don, même modeste, finance nos actions.
      </PageHero>
      <section className="section">
        <div className="don-carte reveal">
          <h2>Je soutiens le HCFCED</h2>
          {libre ? (
            <>
              <div className="don-montants">
                <a className="don-choix" href={cinq} target="_blank" rel="noopener noreferrer">
                  <strong>5 €</strong>
                  <span>Un geste simple</span>
                </a>
                <a className="don-choix" href={libre} target="_blank" rel="noopener noreferrer">
                  <strong>Libre</strong>
                  <span>Le montant de votre choix</span>
                </a>
              </div>
              <a className="btn btn-plein don-btn" href={libre} target="_blank" rel="noopener noreferrer">Je soutiens le HCFCED</a>
              <p className="muted">Paiement sécurisé sur une plateforme dédiée aux associations. Vous recevez une confirmation par e-mail.</p>
            </>
          ) : R.virement_iban ? (
            <>
              <div className="don-montants">
                <div className="don-choix"><strong>5 €</strong><span>Un geste simple</span></div>
                <div className="don-choix"><strong>Libre</strong><span>Le montant de votre choix</span></div>
              </div>
              <a className="btn btn-plein don-btn" href="#virement-don">Je soutiens le HCFCED</a>
            </>
          ) : (
            <>
              <p>Le don en ligne ouvre très prochainement. En attendant, écrivez-nous pour soutenir nos actions.</p>
              <Link className="btn btn-plein don-btn" to="/contact">Je soutiens le HCFCED</Link>
            </>
          )}
          {R.virement_iban && (
            <div id="virement-don" className="don-virement">
              <Virement titre="Faire un don par virement" montants="5 € ou le montant de votre choix." libelle="« Don HCFCED », suivi de votre nom" />
              <p className="muted">Merci ! Pour recevoir un mot de remerciement, envoyez-nous la capture de votre virement par la page <Link to="/contact">Contact</Link>.</p>
            </div>
          )}
        </div>
      </section>
      <section className="section">
        <h2 className="reveal" style={{ textAlign: "center" }}>À quoi sert votre don</h2>
        <div className="grid3">
          {UTILITE.map((u, i) => (
            <article className="axis reveal" key={u.t} style={{ ["--accent" as string]: ["var(--green)", "var(--magenta)", "var(--yellow)"][i] }}>
              <span className="axis-dot" aria-hidden="true" />
              <h3>{u.t}</h3>
              <p>{u.d}</p>
            </article>
          ))}
        </div>
      </section>
    </>
  );
}
