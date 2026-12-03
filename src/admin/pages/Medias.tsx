import { useEffect, useState } from "react";
import { client, envoyerImage, erreurLisible } from "../lib";

type F = { nom: string; url: string; taille: number; date: string };
const DOSSIERS = ["bureau", "annuaire", "evenements", "actualites", "galerie", "partenaires", "activites", "divers"];

/** Médiathèque : toutes les images envoyées, par dossier ; copier l'adresse, supprimer. */
export default function Medias({ notifier }: { notifier: (m: string, ok?: boolean) => void }) {
  const [dossier, setDossier] = useState("divers");
  const [fichiers, setFichiers] = useState<F[]>([]);
  const [envoi, setEnvoi] = useState(false);

  async function charger() {
    const sb = await client();
    const { data, error } = await sb.storage.from("medias").list(dossier, { limit: 200, sortBy: { column: "created_at", order: "desc" } });
    if (error) return notifier(erreurLisible(error), false);
    setFichiers(
      (data ?? [])
        .filter((f) => f.name !== ".emptyFolderPlaceholder")
        .map((f) => ({
          nom: f.name,
          url: sb.storage.from("medias").getPublicUrl(`${dossier}/${f.name}`).data.publicUrl,
          taille: (f.metadata as { size?: number } | null)?.size ?? 0,
          date: f.created_at ?? "",
        })),
    );
  }
  useEffect(() => {
    void charger();
  }, [dossier]);

  async function envoyer(files: FileList | null) {
    if (!files?.length) return;
    setEnvoi(true);
    for (const f of Array.from(files)) {
      try {
        await envoyerImage(f, dossier);
      } catch (e) {
        notifier(`${f.name} : ${erreurLisible(e)}`, false);
      }
    }
    setEnvoi(false);
    notifier("Images envoyées (converties en WebP, 1600 px max).");
    void charger();
  }

  async function supprimer(f: F) {
    if (!window.confirm(`Supprimer ${f.nom} ? Si elle est utilisée sur le site, elle n'y apparaîtra plus.`)) return;
    const { error } = await (await client()).storage.from("medias").remove([`${dossier}/${f.nom}`]);
    if (error) return notifier(erreurLisible(error), false);
    notifier("Image supprimée.");
    void charger();
  }

  return (
    <section>
      <header className="a-entete">
        <div>
          <h1>Médiathèque</h1>
          <p className="a-aide">Les images sont réduites et converties automatiquement pour un site rapide (5 Mo max après conversion).</p>
        </div>
        <label className="a-btn a-btn-plein">
          {envoi ? "Envoi…" : "+ Envoyer des images"}
          <input type="file" accept="image/jpeg,image/png,image/webp" multiple hidden onChange={(e) => envoyer(e.target.files)} />
        </label>
      </header>
      <div className="a-onglets a-barre" role="tablist">
        {DOSSIERS.map((d) => (
          <button key={d} role="tab" aria-selected={dossier === d} className={dossier === d ? "on" : ""} onClick={() => setDossier(d)}>
            {d}
          </button>
        ))}
      </div>
      {fichiers.length === 0 ? (
        <p className="a-vide">Aucune image dans ce dossier.</p>
      ) : (
        <ul className="a-medias">
          {fichiers.map((f) => (
            <li key={f.nom}>
              <img src={f.url} alt="" loading="lazy" />
              <small>{Math.round(f.taille / 1024)} Ko</small>
              <div className="a-actions">
                <button className="a-btn a-petit" onClick={() => navigator.clipboard.writeText(f.url).then(() => notifier("Adresse copiée."))}>Copier l'adresse</button>
                <button className="a-btn a-petit a-danger" onClick={() => supprimer(f)}>Supprimer</button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
