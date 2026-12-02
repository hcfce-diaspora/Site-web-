import { Link } from "react-router-dom";
import PageHero from "../components/PageHero";

const OFFRES = [
  { t: "Visibilité", d: "Votre marque associée aux événements et aux supports du HCFCED.", c: "var(--yellow)" },
  { t: "Engagement", d: "Un soutien concret à l'entrepreneuriat féminin et à la diaspora.", c: "var(--magenta)" },
  { t: "Réseau", d: "Un accès privilégié à des dirigeantes de France, d'Afrique et du monde.", c: "var(--blue-light)" },
  { t: "Coopération", d: "Des projets communs : formations, achats groupés, commerce international.", c: "var(--green)" },
];

export default function Partenaires() {
  return (
    <>
      <PageHero eyebrow="Partenaires" title="Construisons ensemble">
        Institutions, entreprises, réseaux : le HCFCED s'entoure de partenaires qui partagent son ambition.
      </PageHero>
      <section className="section">
        <h2 className="reveal">Pourquoi devenir partenaire ?</h2>
        <div className="grid4">
          {OFFRES.map((o, i) => (
            <article className="axis reveal" key={o.t} style={{ ["--accent" as string]: o.c, transitionDelay: `${i * 0.08}s` }}>
              <span className="axis-dot" aria-hidden="true" />
              <h3>{o.t}</h3>
              <p>{o.d}</p>
            </article>
          ))}
        </div>
      </section>
      <section className="section">
        <div className="panel reveal">
          <p className="eyebrow">Ils nous soutiennent</p>
          <h2>Nos partenaires</h2>
          <p className="muted">Les logos de nos partenaires seront présentés ici.</p>
        </div>
      </section>
      <section className="section cta reveal">
        <h2>Vous souhaitez soutenir le HCFCED ?</h2>
        <p className="lead">Notre département Partenariats & sponsors vous répond.</p>
        <Link to="/contact" className="btn btn-gold">Proposer un partenariat</Link>
      </section>
    </>
  );
}
