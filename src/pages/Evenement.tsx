import { useEffect, useRef, useState } from "react";
import { Link, Navigate, useParams } from "react-router-dom";
import EventCarte, { fmtDate, periode, statutEvent } from "../components/EventCarte";
import { useEvenements } from "../lib/data";
import { EVENEMENTS as EVENEMENTS_SITE } from "../lib/content";
import { SITE } from "../lib/site";

/** Fichier .ics : ajoute l'événement à l'agenda du téléphone ou de l'ordinateur. */
function telechargerIcs(e: { slug: string; titre: string; debut: string; fin: string; lieu: string; adresse?: string; texte: string }) {
  const j = (d: string) => d.replace(/-/g, "");
  const lendemain = (d: string) => {
    const x = new Date(`${d}T12:00:00`);
    x.setDate(x.getDate() + 1);
    return x.toISOString().slice(0, 10);
  };
  const esc = (t: string) => t.replace(/[\;,]/g, (c) => `\\${c}`).replace(/\n/g, "\\n");
  const ics = [
    "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//HCFCED//Agenda//FR", "BEGIN:VEVENT",
    `UID:${e.slug}@hcfce-diaspora.fr`, `DTSTAMP:${new Date().toISOString().replace(/[-:]/g, "").slice(0, 15)}Z`,
    `DTSTART;VALUE=DATE:${j(e.debut)}`, `DTEND;VALUE=DATE:${j(lendemain(e.fin))}`,
    `SUMMARY:${esc(e.titre)}`, `DESCRIPTION:${esc(e.texte)}`, `LOCATION:${esc(e.adresse || e.lieu)}`,
    `URL:${SITE.url}/evenements/${e.slug}`, "END:VEVENT", "END:VCALENDAR",
  ].join("\r\n");
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([ics], { type: "text/calendar;charset=utf-8" }));
  a.download = `${e.slug}.ics`;
  a.click();
  URL.revokeObjectURL(a.href);
}

/** Page d'un événement : visuel, infos pratiques, description, inscription, photos, autres événements. */
export default function Evenement() {
  const { slug } = useParams();
  const EVENEMENTS = useEvenements();
  // Secours : un événement prévu dans le site reste affiché même si la base ne le connaît pas encore
  const e = EVENEMENTS.find((x) => x.slug === slug) ?? EVENEMENTS_SITE.find((x) => x.slug === slug);
  const [photo, setPhoto] = useState<number | null>(null);
  const dlg = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    if (photo === null) dlg.current?.close();
    else if (!dlg.current?.open) dlg.current?.showModal();
  }, [photo]);
  if (!e) return <Navigate to="/evenements" replace />;

  const s = statutEvent(e.debut, e.fin);
  const visuel = e.image ?? e.photos[0];
  const autres = EVENEMENTS.filter((x) => x.slug !== e.slug && x.fin >= new Date().toISOString().slice(0, 10)).slice(0, 3);

  return (
    <>
      <header className="page-hero ev-hero">
        <div>
          <nav className="fil" aria-label="Fil d'Ariane">
            <Link to="/evenements">Événements</Link> › <span>{e.titre}</span>
          </nav>
          <span className={`badge ${s.cls}`}>{s.label}</span>
          <h1>{e.titre}</h1>
          <p className="lead">{e.texte}</p>
        </div>
        {visuel ? (
          <img className="ev-hero-img" src={visuel} alt={`Visuel : ${e.titre}`} />
        ) : (
          <div className="ev-hero-img ev-sans-photo" aria-hidden="true">
            <strong>{fmtDate(e.debut, { day: "numeric" })}</strong>
            {fmtDate(e.debut, { month: "long", year: "numeric" })}
          </div>
        )}
      </header>

      <section className="section ev-detail">
        <aside className="panel ev-infos reveal" aria-label="Informations pratiques">
          <dl>
            <div><dt>Date</dt><dd>{periode(e)}</dd></div>
            {e.horaires && <div><dt>Horaires</dt><dd>{e.horaires}</dd></div>}
            {(e.lieu || e.adresse) && (
              <div>
                <dt>Lieu</dt>
                <dd>
                  {e.lieu}
                  {e.adresse && (
                    <>
                      {e.lieu && <br />}
                      {e.adresse}
                      <br />
                      <a href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(e.adresse)}`} target="_blank" rel="noopener noreferrer">Itinéraire ↗</a>
                    </>
                  )}
                </dd>
              </div>
            )}
            {e.tarif && <div><dt>Tarif</dt><dd>{e.tarif}</dd></div>}
          </dl>
          <div className="actions">
            {s.cls !== "past" && e.inscription && (
              <a href={e.inscription} target="_blank" rel="noopener noreferrer" className="btn btn-gold">S'inscrire</a>
            )}
            {s.cls !== "past" && (
              <button type="button" className="btn btn-ghost" onClick={() => telechargerIcs(e)}>Ajouter à mon agenda</button>
            )}
            {s.cls !== "past" && !e.inscription && <Link to="/contact" className="btn btn-ghost">Se renseigner</Link>}
          </div>
        </aside>
        <div className="ev-texte reveal">
          <h2>{s.cls === "past" ? "L'événement" : "Au programme"}</h2>
          {(e.contenu || e.texte).split(/\n{2,}/).map((p, i) => <p key={i}>{p}</p>)}
        </div>
      </section>

      {e.photos.length > 0 && (
        <section className="section">
          <h2 className="reveal">En photos</h2>
          <ul className="ev-photos">
            {e.photos.map((p, i) => (
              <li key={p} className="reveal">
                <button type="button" onClick={() => setPhoto(i)} aria-label={`Agrandir la photo ${i + 1}`}>
                  <img src={p} alt={`${e.titre}, photo ${i + 1}`} loading="lazy" />
                </button>
              </li>
            ))}
          </ul>
          <dialog ref={dlg} className="lightbox" onClose={() => setPhoto(null)} onClick={(x) => x.target === dlg.current && setPhoto(null)}>
            {photo !== null && <img src={e.photos[photo]} alt={`${e.titre}, photo ${photo + 1}`} />}
            <button className="round close" onClick={() => setPhoto(null)} aria-label="Fermer">✕</button>
            {e.photos.length > 1 && photo !== null && (
              <>
                <button className="round prev" onClick={() => setPhoto((photo - 1 + e.photos.length) % e.photos.length)} aria-label="Photo précédente">‹</button>
                <button className="round next" onClick={() => setPhoto((photo + 1) % e.photos.length)} aria-label="Photo suivante">›</button>
              </>
            )}
          </dialog>
        </section>
      )}

      {autres.length > 0 && (
        <section className="section">
          <h2 className="reveal">Les autres rendez-vous</h2>
          <div className="ev-grille">
            {autres.map((x) => (
              <div className="reveal" key={x.slug}><EventCarte e={x} /></div>
            ))}
          </div>
        </section>
      )}
    </>
  );
}
