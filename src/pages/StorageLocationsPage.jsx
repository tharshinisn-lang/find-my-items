import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  MapPin,
  Archive,
  Search,
  X,
  PlusCircle,
  PackageOpen,
  ArrowRight,
  AlertCircle,
  Loader2,
} from 'lucide-react';
import AppLayout from '../components/AppLayout';
import PageHeader from '../components/PageHeader';
import EmptyState from '../components/EmptyState';
import ItemFoundModal from '../components/ItemFoundModal';
import DeleteConfirmModal from '../components/DeleteConfirmModal';
import { getCategoryMeta } from '../data/categories';
import {
  deleteUserItem,
  getFriendlyFirestoreError,
  logUserActivity,
  subscribeToUserItems,
} from '../utils/firestoreService';

/**
 * Page 5 (Storage Locations): Real-time Cloud Firestore location cards grouping items
 * by room, cupboard, shelf, or custom storage spot with Item Found modal.
 */
export default function StorageLocationsPage({ user, onLogout }) {
  const navigate = useNavigate();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [dbError, setDbError] = useState('');
  const [query, setQuery] = useState('');
  const [foundItem, setFoundItem] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  useEffect(() => {
    setLoading(true);
    setDbError('');

    const unsubscribe = subscribeToUserItems(
      user?.uid,
      (nextItems) => {
        setItems(nextItems);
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

  const groupedLocations = useMemo(() => {
    const groups = new Map();

    for (const item of items) {
      const label = String(item.location || '').trim() || 'Unspecified Location';
      const key = label.toLowerCase();
      if (!groups.has(key)) {
        groups.set(key, { location: label, items: [] });
      }
      groups.get(key).items.push(item);
    }

    const term = query.trim().toLowerCase();
    const list = Array.from(groups.values());
    if (!term) return list;

    return list.filter((group) => {
      if (group.location.toLowerCase().includes(term)) return true;
      return group.items.some((item) =>
        `${item.name} ${item.compartment}`.toLowerCase().includes(term)
      );
    });
  }, [items, query]);

  const handleFindItem = (item) => {
    setFoundItem(item);
    logUserActivity(user?.uid, {
      action: 'Found',
      itemName: item.name,
      location: item.location,
      compartment: item.compartment,
      category: item.category,
    }).catch(() => {});
  };

  const handleConfirmDelete = async (id) => {
    try {
      const target = items.find((item) => item.id === id);
      await deleteUserItem(user?.uid, id);
      if (target) {
        await logUserActivity(user?.uid, {
          action: 'Deleted',
          itemName: target.name,
          location: target.location,
          compartment: target.compartment,
          category: target.category,
        });
      }
      setDeleteTarget(null);
    } catch (error) {
      throw new Error(getFriendlyFirestoreError(error));
    }
  };

  return (
    <AppLayout user={user} onLogout={onLogout}>
      <PageHeader
        eyebrow="Locations Directory"
        title="Storage Locations"
        description="Browse rooms, cupboards, shelves, and custom storage spots to see what is kept inside."
        badge={
          <span className="count-pill">
            {groupedLocations.length}{' '}
            {groupedLocations.length === 1 ? 'Location' : 'Locations'}
          </span>
        }
        actions={
          <Link to="/add-item" className="btn btn-primary btn-pill">
            <PlusCircle size={17} aria-hidden="true" />
            <span>Add Item</span>
          </Link>
        }
      />

      {dbError && (
        <div className="form-error" role="alert">
          <AlertCircle size={17} style={{ flexShrink: 0 }} aria-hidden="true" />
          <span>{dbError}</span>
        </div>
      )}

      {items.length > 0 && (
        <section className="search-toolbar-card" aria-label="Filter storage locations">
          <div className="search-input-wrap">
            <Search size={18} className="search-input-icon" aria-hidden="true" />
            <input
              type="search"
              className="search-input"
              placeholder="Filter by room, cupboard, drawer, or item name..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              aria-label="Filter storage locations"
            />
            {query && (
              <button
                type="button"
                className="search-clear-btn"
                onClick={() => setQuery('')}
                aria-label="Clear filter"
                title="Clear filter"
              >
                <X size={15} />
              </button>
            )}
          </div>
        </section>
      )}

      {loading ? (
        <EmptyState
          icon={Loader2}
          title="Loading storage locations..."
          description="Fetching your saved storage spots from Cloud Firestore."
        />
      ) : groupedLocations.length > 0 ? (
        <section className="locations-grid" aria-label="Storage locations list">
          {groupedLocations.map((group) => (
            <article key={group.location} className="location-group-card">
              <div className="location-group-header">
                <div className="location-group-title">
                  <span className="location-group-icon" aria-hidden="true">
                    <MapPin size={17} />
                  </span>
                  <span>{group.location}</span>
                </div>
                <span className="item-category-badge">
                  {group.items.length}{' '}
                  {group.items.length === 1 ? 'item' : 'items'}
                </span>
              </div>

              <div className="location-items-list">
                {group.items.map((item) => {
                  const CategoryIcon = getCategoryMeta(item.category).icon;
                  return (
                    <div key={item.id} className="location-item-row">
                      <div className="location-item-info">
                        {item.image ? (
                          <img
                            src={item.image}
                            alt={item.name}
                            className="location-item-mini-thumb"
                          />
                        ) : (
                          <span className="location-item-mini-icon" aria-hidden="true">
                            <CategoryIcon size={17} />
                          </span>
                        )}

                        <div className="location-item-meta">
                          <span className="location-item-name">{item.name}</span>
                          <span className="location-item-compartment">
                            <Archive size={13} aria-hidden="true" />
                            {item.compartment || 'General area'}
                          </span>
                        </div>
                      </div>

                      <button
                        type="button"
                        className="btn btn-primary btn-find-pill"
                        onClick={() => handleFindItem(item)}
                      >
                        <Search size={13} aria-hidden="true" />
                        <span>Find</span>
                      </button>
                    </div>
                  );
                })}
              </div>

              <div className="location-group-footer">
                <button
                  type="button"
                  className="link-btn"
                  onClick={() =>
                    navigate('/my-items', {
                      state: { initialQuery: group.location },
                    })
                  }
                >
                  <span>View items in My Items</span>
                  <ArrowRight size={14} aria-hidden="true" />
                </button>
              </div>
            </article>
          ))}
        </section>
      ) : (
        <EmptyState
          icon={PackageOpen}
          title={
            items.length === 0
              ? 'No storage locations yet'
              : 'No matching locations found'
          }
          description={
            items.length === 0
              ? 'Add an item first and its room, cupboard, or shelf will appear here automatically.'
              : 'Try another location keyword or clear the active filter.'
          }
          action={
            items.length === 0 ? (
              <Link to="/add-item" className="btn btn-primary btn-pill">
                <PlusCircle size={17} aria-hidden="true" />
                <span>Add Your First Item</span>
              </Link>
            ) : (
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => setQuery('')}
              >
                Clear Filter
              </button>
            )
          }
        />
      )}

      <ItemFoundModal
        item={foundItem}
        onClose={() => setFoundItem(null)}
        onRequestDelete={(target) => {
          setFoundItem(null);
          setDeleteTarget(target);
        }}
      />

      <DeleteConfirmModal
        item={deleteTarget}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
      />
    </AppLayout>
  );
}
