import { SITE } from "../lib/site";

export default function Confidentialite() {
  return (
    <section className="page legal">
      <p className="eyebrow">Données personnelles</p>
      <h1>Politique de confidentialité</h1>
      <p>Dernière mise à jour : 2 décembre 2026.</p>

      <h2>Responsable du traitement</h2>
      <p>
        {SITE.denominationOfficielle}, {SITE.siege.rue}, {SITE.siege.ville}. Contact : <a href={`mailto:${SITE.email}`}>{SITE.email}</a>.
      </p>

      <h2>Données collectées et finalités</h2>
      <p>
        Le site ne collecte des données que lorsque vous nous écrivez : les formulaires de contact et d'adhésion préparent un e-mail
        dans votre messagerie, que vous choisissez d'envoyer. Nous utilisons ces informations (nom, coordonnées, entreprise, message)
        uniquement pour vous répondre et pour étudier votre demande d'adhésion.
      </p>

      <h2>Base légale</h2>
      <p>Votre demande (mesures précontractuelles liées à l'adhésion) et notre intérêt légitime à répondre aux messages reçus.</p>

      <h2>Durée de conservation</h2>
      <p>
        Les messages sont conservés le temps nécessaire au traitement de la demande, puis au maximum 3 ans après le dernier échange.
        Les données des membres sont conservées pendant la durée de l'adhésion.
      </p>

      <h2>Destinataires</h2>
      <p>Seuls les membres du bureau chargés de traiter votre demande y ont accès. Aucune donnée n'est vendue ni cédée.</p>

      <h2>Cookies et mesure d'audience</h2>
      <p>Le site n'utilise aucun cookie publicitaire ni outil de suivi. Seules des données techniques nécessaires à l'affichage peuvent être conservées dans votre navigateur.</p>

      <h2>Vos droits</h2>
      <p>
        Vous pouvez demander l'accès, la rectification, l'effacement ou la limitation de vos données, et vous opposer à leur traitement,
        en écrivant à <a href={`mailto:${SITE.email}`}>{SITE.email}</a>. Vous pouvez aussi adresser une réclamation à la CNIL (cnil.fr).
      </p>
    </section>
  );
}
