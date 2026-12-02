import { SITE } from "../lib/site";

export default function MentionsLegales() {
  return (
    <section className="page legal">
      <p className="eyebrow">Informations légales</p>
      <h1>Mentions légales</h1>

      <h2>Éditeur du site</h2>
      <p>
        {SITE.denominationOfficielle}
        <br />
        {SITE.formeJuridique}, déclarée à la {SITE.prefecture} le {SITE.dateDeclaration} ({SITE.publicationJO}).
        <br />
        Siège social : {SITE.siege.rue}, {SITE.siege.ville}, {SITE.siege.pays}
        <br />
        N° RNA : {SITE.rna} — SIREN : {SITE.siren} — SIRET du siège : {SITE.siret}
        <br />
        Contact : <a href={`mailto:${SITE.email}`}>{SITE.email}</a>
      </p>

      <h2>Directrice de la publication</h2>
      <p>La Présidente du {SITE.sigle}.</p>

      <h2>Hébergement</h2>
      <p>
        Site hébergé par Vercel Inc. (vercel.com). Données hébergées par Supabase (supabase.com), dans l'Union européenne.
      </p>

      <h2>Propriété intellectuelle</h2>
      <p>
        Le logo, les textes et les photographies de ce site appartiennent au {SITE.sigle} ou à leurs auteurs et ne peuvent
        être réutilisés sans autorisation.
      </p>

      <h2>Données personnelles</h2>
      <p>
        Voir la <a href="/confidentialite">politique de confidentialité</a>.
      </p>
    </section>
  );
}
