import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  History,
  PlusCircle,
  Pencil,
  Trash2,
  CheckCircle2,
  MapPin,
  Tag,
  AlertCircle,
  Loader2,
} from 'lucide-react';
import AppLayout from '../components/AppLayout';
import PageHeader from '../components/PageHeader';
import EmptyState from '../components/EmptyState';
import { getCategoryMeta } from '../data/categories';
import {
  clearUserActivity,
  getFriendlyFirestoreError,
  subscribeToUserActivity,
} from '../utils/firestoreService';

const ACTION_META = {
  Added: {
    icon: PlusCircle,
    dotClass: '',
    badgeClass: '',
    describe: (entry) =>
      entry.location ? `Saved to ${entry.location}` : 'Added to saved items',
  },
  Edited: {
    icon: Pencil,
    dotClass: 'timeline-dot--edited',
    badgeClass: 'history-action-badge--edited',
    describe: (entry) =>
      entry.location
        ? `Updated details · ${entry.location}`
        : 'Updated item details',
  },
  Found: {
    icon: CheckCircle2,
    dotClass: 'timeline-dot--found',
    badgeClass: 'history-action-badge--found',
    describe: (entry) =>
      entry.location
        ? `Marked as found at ${entry.location}`
        : 'Marked as found',
  },
  Deleted: {
    icon: Trash2,
    dotClass: 'timeline-dot--deleted',
    badgeClass: 'history-action-badge--deleted',
    describe: (entry) =>
      entry.location
        ? `Removed from ${entry.location}`
        : 'Deleted from saved items',
  },
};

function formatTimestamp(isoString) {
  try {
    return new Date(isoString).toLocaleString(undefined, {
      dateStyle: 'medium',
      timeStyle: 'short',
    });
  } catch {
    return isoString;
  }
}

/**
 * Page 6 (Activity History): Real-time Cloud Firestore timeline of added, edited,
 * found, and deleted item activities scoped strictly to user.uid.
 */
export default function ActivityHistoryPage({ user, onLogout }) {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [dbError, setDbError] = useState('');
  const [filter, setFilter] = useState('All');
  const [confirmingClear, setConfirmingClear] = useState(false);
  const [isClearing, setIsClearing] = useState(false);

  useEffect(() => {
    setLoading(true);
    setDbError('');

    const unsubscribe = subscribeToUserActivity(
      user?.uid,
      (entries) => {
        setHistory(entries);
        setLoading(false);
        setDbError('');
      },
      (errMsg) => {
        setDbError(errMsg);
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, [user?.uid]);

  const actionCounts = useMemo(() => {
    const counts = { All: history.length, Added: 0, Edited: 0, Found: 0, Deleted: 0 };
    for (const entry of history) {
      if (Object.hasOwn(counts, entry.action)) {
        counts[entry.action] += 1;
      }
    }
    return counts;
  }, [history]);

  const filteredHistory = useMemo(() => {
    if (filter === 'All') return history;
    return history.filter((entry) => entry.action === filter);
  }, [history, filter]);

  const handleConfirmClear = async () => {
    if (isClearing) return;
    setIsClearing(true);
    setDbError('');
    try {
      await clearUserActivity(user?.uid);
      setConfirmingClear(false);
    } catch (err) {
      setDbError(getFriendlyFirestoreError(err, 'Could not clear activity history.'));
    } finally {
      setIsClearing(false);
    }
  };

  return (
    <AppLayout user={user} onLogout={onLogout}>
      <PageHeader
          eyebrow="Audit Log"
          title="Activity History"
          description="Chronological timeline of items added, updated, marked as found, or deleted."
          badge={
            <span className="count-pill">
              {history.length} {history.length === 1 ? 'Event' : 'Events'}
            </span>
          }
          actions={
            history.length > 0 &&
            (confirmingClear ? (
              <>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setConfirmingClear(false)}
                  disabled={isClearing}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  className="btn btn-danger"
                  onClick={handleConfirmClear}
                  disabled={isClearing}
                >
                  <Trash2 size={15} aria-hidden="true" />
                  <span>{isClearing ? 'Clearing...' : 'Confirm Clear'}</span>
                </button>
              </>
            ) : (
              <button
                type="button"
                className="btn btn-danger-outline"
                onClick={() => setConfirmingClear(true)}
              >
                <Trash2 size={15} aria-hidden="true" />
                <span>Clear History</span>
              </button>
            ))
          }
        />

        {dbError && (
          <div className="form-error" role="alert">
            <AlertCircle size={17} style={{ flexShrink: 0 }} aria-hidden="true" />
            <span>{dbError}</span>
          </div>
        )}

        {history.length > 0 && (
          <section className="search-toolbar-card" aria-label="Filter timeline">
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
                  {action} ({actionCounts[action]})
                </button>
              ))}
            </div>
          </section>
        )}

        {loading ? (
          <EmptyState
            icon={Loader2}
            title="Loading activity history..."
            description="Fetching your recent item timeline from Cloud Firestore."
          />
        ) : filteredHistory.length > 0 ? (
          <section className="timeline-list" aria-label="Activity timeline">
            {filteredHistory.map((entry) => {
              const meta = ACTION_META[entry.action] || {
                icon: History,
                dotClass: '',
                badgeClass: '',
                describe: () => entry.action,
              };
              const ActionIcon = meta.icon;
              const categoryLabel = getCategoryMeta(entry.category).label;

              return (
                <div key={entry.id} className="timeline-item">
                  <div className="timeline-rail" aria-hidden="true">
                    <span className={`timeline-dot ${meta.dotClass}`}>
                      <ActionIcon size={15} />
                    </span>
                    <span className="timeline-line" />
                  </div>

                  <article className="timeline-card">
                    <div className="timeline-card-main">
                      <div className="timeline-card-top">
                        <span className={`history-action-badge ${meta.badgeClass}`}>
                          {entry.action}
                        </span>
                        <span className="timeline-item-name">{entry.itemName}</span>
                      </div>

                      <div className="timeline-meta">
                        <span>{meta.describe(entry)}</span>
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                          <Tag size={12} aria-hidden="true" />
                          {categoryLabel}
                        </span>
                        {entry.location && (
                          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                            <MapPin size={12} color="#0284C7" aria-hidden="true" />
                            {entry.location}
                            {entry.compartment ? ` (${entry.compartment})` : ''}
                          </span>
                        )}
                      </div>
                    </div>

                    <span className="history-timestamp">
                      {formatTimestamp(entry.timestamp)}
                    </span>
                  </article>
                </div>
              );
            })}
          </section>
        ) : (
          <EmptyState
            icon={History}
            title={
              history.length === 0
                ? 'No activity recorded yet'
                : `No "${filter}" activities yet`
            }
            description={
              history.length === 0
                ? 'When you add, edit, find, or delete items, each event will appear on this timeline.'
                : 'Switch to All to view your other saved item activities.'
            }
            action={
              history.length === 0 ? (
                <Link to="/add-item" className="btn btn-primary">
                  <PlusCircle size={17} aria-hidden="true" />
                  <span>Add Your First Item</span>
                </Link>
              ) : (
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setFilter('All')}
                >
                  Show All Activities
                </button>
              )
            }
          />
        )}
    </AppLayout>
  );
}
