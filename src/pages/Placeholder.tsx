export default function Placeholder({ title, intro }: { title: string; intro: string }) {
  return (
    <section className="page">
      <p className="eyebrow">Erreur 404</p>
      <h1>{title}</h1>
      <p className="lead">{intro}</p>
      <p><a className="btn btn-gold" href="/">Retour à l'accueil</a></p>
    </section>
  );
}
