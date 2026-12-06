import { useRef, useState, type FormEvent, type ReactNode } from "react";
import { SITE } from "../lib/site";
import { getSupabase, supabaseActif } from "../lib/supabase";

export type Field = { name: string; label: string; type?: "text" | "email" | "tel" | "url" | "textarea" | "select"; required?: boolean; options?: string[]; autoComplete?: string };

/**
 * Formulaire du site : enregistre la demande dans la base Supabase (table indiquée).
 * Protections : case de consentement obligatoire (RGPD), champ piège invisible contre les robots,
 * délai minimal de saisie. Si la base n'est pas joignable, propose l'envoi par e-mail.
 */
export default function MailForm({ fields, subject, submitLabel, notice, table, reglement }: { fields: Field[]; subject: (v: Record<string, string>) => string; submitLabel: string; notice?: ReactNode; table: "demandes_adhesion" | "messages_contact"; reglement?: { url: string; version: string } }) {
  const [etat, setEtat] = useState<"idle" | "envoi" | "ok" | "erreur">("idle");
  const [mailto, setMailto] = useState("");
  const debut = useRef(Date.now());

  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const data = Object.fromEntries(new FormData(form)) as Record<string, string>;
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
      const ligne: Record<string, string | boolean | null> = { consentement: data.consentement === "on" };
      fields.forEach((f) => (ligne[f.name] = data[f.name]?.trim() || null));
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

  return (
    <form className="form" onSubmit={onSubmit} noValidate={false}>
      {fields.map((f) => (
        <label key={f.name} className={f.type === "textarea" ? "full" : undefined}>
          <span>
            {f.label}
            {f.required && <em aria-hidden="true"> *</em>}
          </span>
          {f.type === "textarea" ? (
            <textarea name={f.name} required={f.required} rows={5} maxLength={3000} />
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
        </label>
      ))}
      {/* Champ piège : invisible pour les personnes, rempli par les robots */}
      <label className="hp" aria-hidden="true">
        Site internet
        <input name="site_internet" tabIndex={-1} autoComplete="off" />
      </label>
      {reglement && (
        <label className="consent full">
          <input type="checkbox" name="reglement" required />
          <span>
            J'ai lu et j'accepte le{" "}
            <a href={reglement.url} target="_blank" rel="noopener noreferrer">règlement intérieur</a> du HCFCED. *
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
    </form>
  );
}
