export default function Placeholder({ title, intro }: { title: string; intro: string }) {
  return (
    <section className="page">
      <p className="eyebrow">En construction</p>
      <h1>{title}</h1>
      <p className="lead">{intro}</p>
      <p className="muted">Cette page sera remplie avec les contenus fournis par le bureau.</p>
    </section>
  );
}
