/**
 * Consistent canvas-level SaaS page header shared across all views.
 */
export default function PageHeader({ eyebrow, title, description, badge, actions }) {
  return (
    <header className="page-header">
      <div className="page-header-text">
        {eyebrow && <span className="page-header-eyebrow">{eyebrow}</span>}
        <div className="page-header-title-row">
          <h1>{title}</h1>
          {badge}
        </div>
        {description && <p>{description}</p>}
      </div>

      {actions && <div className="page-header-actions">{actions}</div>}
    </header>
  );
}
