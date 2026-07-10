export default function HeaderBlock({ eyebrow, title, text }) {
  return (
    <section className="page-head">
      <p className="eyebrow">{eyebrow}</p>
      <h1>{title}</h1>
      <p>{text}</p>
    </section>
  );
}
