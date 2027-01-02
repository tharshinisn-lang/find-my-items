import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';

/**
 * Compact horizontal SaaS KPI metric card for the Home Dashboard.
 */
export default function StatCard({ icon: Icon, value, label, to }) {
  const content = (
    <>
      <span className="stat-card-icon" aria-hidden="true">
        <Icon size={20} />
      </span>
      <div className="stat-card-body">
        <span className="stat-card-value">{value}</span>
        <span className="stat-card-label">{label}</span>
      </div>
      {to && <ArrowUpRight size={16} className="stat-card-arrow" aria-hidden="true" />}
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
