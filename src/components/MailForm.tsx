import { useState, type FormEvent, type ReactNode } from "react";
import { SITE } from "../lib/site";

export type Field = { name: string; label: string; type?: "text" | "email" | "tel" | "url" | "textarea" | "select"; required?: boolean; options?: string[]; autoComplete?: string };

/**
 * Formulaire qui prépare un e-mail dans la messagerie de la personne (aucune donnée n'est stockée par le site).
 * Il sera relié à la base Supabase à l'étape suivante.
 */
export default function MailForm({ fields, subject, submitLabel, notice }: { fields: Field[]; subject: (v: Record<string, string>) => string; submitLabel: string; notice?: ReactNode }) {
  const [sent, setSent] = useState(false);
  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
    const body = fields.map((f) => `${f.label} : ${data[f.name] || "—"}`).join("\n");
    window.location.href = `mailto:${SITE.email}?subject=${encodeURIComponent(subject(data))}&body=${encodeURIComponent(body)}`;
    setSent(true);
  };
  return (
    <form className="form" onSubmit={onSubmit}>
      {fields.map((f) => (
        <label key={f.name} className={f.type === "textarea" ? "full" : undefined}>
          <span>
            {f.label}
            {f.required && <em aria-hidden="true"> *</em>}
          </span>
          {f.type === "textarea" ? (
            <textarea name={f.name} required={f.required} rows={5} />
          ) : f.type === "select" ? (
            <select name={f.name} required={f.required} defaultValue="">
              <option value="" disabled>Choisir…</option>
              {f.options!.map((o) => (
                <option key={o}>{o}</option>
              ))}
            </select>
          ) : (
            <input name={f.name} type={f.type ?? "text"} required={f.required} autoComplete={f.autoComplete} />
          )}
        </label>
      ))}
      {notice && <p className="form-notice full">{notice}</p>}
      <div className="full">
        <button className="btn btn-gold" type="submit">{submitLabel}</button>
        {sent && (
          <p className="form-ok" role="status">
            Votre messagerie s'est ouverte avec le message prêt à envoyer. Si rien ne s'est ouvert, écrivez à{" "}
            <a href={`mailto:${SITE.email}`}>{SITE.email}</a>.
          </p>
        )}
      </div>
    </form>
  );
}
