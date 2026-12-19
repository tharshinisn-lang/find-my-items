import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  History,
  PlusCircle,
  Pencil,
  Trash2,
  CheckCircle2,
  MapPin,
} from 'lucide-react';
import AppNavbar from '../components/AppNavbar';
import { getCategoryMeta } from '../data/categories';
import { clearActivityHistory, loadActivityHistory } from '../utils/storage';

const ACTION_ICONS = {
  Added: PlusCircle,
  Edited: Pencil,
  Found: CheckCircle2,
  Deleted: Trash2,
};

function formatTimestamp(isoString) {
  try {
    return new Date(isoString).toLocaleString();
  } catch {
    return isoString;
  }
}

/**
 * Page 5 (Activity History): Displays chronological log of item additions,
 * edits, finds, and deletions for the logged-in user.
 */
export default function ActivityHistoryPage({ user, onLogout }) {
  const [history, setHistory] = useState(() => loadActivityHistory(user?.email));
  const [filter, setFilter] = useState('All');

  const filteredHistory = useMemo(() => {
    if (filter === 'All') return history;
    return history.filter((entry) => entry.action === filter);
  }, [history, filter]);

  const handleClearHistory = () => {
    clearActivityHistory(user?.email);
    setHistory([]);
  };

  return (
    <div className="dashboard-page">
      <AppNavbar user={user} onLogout={onLogout} />

      <main className="dashboard-container">
        <section className="dashboard-header-card">
          <div className="dashboard-header-text">
            <h1>Activity History</h1>
            <p>
              Track every item added, edited, found, or deleted from your
              account.
            </p>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
            <div className="dashboard-count-pill">
              <span className="dashboard-count-value">{history.length}</span>
              <span className="dashboard-count-label">
                {history.length === 1 ? 'Activity' : 'Activities'}
              </span>
            </div>

            {history.length > 0 && (
              <button
                type="button"
                className="btn btn-danger-outline"
                onClick={handleClearHistory}
              >
                <Trash2 size={16} />
                Clear History
              </button>
            )}
          </div>
        </section>

        {history.length > 0 && (
          <section className="search-toolbar-card">
            <div className="history-filter-row" role="tablist" aria-label="Filter activities">
              {['All', 'Added', 'Edited', 'Found', 'Deleted'].map((action) => (
                <button
                  key={action}
                  type="button"
                  role="tab"
                  aria-selected={filter === action}
                  className={`filter-pill-btn ${filter === action ? 'active' : ''}`}
                  onClick={() => setFilter(action)}
                >
                  {action}
                </button>
              ))}
            </div>
          </section>
        )}

        {filteredHistory.length > 0 ? (
          <section className="history-list" aria-label="Activity history list">
            {filteredHistory.map((entry) => {
              const ActionIcon = ACTION_ICONS[entry.action] || History;
              const categoryLabel = getCategoryMeta(entry.category).label;
              const isDeleted = entry.action === 'Deleted';

              return (
                <article key={entry.id} className="history-row">
                  <div className="history-row-main">
                    <span
                      className={`history-action-badge ${
                        isDeleted ? 'history-action-badge--deleted' : ''
                      }`}
                    >
                      <ActionIcon size={14} />
                      {entry.action}
                    </span>

                    <div>
                      <strong style={{ color: 'var(--text-dark)', fontSize: '1.03rem' }}>
                        {entry.itemName}
                      </strong>
                      <div
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: 10,
                          flexWrap: 'wrap',
                          fontSize: '0.88rem',
                          color: 'var(--text-muted)',
                        }}
                      >
                        <span>{categoryLabel}</span>
                        {entry.location && (
                          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                            <MapPin size={13} color="#0284C7" />
                            {entry.location}
                            {entry.compartment ? ` (${entry.compartment})` : ''}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  <span className="history-timestamp">
                    {formatTimestamp(entry.timestamp)}
                  </span>
                </article>
              );
            })}
          </section>
        ) : (
          <section className="empty-state">
            <div className="empty-state-icon">
              <History size={32} />
            </div>
            <h2>
              {history.length === 0
                ? 'No activity recorded yet'
                : `No "${filter}" activities yet`}
            </h2>
            <p>
              {history.length === 0
                ? 'When you add, edit, find, or delete items, every change will appear here.'
                : 'Switch to All to see your other saved item activities.'}
            </p>
            {history.length === 0 ? (
              <Link to="/add-item" className="btn btn-primary">
                <PlusCircle size={18} />
                Add Items
              </Link>
            ) : (
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => setFilter('All')}
              >
                Show All Activities
              </button>
            )}
          </section>
        )}
      </main>
    </div>
  );
}
