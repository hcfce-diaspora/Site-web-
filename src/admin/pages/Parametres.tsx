import { useEffect, useState, type FormEvent } from "react";
import { client, erreurLisible, envoyerImage, envoyerPdf, envoyerVideo } from "../lib";
import { REGLAGES_DEFAUT } from "../../lib/data";
import { DIAPORAMA_DEFAUT } from "../../lib/content";

type Diapo = { type: "photo" | "video"; src: string; alt: string; position?: string; poster?: string };
type P = Record<string, unknown> & { chiffres?: { valeur: string; libelle: string }[]; diaporama?: Diapo[] };
const CADRAGES: [string, string][] = [["50% 10%", "Haut (visages en haut)"], ["50% 30%", "Haut-centre"], ["50% 50%", "Centre"], ["50% 80%", "Bas"]];

const GROUPES: { titre: string; champs: [string, string, "texte" | "long" | "url" | "email"][] }[] = [
  {
    titre: "Bandeau d'annonce",
    champs: [["bandeau", "Message affiché tout en haut du site (laisser vide pour masquer)", "texte"]],
  },
  {
    titre: "Accueil",
    champs: [
      ["accueil_surtitre", "Petit texte au-dessus du titre", "texte"],
      ["accueil_titre", "Titre (1re ligne)", "texte"],
      ["accueil_titre_accent", "Titre (2e ligne, en magenta)", "texte"],
      ["accueil_texte", "Phrase sous le titre", "long"],
      ["mot_presidente", "Mot de la Présidente (vide = devise du réseau)", "long"],
    ],
  },
  {
    titre: "Coordonnées",
    champs: [
      ["slogan", "Slogan (à côté du logo)", "texte"],
      ["email", "E-mail de contact", "email"],
      ["telephone", "Téléphone", "texte"],
      ["adresse_rue", "Adresse (rue)", "texte"],
      ["adresse_ville", "Code postal et ville", "texte"],
    ],
  },
  {
    titre: "Dons et paiements en ligne",
    champs: [
      ["don_lien", "Lien du formulaire de don (montant libre), ex. HelloAsso", "url"],
      ["don_lien_5", "Lien du don de 5 € (facultatif : sinon le lien ci-dessus est utilisé)", "url"],
      ["adhesion_lien", "Lien de paiement de l'adhésion", "url"],
      ["cotisation_lien", "Lien de paiement de la cotisation", "url"],
      ["adhesion_tarif", "Phrase sur les tarifs (page Adhésion)", "texte"],
      ["virement_titulaire", "Virement : titulaire du compte", "texte"],
      ["virement_iban", "Virement : IBAN", "texte"],
      ["virement_bic", "Virement : BIC", "texte"],
      ["virement_banque", "Virement : banque (nom et adresse)", "texte"],
    ],
  },
  {
    titre: "Réseaux sociaux",
    champs: [
      ["facebook", "Facebook", "url"],
      ["tiktok", "TikTok", "url"],
      ["youtube", "YouTube", "url"],
      ["instagram", "Instagram", "url"],
      ["linkedin", "LinkedIn", "url"],
    ],
  },
];

