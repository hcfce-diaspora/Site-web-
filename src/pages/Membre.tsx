import { useEffect, useRef, useState } from "react";
import { Link, Navigate, useParams } from "react-router-dom";
import { FicheCarte } from "../components/Annuaire";
import { SocialIcon } from "../components/SocialIcon";
import { ANNUAIRE as ANNUAIRE_SITE } from "../lib/content";
import { useAnnuaire, useDepartements } from "../lib/data";

/** Numéro pour WhatsApp (format international sans « + ») : 06… → 336…, 0044… → 44… */
const whatsapp = (t: string) => {
  let d = t.replace(/[^\d+]/g, "");
  if (d.startsWith("+")) d = d.slice(1);
  else if (d.startsWith("00")) d = d.slice(2);
  else if (d.startsWith("0")) d = `33${d.slice(1)}`;
  return d;
};
const tel = (t: string) => t.replace(/[^\d+]/g, "");

/** Page d'une membre : présentation, activités, produits et services, photos, contact, départements. */
export default function Membre() {
  const { slug } = useParams();
  const ANNUAIRE = useAnnuaire();
  const DEPTS = useDepartements();
  const m = ANNUAIRE.find((x) => x.slug === slug) ?? ANNUAIRE_SITE.find((x) => x.slug === slug);
  const [photo, setPhoto] = useState<number | null>(null);
  const dlg = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    if (photo === null) dlg.current?.close();
    else if (!dlg.current?.open) dlg.current?.showModal();
  }, [photo]);
  if (!m) return <Navigate to="/membres" replace />;

  const presidente = /^présidente$/i.test(m.fonction ?? "");
  const lieu = [m.ville, m.pays].filter(Boolean).join(", ");
  const depts = DEPTS.flatMap((d) => d.equipe.filter((e) => e.slug === m.slug).map((e) => ({ ...d, role: e.role })));
  const galerie = m.galerie ?? [];
  const voisines = ANNUAIRE.filter((x) => x.slug !== m.slug && x.categorie && x.categorie === m.categorie).slice(0, 4);
  const autres = voisines.length >= 2 ? voisines : ANNUAIRE.filter((x) => x.slug !== m.slug).slice(0, 4);

  return (
    <>
      <header className="page-hero membre-hero">
        <div className="membre-portrait">
          <img src={m.photo} alt={`Portrait de ${m.nom}`} width="480" height="600" />
          {m.fonction && <span className={presidente ? "membre-role presidente" : "membre-role"}>{presidente ? "Présidente du HCFCED" : "Bureau du HCFCED"}</span>}
        </div>
        <div className="membre-tete">
          <nav className="fil" aria-label="Fil d'Ariane">
            <Link to="/membres">Annuaire</Link> › <span>{m.nom}</span>
          </nav>
          {m.secteur && <p className="eyebrow">{m.secteur}</p>}
          <h1>{m.nom}</h1>
          {m.titre && <p className="membre-titre">{m.titre}</p>}
          {m.fonction && !presidente && <p className="membre-fonction">{m.fonction} du HCFCED</p>}
          <ul className="membre-tags">
            {lieu && <li>📍 {lieu}</li>}
            {m.origine && <li>🌍 {m.origine}</li>}
            {m.statut && <li>🗂 {m.statut}</li>}
          </ul>
          <div className="actions membre-contacts">
            {m.telephone && <a className="btn btn-gold" href={`tel:${tel(m.telephone)}`}>📞 Appeler</a>}
            {m.whatsapp && (
              <a className="btn btn-ghost" href={`https://wa.me/${whatsapp(m.whatsapp)}`} target="_blank" rel="noopener noreferrer">WhatsApp</a>
            )}
            {m.email && <a className="btn btn-ghost" href={`mailto:${m.email}`}>E-mail</a>}
            {m.site && <a className="btn btn-ghost" href={m.site} target="_blank" rel="noopener noreferrer">Site web ↗</a>}
          </div>
        </div>
      </header>

      <div className="section membre-corps">
        <div className="membre-principal">
          {m.bio?.length ? (
            <section className="reveal">
              <h2>Présentation</h2>
              {m.bio.map((p, i) => <p key={i} className={i === 0 ? "lead" : ""}>{p}</p>)}
            </section>
          ) : m.activite ? (
            <section className="reveal">
              <h2>Présentation</h2>
              <p className="lead">{m.activite}</p>
            </section>
          ) : null}

          {(m.activites?.length ?? 0) > 0 && (
            <section>
              <h2 className="reveal">{m.activites!.length > 1 ? `Ses ${m.activites!.length} activités` : "Son activité"}</h2>
              <div className="membre-activites">
                {m.activites!.map((a, i) => (
                  <article className="membre-activite reveal" key={a.nom}>
                    <header>
                      {m.activites!.length > 1 && <span className="ma-num">{String(i + 1).padStart(2, "0")}</span>}
                      <div>
                        <h3>{a.nom}</h3>
                        {a.statut && <p className="ma-statut">{a.statut}</p>}
                      </div>
                    </header>
                    <p>{a.description}</p>
                    {a.services.length > 0 && (
                      <ul className="ma-services" aria-label="Produits et services">
                        {a.services.map((s) => <li key={s}>{s}</li>)}
                      </ul>
                    )}
                    {a.zone && <p className="ma-zone"><strong>Zone :</strong> {a.zone}</p>}
                    {a.contact && <p className="ma-contact">{a.contact}</p>}
                  </article>
                ))}
              </div>
            </section>
          )}

          {galerie.length > 0 && (
            <section>
              <h2 className="reveal">En images</h2>
              <ul className="ev-photos">
                {galerie.map((p, i) => (
                  <li key={p} className="reveal">
                    <button type="button" onClick={() => setPhoto(i)} aria-label={`Agrandir la photo ${i + 1}`}>
                      <img src={p} alt={`${m.entreprise || m.nom}, photo ${i + 1}`} loading="lazy" />
                    </button>
                  </li>
                ))}
              </ul>
              <dialog ref={dlg} className="lightbox" onClose={() => setPhoto(null)} onClick={(x) => x.target === dlg.current && setPhoto(null)}>
                {photo !== null && <img src={galerie[photo]} alt="" />}
                <button className="round close" onClick={() => setPhoto(null)} aria-label="Fermer">✕</button>
                {galerie.length > 1 && photo !== null && (
                  <>
                    <button className="round prev" onClick={() => setPhoto((photo - 1 + galerie.length) % galerie.length)} aria-label="Photo précédente">‹</button>
                    <button className="round next" onClick={() => setPhoto((photo + 1) % galerie.length)} aria-label="Photo suivante">›</button>
                  </>
                )}
              </dialog>
            </section>
          )}
        </div>

        <aside className="membre-cote">
          <div className="panel reveal">
            <h2>Contact</h2>
            <dl className="membre-dl">
              {m.telephone && <div><dt>Téléphone</dt><dd><a href={`tel:${tel(m.telephone)}`}>{m.telephone}</a></dd></div>}
              {m.whatsapp && <div><dt>WhatsApp</dt><dd><a href={`https://wa.me/${whatsapp(m.whatsapp)}`} target="_blank" rel="noopener noreferrer">{m.whatsapp}</a></dd></div>}
              {m.email && <div><dt>E-mail</dt><dd><a href={`mailto:${m.email}`}>{m.email}</a></dd></div>}
              {m.site && <div><dt>Site web</dt><dd><a href={m.site} target="_blank" rel="noopener noreferrer">{m.site.replace(/^https?:\/\/(www\.)?/, "")}</a></dd></div>}
            </dl>
            {(m.reseaux?.length ?? 0) > 0 && (
              <>
                <h3>Réseaux sociaux</h3>
                <ul className="membre-reseaux">
                  {m.reseaux!.map((r) => (
                    <li key={`${r.nom}-${r.libelle}`}>
                      <SocialIcon name={r.nom} />
                      {r.url ? <a href={r.url} target="_blank" rel="noopener noreferrer">{r.libelle}</a> : <span>{r.nom} : {r.libelle}</span>}
                    </li>
                  ))}
                </ul>
              </>
            )}
          </div>
          {m.services.length > 0 && !(m.activites?.length) && (
            <div className="panel reveal">
              <h2>Produits et services</h2>
              <ul className="ma-services">{m.services.map((s) => <li key={s}>{s}</li>)}</ul>
            </div>
          )}
          {depts.length > 0 && (
            <div className="panel reveal">
              <h2>Au HCFCED</h2>
              <ul className="membre-depts">
                {depts.map((d) => (
                  <li key={d.slug}>
                    <Link to={`/departements/${d.slug}`}>{d.titre}</Link>
                    {d.role !== "membre" && <em> · {d.role === "responsable" ? "Responsable" : "Adjointe"}</em>}
                  </li>
                ))}
              </ul>
            </div>
          )}
          <p className="muted membre-note">Informations publiées dans la Vitrine collective du réseau. Une erreur ? <Link to="/contact">Écrivez-nous</Link>.</p>
        </aside>
      </div>

      {autres.length > 0 && (
        <section className="section">
          <div className="section-head">
            <h2 className="reveal">D'autres entrepreneures</h2>
            <Link to="/membres" className="btn btn-ghost reveal">Tout l'annuaire</Link>
          </div>
          <ul className="annuaire-grille">
            {autres.map((x) => (
              <li className="reveal" key={x.slug}><FicheCarte m={x} /></li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}
