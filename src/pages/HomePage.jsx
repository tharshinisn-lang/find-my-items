import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Package,
  MapPin,
  History,
  Plus,
  Search,
  PackageOpen,
  X,
  ArrowRight,
  AlertCircle,
  Loader2,
  Pencil,
  Trash2,
  PlusCircle,
} from 'lucide-react';
import AppLayout from '../components/AppLayout';
import StatCard from '../components/StatCard';
import EmptyState from '../components/EmptyState';
import ItemFormModal from '../components/ItemFormModal';
import ItemFoundModal from '../components/ItemFoundModal';
import DeleteConfirmModal from '../components/DeleteConfirmModal';
import { getCategoryMeta } from '../data/categories';
import {
  deleteUserItem,
  getFriendlyFirestoreError,
  logUserActivity,
  subscribeToUserActivity,
  subscribeToUserItems,
  updateUserItem,
} from '../utils/firestoreService';

function formatShortDate(item) {
  const raw = item?.createdAt || item?.storageDate;
  if (!raw) return '—';
  try {
    const parsed = new Date(raw);
    if (Number.isNaN(parsed.getTime())) return String(raw);
    return parsed.toLocaleDateString(undefined, {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  } catch {
    return String(raw);
  }
}

/**
 * Page 2 (Home Dashboard): Hero greeting banner, three KPI cards,
 * "Your Items" table with instant search, and the "Item Found!" modal.
 */
export default function HomePage({ user, onLogout }) {
  const [items, setItems] = useState([]);
  const [activityCount, setActivityCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [dbError, setDbError] = useState('');
  const [quickQuery, setQuickQuery] = useState('');
  const [foundItem, setFoundItem] = useState(null);
  const [editingItem, setEditingItem] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  useEffect(() => {
    setLoading(true);
    setDbError('');

    const unsubItems = subscribeToUserItems(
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

    const unsubActivity = subscribeToUserActivity(
      user?.uid,
      (entries) => {
        setActivityCount(entries.length);
      },
      () => {}
    );

    return () => {
      unsubItems();
      unsubActivity();
    };
  }, [user?.uid]);

  const uniqueLocationsCount = useMemo(() => {
    const unique = new Set(
      items.map((item) => String(item.location || '').trim().toLowerCase()).filter(Boolean)
    );
    return unique.size;
  }, [items]);

  const trimmedQuery = quickQuery.trim().toLowerCase();

  const displayedItems = useMemo(() => {
    if (!trimmedQuery) {
      return items.slice(0, 8);
    }

    return items.filter((item) => {
      const categoryLabel = getCategoryMeta(item.category).label.toLowerCase();
      const searchable = [
        item.name,
        categoryLabel,
        item.description,
        item.location,
        item.compartment,
        item.notes,
      ]
        .join(' ')
        .toLowerCase();
      return searchable.includes(trimmedQuery);
    });
  }, [items, trimmedQuery]);

  const firstName = user?.name?.trim()?.split(/\s+/)[0] || '';

  const handleSaveEdit = async (savedItem) => {
    try {
      const original = items.find((item) => item.id === savedItem.id);
      await updateUserItem(
        user?.uid,
        savedItem.id,
        savedItem,
        original?.createdAt
      );
      await logUserActivity(user?.uid, {
        action: 'Edited',
        itemName: savedItem.name,
        location: savedItem.location,
        compartment: savedItem.compartment,
        category: savedItem.category,
      });
      setEditingItem(null);
    } catch (error) {
      throw new Error(getFriendlyFirestoreError(error));
    }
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

  return (
    <AppLayout user={user} onLogout={onLogout} hasRecentActivity={activityCount > 0}>
      {/* Hero Greeting Banner */}
      <section className="hero-banner">
        <div className="hero-banner-content">
          <h1>
            {firstName ? `Hello, ${firstName}!` : 'Hello!'}{' '}
            <span role="img" aria-label="wave">
              👋
            </span>
          </h1>
          <p>Find your items easily and quickly.</p>
        </div>

        <div className="hero-banner-art" aria-hidden="true">
          <svg width="164" height="96" viewBox="0 0 164 96" fill="none">
            <ellipse cx="88" cy="83" rx="56" ry="8" fill="#BFDBFE" opacity="0.7" />
            {/* Storage Box */}
            <rect x="42" y="38" width="54" height="40" rx="6" fill="#E3B382" />
            <path d="M42 48H96V72C96 75.3 93.3 78 90 78H48C44.7 78 42 75.3 42 72V48Z" fill="#D49B63" />
            <path d="M42 38L54 28H96L86 38H42Z" fill="#F0C89B" />
            <path d="M64 38H76V52L70 49L64 52V38Z" fill="#F7DFC2" />
            {/* Magnifying Glass */}
            <circle cx="116" cy="36" r="21" fill="#EFF6FF" stroke="#1D7AFC" strokeWidth="6" />
            <circle cx="110" cy="30" r="6" fill="#FFFFFF" opacity="0.7" />
            <line
              x1="131"
              y1="52"
              x2="148"
              y2="69"
              stroke="#1E40AF"
              strokeWidth="8"
              strokeLinecap="round"
            />
            {/* Spark lines */}
            <line x1="28" y1="30" x2="21" y2="24" stroke="#F59E0B" strokeWidth="3" strokeLinecap="round" />
            <line x1="26" y1="42" x2="18" y2="42" stroke="#F59E0B" strokeWidth="3" strokeLinecap="round" />
          </svg>
        </div>
      </section>

      {dbError && (
        <div className="form-error" role="alert">
          <AlertCircle size={17} style={{ flexShrink: 0 }} aria-hidden="true" />
          <span>{dbError}</span>
        </div>
      )}

      {/* Balanced KPI Summary Row */}
      <section className="overview-stats-grid" aria-label="Storage overview statistics">
        <StatCard
          icon={Package}
          value={items.length}
          label="Total Saved Items"
          to="/my-items"
        />
        <StatCard
          icon={MapPin}
          value={uniqueLocationsCount}
          label="Storage Locations"
          to="/locations"
        />
        <StatCard
          icon={History}
          value={activityCount}
          label="Activity Records"
          to="/activity"
        />
      </section>

      {/* Your Items Table Panel */}
      <section className="items-panel-card" aria-label="Your saved items">
        <div className="items-panel-header">
          <div className="items-panel-title-wrap">
            <span className="items-panel-icon" aria-hidden="true">
              <Package size={18} />
            </span>
            <h2>Your Items</h2>
          </div>

          <div className="items-panel-controls">
            <div className="panel-search-wrap">
              <Search size={15} className="search-input-icon" aria-hidden="true" />
              <input
                type="search"
                className="search-input"
                placeholder="Search items or location..."
                value={quickQuery}
                onChange={(e) => setQuickQuery(e.target.value)}
                aria-label="Search saved items"
              />
              {quickQuery && (
                <button
                  type="button"
                  className="search-clear-btn"
                  onClick={() => setQuickQuery('')}
                  aria-label="Clear search"
                  title="Clear search"
                >
                  <X size={13} />
                </button>
              )}
            </div>

            <Link to="/add-item" className="btn btn-primary btn-pill">
              <Plus size={16} aria-hidden="true" />
              <span>Add Item</span>
            </Link>
          </div>
        </div>

        {loading ? (
          <div style={{ padding: 24 }}>
            <EmptyState
              icon={Loader2}
              title="Loading your saved items..."
              description="Syncing your workspace from Cloud Firestore."
            />
          </div>
        ) : displayedItems.length > 0 ? (
          <>
            {/* Desktop Table */}
            <div className="items-table-wrap">
              <table className="items-table">
                <thead>
                  <tr>
                    <th>Item</th>
                    <th>Category</th>
                    <th>Location</th>
                    <th>Added On</th>
                    <th style={{ textAlign: 'right' }}>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {displayedItems.map((item) => {
                    const category = getCategoryMeta(item.category);
                    const CategoryIcon = category.icon;
                    return (
                      <tr key={item.id}>
                        <td>
                          <div className="table-item-cell">
                            {item.image ? (
                              <img
                                src={item.image}
                                alt={item.name}
                                className="item-row-thumb"
                              />
                            ) : (
                              <span className="item-row-icon" aria-hidden="true">
                                <CategoryIcon size={18} />
                              </span>
                            )}
                            <div>
                              <span className="table-item-name">{item.name}</span>
                              {item.description && (
                                <span className="table-item-sub">
                                  {item.description}
                                </span>
                              )}
                            </div>
                          </div>
                        </td>
                        <td>
                          <span className="item-category-badge">
                            <CategoryIcon size={13} aria-hidden="true" />
                            {category.label}
                          </span>
                        </td>
                        <td>
                          <div className="table-location-cell">
                            <MapPin size={14} color="#1D7AFC" aria-hidden="true" />
                            <span>
                              {item.location}
                              {item.compartment ? ` · ${item.compartment}` : ''}
                            </span>
                          </div>
                        </td>
                        <td style={{ color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>
                          {formatShortDate(item)}
                        </td>
                        <td>
                          <div className="table-actions-cell">
                            <button
                              type="button"
                              className="btn btn-primary btn-find-pill"
                              onClick={() => handleFindItem(item)}
                            >
                              <Search size={14} aria-hidden="true" />
                              <span>Find</span>
                            </button>
                            <button
                              type="button"
                              className="btn-icon-square"
                              onClick={() => setEditingItem(item)}
                              aria-label={`Edit ${item.name}`}
                              title="Edit item"
                            >
                              <Pencil size={15} />
                            </button>
                            <button
                              type="button"
                              className="btn-icon-square btn-icon-square--danger"
                              onClick={() => setDeleteTarget(item)}
                              aria-label={`Delete ${item.name}`}
                              title="Delete item"
                            >
                              <Trash2 size={15} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Mobile List */}
            <div className="items-mobile-list">
              {displayedItems.map((item) => {
                const category = getCategoryMeta(item.category);
                const CategoryIcon = category.icon;
                return (
                  <div key={item.id} className="items-mobile-row">
                    <div className="items-mobile-top">
                      {item.image ? (
                        <img
                          src={item.image}
                          alt={item.name}
                          className="item-row-thumb"
                        />
                      ) : (
                        <span className="item-row-icon" aria-hidden="true">
                          <CategoryIcon size={18} />
                        </span>
                      )}
                      <div style={{ minWidth: 0, flex: 1 }}>
                        <span className="table-item-name">{item.name}</span>
                        <span className="table-item-sub">
                          {item.location}
                          {item.compartment ? ` · ${item.compartment}` : ''}
                        </span>
                      </div>
                    </div>
                    <div className="items-mobile-actions">
                      <button
                        type="button"
                        className="btn btn-primary btn-find-pill"
                        onClick={() => handleFindItem(item)}
                      >
                        <Search size={14} aria-hidden="true" />
                        <span>Find</span>
                      </button>
                      <button
                        type="button"
                        className="btn-icon-square"
                        onClick={() => setEditingItem(item)}
                        aria-label={`Edit ${item.name}`}
                      >
                        <Pencil size={15} />
                      </button>
                      <button
                        type="button"
                        className="btn-icon-square btn-icon-square--danger"
                        onClick={() => setDeleteTarget(item)}
                        aria-label={`Delete ${item.name}`}
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="items-panel-footer">
              <span style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                Showing {displayedItems.length} of {items.length}{' '}
                {items.length === 1 ? 'item' : 'items'}
              </span>
              <Link to="/my-items" className="link-btn">
                <span>View &amp; filter all items</span>
                <ArrowRight size={14} aria-hidden="true" />
              </Link>
            </div>
          </>
        ) : trimmedQuery ? (
          <div style={{ padding: 24 }}>
            <EmptyState
              icon={Search}
              title={`No items matching "${quickQuery.trim()}"`}
              description="Try checking the spelling, searching by room or cupboard name, or clearing your search."
              action={
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setQuickQuery('')}
                >
                  Clear Search
                </button>
              }
            />
          </div>
        ) : (
          <div style={{ padding: 24 }}>
            <EmptyState
              icon={PackageOpen}
              title="No items saved yet"
              description="Follow three simple steps to keep every important item easy to find whenever you need it."
              action={
                <Link to="/add-item" className="btn btn-primary btn-pill">
                  <PlusCircle size={17} aria-hidden="true" />
                  <span>Add Your First Item</span>
                </Link>
              }
            >
              <div className="onboarding-steps-grid" aria-label="How it works">
                <div className="onboarding-step-box">
                  <span className="onboarding-step-num">Step 1</span>
                  <span className="onboarding-step-title">Add an Item</span>
                  <span className="onboarding-step-desc">
                    Enter the item name, category, and an optional photo.
                  </span>
                </div>
                <div className="onboarding-step-box">
                  <span className="onboarding-step-num">Step 2</span>
                  <span className="onboarding-step-title">Save Its Location</span>
                  <span className="onboarding-step-desc">
                    Record the room, cupboard, shelf, or drawer details.
                  </span>
                </div>
                <div className="onboarding-step-box">
                  <span className="onboarding-step-num">Step 3</span>
                  <span className="onboarding-step-title">Click Find</span>
                  <span className="onboarding-step-desc">
                    View exact storage details instantly in one click.
                  </span>
                </div>
              </div>
            </EmptyState>
          </div>
        )}
      </section>

      <ItemFoundModal
        item={foundItem}
        onClose={() => setFoundItem(null)}
        onRequestDelete={(target) => {
          setFoundItem(null);
          setDeleteTarget(target);
        }}
      />

      <ItemFormModal
        isOpen={Boolean(editingItem)}
        initialItem={editingItem}
        onClose={() => setEditingItem(null)}
        onSave={handleSaveEdit}
      />

      <DeleteConfirmModal
        item={deleteTarget}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
      />
    </AppLayout>
  );
}
