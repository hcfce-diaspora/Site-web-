import { useRef, useState, type FormEvent, type ReactNode } from "react";
import { SITE } from "../lib/site";
import { getSupabase, supabaseActif } from "../lib/supabase";

export type Field = {
  name: string;
  label: string;
  type?: "text" | "email" | "tel" | "url" | "textarea" | "select" | "date" | "radio" | "checkboxes" | "file";
  required?: boolean;
  options?: string[];
  autoComplete?: string;
  /** Aide affichée sous le libellé */
  aide?: string;
  /** Réponse rangée dans la colonne « reponses » (questionnaire d'adhésion) plutôt que dans une colonne dédiée */
  extra?: boolean;
  /** Titre de partie affiché avant ce champ */
  partie?: string;
  /** Contenu affiché avant le champ (ex. coordonnées bancaires) */
  avant?: ReactNode;
};

/**
 * Formulaire du site : enregistre la demande dans la base Supabase (table indiquée).
 * Protections : case de consentement obligatoire (RGPD), champ piège invisible contre les robots,
 * délai minimal de saisie. Si la base n'est pas joignable, propose l'envoi par e-mail.
 */
export default function MailForm({ fields, subject, submitLabel, notice, table, reglement, etapes }: { fields: Field[]; subject: (v: Record<string, string>) => string; submitLabel: string; notice?: ReactNode; table: "demandes_adhesion" | "messages_contact"; reglement?: { url: string; version: string }; /** Sur téléphone : une partie à la fois */ etapes?: boolean }) {
  const [etape, setEtape] = useState(0);
  const formRef = useRef<HTMLFormElement>(null);
  const [etat, setEtat] = useState<"idle" | "envoi" | "ok" | "erreur">("idle");
  const [mailto, setMailto] = useState("");
  const debut = useRef(Date.now());

  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const fd = new FormData(form);
    const data = Object.fromEntries(fd) as Record<string, string>;
    // Cases à cocher multiples : toutes les valeurs, séparées par des virgules
    fields.filter((f) => f.type === "checkboxes").forEach((f) => (data[f.name] = fd.getAll(f.name).join(", ")));
    // Fichiers joints (capture du virement) : vérifiés ici, envoyés dans le coffre privé au moment de l'envoi
    const fichiers = fields.filter((f) => f.type === "file").map((f) => ({ f, fichier: fd.get(f.name) as File | null }));
    for (const { f, fichier } of fichiers) {
      if (fichier && fichier.size > 0) {
        if (!/^(image\/(jpeg|png|webp)|application\/pdf)$/.test(fichier.type)) { alert(`${f.label} : formats acceptés JPG, PNG, WEBP ou PDF.`); return; }
        if (fichier.size > 5 * 1024 * 1024) { alert(`${f.label} : 5 Mo maximum.`); return; }
      }
    }
    // Robot détecté (champ piège rempli ou envoi en moins de 3 secondes) : on fait comme si tout allait bien.
    if (data.site_internet || Date.now() - debut.current < 3000) {
      setEtat("ok");
      return;
    }
    const body = fields.map((f) => `${f.label} : ${data[f.name] || "—"}`).join("\n");
    setMailto(`mailto:${SITE.email}?subject=${encodeURIComponent(subject(data))}&body=${encodeURIComponent(body)}`);
    if (!supabaseActif) {
      // Base non reliée (clés absentes au moment de la construction du site) : on ne force pas l'ouverture de la messagerie.
      console.warn("[HCFCED] Formulaire non relié : NEXT_PUBLIC_SUPABASE_URL ou NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY manquante lors du déploiement.");
      setEtat("erreur");
      return;
    }
    setEtat("envoi");
    try {
      const ligne: Record<string, unknown> = { consentement: data.consentement === "on" };
      const reponses: Record<string, string> = {};
      const sb0 = await getSupabase();
      for (const { f, fichier } of fichiers) {
        if (!fichier || fichier.size === 0) continue;
        const ext = fichier.type === "application/pdf" ? "pdf" : fichier.type.split("/")[1].replace("jpeg", "jpg");
        const chemin = `demandes/${new Date().toISOString().slice(0, 10)}-${crypto.randomUUID()}.${ext}`;
        const { error: e2 } = await sb0.storage.from("justificatifs").upload(chemin, fichier, { contentType: fichier.type, upsert: false });
        if (e2) throw e2;
        ligne[f.name] = chemin;
      }
      fields.forEach((f) => {
        if (f.type === "file") return;
        const v = data[f.name]?.trim() || "";
        if (f.extra) {
          if (v) reponses[f.label.replace(/\s*:?\s*$/, "")] = v.slice(0, 2000);
        } else ligne[f.name] = v || null;
      });
      if (Object.keys(reponses).length) ligne.reponses = reponses;
      if (reglement) {
        ligne.reglement_accepte = data.reglement === "on";
        ligne.reglement_version = reglement.version || null;
      }
      const sb = await getSupabase();
      const { error } = await sb.from(table).insert(ligne);
      if (error) throw error;
      form.reset();
      setEtat("ok");
    } catch {
      setEtat("erreur");
    }
  };

  if (etat === "ok") {
    return (
      <div className="form-done" role="status">
        <span className="form-done-icon" aria-hidden="true">✓</span>
        <h3>Merci, votre {table === "demandes_adhesion" ? "demande a bien été envoyée" : "message a bien été envoyé"} !</h3>
        <p className="muted">Le bureau vous répondra par e-mail dans les meilleurs délais.</p>
      </div>
    );
  }

  const rendre = (f: Field) => {
        const titre = (
          <span>
            {f.label}
            {f.required && <em aria-hidden="true"> *</em>}
            {f.aide && <small className="form-aide">{f.aide}</small>}
          </span>
        );
        const partie = null;
        // Choix unique ou multiple : un groupe de cases, sur toute la largeur
        if (f.type === "file") {
          return [
            partie,
            f.avant ? <div className="full" key={`a-${f.name}`}>{f.avant}</div> : null,
            <label key={f.name} className="full fichier">
              {titre}
              <input name={f.name} type="file" accept="image/jpeg,image/png,image/webp,application/pdf" required={f.required} />
            </label>,
          ];
        }
        if (f.type === "radio" || f.type === "checkboxes") {
          return [
            partie,
            <fieldset key={f.name} className="form-choix full">
              <legend>{titre}</legend>
              <div>
                {f.options!.map((o, k) => (
                  <label key={o}>
                    <input type={f.type === "radio" ? "radio" : "checkbox"} name={f.name} value={o} required={f.type === "radio" && f.required && k === 0} />
                    <span>{o}</span>
                  </label>
                ))}
              </div>
            </fieldset>,
          ];
        }
        return [
          partie,
          <label key={f.name} className={f.type === "textarea" ? "full" : undefined}>
            {titre}
            {f.type === "textarea" ? (
              <textarea name={f.name} required={f.required} rows={4} maxLength={2000} />
            ) : f.type === "select" ? (
              <select name={f.name} required={f.required} defaultValue="">
                <option value="" disabled>Choisir…</option>
                {f.options!.map((o) => (
                  <option key={o}>{o}</option>
                ))}
              </select>
            ) : (
              <input name={f.name} type={f.type ?? "text"} required={f.required} autoComplete={f.autoComplete} maxLength={f.type === "url" ? 300 : 200} />
            )}
          </label>,
        ];
      };

  // Parties du formulaire (un titre « partie » ouvre une nouvelle étape)
  const groupes: { titre?: string; champs: Field[] }[] = [];
  fields.forEach((f) => {
    if (f.partie || !groupes.length) groupes.push({ titre: f.partie, champs: [] });
    groupes[groupes.length - 1].champs.push(f);
  });
  const derniere = groupes.length - 1;
  const aller = (n: number) => {
    if (n > etape) {
      // vérifie les champs de l'étape en cours avant d'avancer
      const bloc = formRef.current?.querySelector(`[data-etape="${etape}"]`);
      const champs = Array.from(bloc?.querySelectorAll<HTMLInputElement>("input, select, textarea") ?? []);
      for (const c of champs) if (!c.reportValidity()) return;
    }
    setEtape(n);
    formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <form ref={formRef} className={`form${etapes ? " form-etapes" : ""}`} data-derniere={etape === derniere} onSubmit={onSubmit} noValidate={false}>
      {etapes && groupes.length > 1 && (
        <div className="etapes-barre full" aria-hidden="true">
          <span>Étape {etape + 1} sur {groupes.length}{groupes[etape].titre ? ` · ${groupes[etape].titre}` : ""}</span>
          <i><b style={{ width: `${((etape + 1) / groupes.length) * 100}%` }} /></i>
        </div>
      )}
      {groupes.map((g, k) => (
        <div key={k} className={`etape${k === etape ? " active" : ""}`} data-etape={k}>
          {g.titre && <h3 className="form-partie full">{g.titre}</h3>}
          {g.champs.map(rendre)}
        </div>
      ))}
      {/* Champ piège : invisible pour les personnes, rempli par les robots */}
      <label className="hp" aria-hidden="true">
        Site internet
        <input name="site_internet" tabIndex={-1} autoComplete="off" />
      </label>
      {etapes && groupes.length > 1 && (
        <div className="etapes-nav full">
          {etape > 0 && <button type="button" className="btn btn-ghost" onClick={() => aller(etape - 1)}>← Précédent</button>}
          {etape < derniere && <button type="button" className="btn btn-plein" onClick={() => aller(etape + 1)}>Suivant →</button>}
        </div>
      )}
      <div className="fin full">
      {reglement && (
        <label className="consent full">
          <input type="checkbox" name="reglement" required />
          <span>
            J'ai lu et j'accepte le{" "}
            <a href={reglement.url} target="_blank" rel="noopener noreferrer">règlement intérieur (charte de comportement)</a> du HCFCED et je m'engage à en respecter les principes. *
          </span>
        </label>
      )}
      <label className="consent full">
        <input type="checkbox" name="consentement" required />
        <span>J'accepte que le HCFCED utilise ces informations pour traiter ma demande. *</span>
      </label>
      {notice && <p className="form-notice full">{notice}</p>}
      <div className="full">
        <button className="btn btn-gold" type="submit" disabled={etat === "envoi"}>
          {etat === "envoi" ? "Envoi en cours…" : submitLabel}
        </button>
        {etat === "erreur" && (
          <p className="form-error" role="alert">
            L'envoi n'a pas abouti. Réessayez dans un instant ou <a href={mailto}>envoyez-nous un e-mail</a>.
          </p>
        )}
      </div>
      </div>
    </form>
  );
}
