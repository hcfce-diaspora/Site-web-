import { useEffect, useRef, useState } from "react";
import PageHero from "../components/PageHero";
import { useGalerie } from "../lib/data";
import { SITE } from "../lib/site";
import { VIDEOS } from "../lib/content";

export default function Galerie() {
  const GALERIE = useGalerie();
  const [open, setOpen] = useState<number | null>(null);
  const dlg = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    if (open === null) dlg.current?.close();
    else if (!dlg.current?.open) dlg.current?.showModal();
  }, [open]);
  const youtube = SITE.reseaux.find((r) => r.nom === "YouTube")!;

  return (
    <>
      <PageHero eyebrow="Galerie" title="Nos moments en images">
        Photos et vidéos des rencontres du HCFCED.
      </PageHero>
      <section className="section">
        <div className="gallery">
          {GALERIE.map((g, i) => (
            <button className="shot reveal" key={g.src} onClick={() => setOpen(i)} aria-label={`Agrandir : ${g.legende}`}>
              <img src={g.mini} srcSet={`${g.mini} 800w, ${g.src} 1600w`} sizes="(max-width: 900px) 100vw, 50vw" alt={g.legende} loading="lazy" width="800" height="450" />
              <span>{g.legende}</span>
            </button>
          ))}
        </div>
        <p className="muted center-text">Les photos des prochains événements seront ajoutées ici.</p>
      </section>
      <section className="section">
        <h2 className="reveal">En vidéo</h2>
        <div className="videos">
          {VIDEOS.map((v) => (
            <figure className="video-carte reveal" key={v.src}>
              <video controls playsInline preload="none" poster={v.poster} width="464" height="832">
                <source src={v.src} type="video/mp4" />
              </video>
              <figcaption>{v.legende}</figcaption>
            </figure>
          ))}
        </div>
      </section>
      <section className="section">
        <div className="panel video reveal">
          <div>
            <p className="eyebrow">Vidéos</p>
            <h2>Retrouvez nos vidéos sur YouTube</h2>
            </div>
          <a className="btn btn-gold" href={youtube.url} target="_blank" rel="noopener noreferrer">Voir la chaîne YouTube</a>
        </div>
      </section>
      <dialog ref={dlg} className="lightbox" onClose={() => setOpen(null)} onClick={(e) => e.target === dlg.current && setOpen(null)}>
        {open !== null && (
          <figure>
            <img src={GALERIE[open].src} alt={GALERIE[open].legende} />
            <figcaption>{GALERIE[open].legende}</figcaption>
          </figure>
        )}
        <button className="round close" onClick={() => setOpen(null)} aria-label="Fermer">✕</button>
      </dialog>
    </>
  );
}