/** Réglages généraux du site : textes de l'accueil, coordonnées, réseaux, chiffres clés, bandeau. */
export default function Parametres({ notifier }: { notifier: (m: string, ok?: boolean) => void }) {
  const [p, setP] = useState<P | null>(null);
  const [occupe, setOccupe] = useState(false);
  const [pdfEnvoi, setPdfEnvoi] = useState(false);
  const [diapoEnvoi, setDiapoEnvoi] = useState(false);

  useEffect(() => {
    (async () => {
      const { data, error } = await (await client()).from("parametres_site").select("donnees").eq("id", 1).maybeSingle();
      if (error) notifier(erreurLisible(error), false);
      // Valeurs affichées sur le site quand un réglage n'a jamais été enregistré : on les montre pour les modifier
      const d = (data?.donnees as P) ?? {};
      const defauts: P = { chiffres: REGLAGES_DEFAUT.chiffres, diaporama: DIAPORAMA_DEFAUT };
      for (const [k, v] of Object.entries(REGLAGES_DEFAUT)) if (typeof v === "string") defauts[k] = v;
      for (const r of REGLAGES_DEFAUT.reseaux) defauts[r.nom.toLowerCase()] = r.url;
      const fusion: P = { ...defauts };
      for (const [k, v] of Object.entries(d)) if (v !== null && v !== undefined && !(typeof v === "string" && v === "" && k !== "bandeau" && k !== "mot_presidente" && k !== "telephone")) fusion[k] = v;
      setP(fusion);
    })();
  }, []);

  async function enregistrer(e: FormEvent) {
    e.preventDefault();
    if (!p) return;
    for (const g of GROUPES)
      for (const [k, l, t] of g.champs)
        if (t === "url" && p[k] && !/^https:\/\//.test(String(p[k]))) return notifier(`« ${l} » doit commencer par https://`, false);
    setOccupe(true);
    const { error } = await (await client()).from("parametres_site").upsert({ id: 1, donnees: p });
    setOccupe(false);
    if (error) return notifier(erreurLisible(error), false);
    notifier("Réglages enregistrés : visibles sur le site au prochain chargement de page.");
  }

  if (!p) return <p className="a-aide">Chargement…</p>;
  const chiffres = p.chiffres ?? [];
  const majChiffre = (i: number, k: "valeur" | "libelle", v: string) =>
    setP({ ...p, chiffres: chiffres.map((c, j) => (j === i ? { ...c, [k]: v } : c)) });

  return (
    <form onSubmit={enregistrer}>
      <header className="a-entete">
        <div>
          <h1>Réglages du site</h1>
          <p className="a-aide">Textes généraux, coordonnées et réseaux. Les informations légales (RNA, SIREN) restent fixes.</p>
        </div>
        <button className="a-btn a-btn-plein" disabled={occupe}>{occupe ? "Enregistrement…" : "Enregistrer"}</button>
      </header>
      {GROUPES.map((g) => (
        <fieldset key={g.titre} className="a-carte a-groupe">
          <legend>{g.titre}</legend>
          {g.champs.map(([k, l, t]) => (
            <label key={k} className="a-champ">
              <span className="a-label">{l}</span>
              {t === "long" ? (
                <textarea rows={3} maxLength={600} value={String(p[k] ?? "")} onChange={(e) => setP({ ...p, [k]: e.target.value })} />
              ) : (
                <input type={t === "url" ? "url" : t === "email" ? "email" : "text"} maxLength={300} value={String(p[k] ?? "")} placeholder={t === "url" ? "https://" : undefined} onChange={(e) => setP({ ...p, [k]: e.target.value })} />
              )}
            </label>
          ))}
        </fieldset>
      ))}
      <fieldset className="a-carte a-groupe">
        <legend>Diaporama de l'accueil</legend>
        <p className="a-aide">Les photos et vidéos qui défilent en plein écran sur l'accueil, dans cet ordre (12 au maximum). Photos : de préférence en format paysage. Vidéos : MP4 de 20 Mo maximum, sans le son à l'affichage. Pensez à « Enregistrer ».</p>
        {(p.diaporama ?? []).map((v, i, liste) => {
          const maj = (n: Partial<Diapo>) => setP({ ...p, diaporama: liste.map((x, j) => (j === i ? { ...x, ...n } : x)) });
          const deplacer = (d: number) => {
            const l = [...liste];
            [l[i], l[i + d]] = [l[i + d], l[i]];
            setP({ ...p, diaporama: l });
          };
          return (
            <div className="a-diapo" key={v.src + i}>
              {v.type === "video" ? (
                <video src={v.src} poster={v.poster} muted playsInline preload="metadata" className="a-diapo-vignette" style={{ objectPosition: v.position }} />
              ) : (
                <img src={v.src} alt="" className="a-diapo-vignette" style={{ objectPosition: v.position }} />
              )}
              <div className="a-diapo-champs">
                <span className="a-aide">{i + 1}. {v.type === "video" ? "Vidéo" : "Photo"}</span>
                <input aria-label="Description (pour l'accessibilité)" placeholder="Description courte de l'image" maxLength={200} value={v.alt} onChange={(e) => maj({ alt: e.target.value })} />
                <select aria-label="Cadrage" value={v.position ?? "50% 30%"} onChange={(e) => maj({ position: e.target.value })}>
                  {CADRAGES.map(([val, lib]) => <option key={val} value={val}>{lib}</option>)}
                </select>
              </div>
              <div className="a-diapo-actions">
                <button type="button" className="a-btn a-petit" disabled={i === 0} onClick={() => deplacer(-1)} aria-label="Monter">↑</button>
                <button type="button" className="a-btn a-petit" disabled={i === liste.length - 1} onClick={() => deplacer(1)} aria-label="Descendre">↓</button>
                <button type="button" className="a-btn a-petit a-danger" onClick={() => setP({ ...p, diaporama: liste.filter((_, j) => j !== i) })}>Retirer</button>
              </div>
            </div>
          );
        })}
        <div className="a-ligne">
          {(["photo", "video"] as const).map((t) => (
            <label className="a-btn a-petit" key={t} aria-disabled={diapoEnvoi || (p.diaporama ?? []).length >= 12}>
              {diapoEnvoi ? "Envoi…" : t === "photo" ? "+ Ajouter une photo" : "+ Ajouter une vidéo"}
              <input type="file" hidden accept={t === "photo" ? "image/jpeg,image/png,image/webp" : "video/mp4"} disabled={diapoEnvoi || (p.diaporama ?? []).length >= 12} onChange={async (e) => {
                const f = e.target.files?.[0];
                e.target.value = "";
                if (!f) return;
                setDiapoEnvoi(true);
                try {
                  const src = t === "photo" ? await envoyerImage(f, "diaporama") : await envoyerVideo(f, "diaporama");
                  setP({ ...p, diaporama: [...(p.diaporama ?? []), { type: t, src, alt: "", position: "50% 30%" }] });
                  notifier("Ajouté. Ajoutez une courte description, puis cliquez sur « Enregistrer ».");
                } catch (err) {
                  notifier(erreurLisible(err), false);
                } finally {
                  setDiapoEnvoi(false);
                }
              }} />
            </label>
          ))}
          <button type="button" className="a-btn a-petit" onClick={() => setP({ ...p, diaporama: DIAPORAMA_DEFAUT })}>Revenir au diaporama d'origine</button>
        </div>
      </fieldset>
      <fieldset className="a-carte a-groupe">
        <legend>Règlement intérieur</legend>
        <p className="a-aide">PDF de 10 Mo maximum. Il est consultable et téléchargeable sur la page Adhésion ; les adhérentes cochent une case pour confirmer l'avoir lu et accepté. Pensez à « Enregistrer » après l'envoi.</p>
        {p.reglement_url ? (
          <p className="a-aide">
            Version en ligne : <a href={String(p.reglement_url)} target="_blank" rel="noopener noreferrer">{String(p.reglement_version || "ouvrir le PDF")}</a>
          </p>
        ) : (
          <p className="a-aide">Aucun règlement publié pour l'instant.</p>
        )}
        <div className="a-ligne">
          <label className="a-btn a-petit">
            {pdfEnvoi ? "Envoi…" : p.reglement_url ? "Remplacer le PDF" : "Envoyer le PDF"}
            <input type="file" accept="application/pdf" hidden disabled={pdfEnvoi} onChange={async (e) => {
              const f = e.target.files?.[0];
              e.target.value = "";
              if (!f) return;
              setPdfEnvoi(true);
              try {
                const url = await envoyerPdf(f, "reglement");
                setP({ ...p, reglement_url: url, reglement_version: `Version du ${new Date().toLocaleDateString("fr-FR")}` });
                notifier("PDF envoyé. Cliquez sur « Enregistrer » pour le publier.");
              } catch (err) {
                notifier(erreurLisible(err), false);
              } finally {
                setPdfEnvoi(false);
              }
            }} />
          </label>
          {p.reglement_url ? (
            <button type="button" className="a-btn a-petit a-danger" onClick={() => setP({ ...p, reglement_url: "", reglement_version: "" })}>Retirer</button>
          ) : null}
        </div>
      </fieldset>
      <fieldset className="a-carte a-groupe">
        <legend>Chiffres clés (accueil)</legend>
        <p className="a-aide">Valeur vide pour « Membres » = nombre de membres présentes sur le site, calculé automatiquement. Les chiffres défilent à l'affichage.</p>
        {chiffres.map((c, i) => (
          <div className="a-ligne" key={i}>
            <input aria-label="Valeur" value={c.valeur} maxLength={12} onChange={(e) => majChiffre(i, "valeur", e.target.value)} />
            <input aria-label="Libellé" value={c.libelle} maxLength={60} onChange={(e) => majChiffre(i, "libelle", e.target.value)} />
            <button type="button" className="a-btn a-petit a-danger" onClick={() => setP({ ...p, chiffres: chiffres.filter((_, j) => j !== i) })}>Retirer</button>
          </div>
        ))}
        {chiffres.length < 4 && (
          <button type="button" className="a-btn a-petit" onClick={() => setP({ ...p, chiffres: [...chiffres, { valeur: "", libelle: "" }] })}>+ Ajouter un chiffre</button>
        )}
      </fieldset>
      <div className="a-actions a-bas">
        <button className="a-btn a-btn-plein" disabled={occupe}>Enregistrer</button>
      </div>
    </form>
  );
}
