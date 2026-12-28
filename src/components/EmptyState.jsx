/**
 * Consistent minimal SaaS empty-state card with icon, heading, description, optional children, and action slot.
 */
export default function EmptyState({ icon: Icon, title, description, children, action }) {
  return (
    <section className="empty-state">
      <div className="empty-state-icon" aria-hidden="true">
        <Icon size={26} />
      </div>
      <h2>{title}</h2>
      {description && <p>{description}</p>}
      {children}
      {action && <div className="empty-state-action">{action}</div>}
    </section>
  );
}
