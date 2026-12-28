import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';

/**
 * Reusable SaaS KPI metric card for the Home Dashboard.
 */
export default function StatCard({ icon: Icon, value, label, helperText, to }) {
  const content = (
    <>
      <div className="stat-card-top">
        <span className="stat-card-icon" aria-hidden="true">
          <Icon size={20} />
        </span>
        {to && <ArrowUpRight size={16} className="stat-card-arrow" aria-hidden="true" />}
      </div>
      <div className="stat-card-body">
        <span className="stat-card-value">{value}</span>
        <span className="stat-card-label">{label}</span>
        {helperText && <span className="stat-card-helper">{helperText}</span>}
      </div>
    </>
  );

  if (to) {
    return (
      <Link to={to} className="stat-card stat-card--interactive">
        {content}
      </Link>
    );
  }

  return <div className="stat-card">{content}</div>;
}
