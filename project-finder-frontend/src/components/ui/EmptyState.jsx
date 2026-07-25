export default function EmptyState({ icon: Icon, title, text }) {
  return (
    <div className="empty-state">
      <Icon size={25} />
      <h2>{title}</h2>
      <p>{text}</p>
    </div>
  );
}
