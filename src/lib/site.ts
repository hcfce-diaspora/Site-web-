/**
 * Informations officielles du HCFCED, en un seul endroit.
 * Sources : avis de situation SIRENE (06/11/2025), Journal officiel du 23/09/2025 (annonce n° 2416), statuts.
 * Pour modifier une coordonnée ou un lien, il suffit de changer la valeur ici.
 */
export const SITE = {
  /** Adresse définitive du site (nom de domaine acheté chez LWS, relié à Vercel). */
  url: "https://hcfce-diaspora.fr",
  /**
   * Indexation Google : false pendant le développement (le site n'apparaît pas dans Google).
   * Passer à true le jour de la mise en ligne sur le vrai nom de domaine.
   */
  indexable: false,
  sigle: "HCFCED",
  nom: "Haut Conseil des Femmes Chefs d'Entreprise de la Diaspora",
  // Dénomination exacte telle qu'enregistrée (à reprendre à l'identique dans les documents légaux).
  denominationOfficielle: "Haut Conseil des Femmes Chefs d'Entreprise de la Diasporas (HCFCED)",
  devise: "La force d'un réseau, l'audace des femmes",
  // Slogan de la Vitrine collective 2027, affiché à côté du logo.
  slogan: "Ensemble, faisons rayonner l'entrepreneuriat féminin de la diaspora",
  objet: "Promouvoir l'entrepreneuriat féminin",
  formeJuridique: "Association déclarée (loi du 1er juillet 1901)",
  rna: "W932013808",
  siren: "992 196 535",
  siret: "992 196 535 00015",
  ape: "94.12Z – Activités des organisations professionnelles",
  dateDeclaration: "19 septembre 2025",
  prefecture: "Sous-préfecture du Raincy",
  publicationJO: "Journal officiel du 23 septembre 2025, annonce n° 2416",
  siege: { rue: "7, allée Hervé Bazin", ville: "93160 Noisy-le-Grand", pays: "France" },
  email: "hcfce.diaspora@gmail.com",
  reseaux: [
    { nom: "Facebook", url: "https://www.facebook.com/share/1DzuwiPV3b/" },
    { nom: "TikTok", url: "https://www.tiktok.com/@hcfce25" },
    { nom: "YouTube", url: "https://www.youtube.com/@HCFCEDIASPORA/videos" },
  ],
} as const;
