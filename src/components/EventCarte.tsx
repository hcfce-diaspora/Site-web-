import { Link } from "react-router-dom";
import type { Evenement } from "../lib/content";

export const fmtDate = (d: string, opts: Intl.DateTimeFormatOptions) => new Date(`${d}T12:00:00`).toLocaleDateString("fr-FR", opts);

export function statutEvent(debut: string, fin: string) {
  const today = new Date().toISOString().slice(0, 10);
  if (today < debut) return { label: "À venir", cls: "soon" };
  if (today > fin) return { label: "Passé", cls: "past" };
  return { label: "En ce moment", cls: "now" };
}

export const periode = (e: Evenement) =>
  e.debut === e.fin
    ? fmtDate(e.debut, { weekday: "long", day: "numeric", month: "long", year: "numeric" })
    : `Du ${fmtDate(e.debut, { day: "numeric", month: "long" })} au ${fmtDate(e.fin, { day: "numeric", month: "long", year: "numeric" })}`;

/** Carte d'événement cliquable : photo (ou date en grand), statut, titre, résumé, lieu. */
export default function EventCarte({ e }: { e: Evenement }) {
  const s = statutEvent(e.debut, e.fin);
  const visuel = e.image ?? e.photos[0];
  return (
    <Link to={`/evenements/${e.slug}`} className={`ev-carte ${s.cls}`}>
      <div className="ev-visuel">
        {visuel ? (
          <img src={visuel} alt="" loading="lazy" />
        ) : (
          <span className="ev-sans-photo" aria-hidden="true">
            <strong>{fmtDate(e.debut, { day: "numeric" })}</strong>
            {fmtDate(e.debut, { month: "long", year: "numeric" })}
          </span>
        )}
        <span className={`badge ${s.cls}`}>{s.label}</span>
      </div>
      <div className="ev-corps">
        <time dateTime={e.debut}>{periode(e)}{e.horaires && ` · ${e.horaires}`}</time>
        <h3>{e.titre}</h3>
        <p>{e.texte}</p>
        {e.lieu && <p className="ev-lieu">📍 {e.lieu}</p>}
        <span className="ev-plus">Voir l'événement →</span>
      </div>
    </Link>
  );
}
