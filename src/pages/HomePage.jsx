import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Package,
  MapPin,
  History,
  PlusCircle,
  Search,
  PackageOpen,
  X,
  ArrowRight,
} from 'lucide-react';
import AppNavbar from '../components/AppNavbar';
import PageHeader from '../components/PageHeader';
import StatCard from '../components/StatCard';
import EmptyState from '../components/EmptyState';
import ItemCard from '../components/ItemCard';
import ItemFormModal from '../components/ItemFormModal';
import DeleteConfirmModal from '../components/DeleteConfirmModal';
import { getCategoryMeta } from '../data/categories';
import {
  loadActivityHistory,
  loadItems,
  logActivity,
  saveItems,
} from '../utils/storage';

/**
 * Page 2 (Home Dashboard): Proportional SaaS overview with canvas welcome header,
 * live quick search, three balanced KPI cards, recent items grid, and guided empty state.
 */
export default function HomePage({ user, onLogout }) {
  const navigate = useNavigate();
  const [items, setItems] = useState(() => loadItems(user?.email));
  const [quickQuery, setQuickQuery] = useState('');
  const [editingItem, setEditingItem] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const activityCount = useMemo(
    () => loadActivityHistory(user?.email).length,
    [user?.email, items]
  );

  const uniqueLocationsCount = useMemo(() => {
    const unique = new Set(
      items.map((item) => item.location.trim().toLowerCase()).filter(Boolean)
    );
    return unique.size;
  }, [items]);

  const trimmedQuery = quickQuery.trim().toLowerCase();

  const displayedItems = useMemo(() => {
    if (!trimmedQuery) {
      return items.slice(0, 6);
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

  const handleQuickSearchSubmit = (event) => {
    event.preventDefault();
    navigate('/my-items', {
      state: {
        initialQuery: quickQuery.trim(),
        focusSearch: true,
      },
    });
  };

  const handleSaveEdit = (savedItem) => {
    const updated = items.map((item) =>
      item.id === savedItem.id ? savedItem : item
    );
    setItems(updated);
    saveItems(updated, user?.email);
    logActivity(user?.email, {
      action: 'Edited',
      itemName: savedItem.name,
      location: savedItem.location,
      compartment: savedItem.compartment,
      category: savedItem.category,
    });
    setEditingItem(null);
  };

  const handleConfirmDelete = (id) => {
    const target = items.find((item) => item.id === id);
    const updated = items.filter((item) => item.id !== id);
    setItems(updated);
    saveItems(updated, user?.email);
    if (target) {
      logActivity(user?.email, {
        action: 'Deleted',
        itemName: target.name,
        location: target.location,
        compartment: target.compartment,
        category: target.category,
      });
    }
    setDeleteTarget(null);
  };

  const handleFindItem = (item) => {
    logActivity(user?.email, {
      action: 'Found',
      itemName: item.name,
      location: item.location,
      compartment: item.compartment,
      category: item.category,
    });
    navigate(`/found/${item.id}`, { state: { item } });
  };

  return (
    <div className="dashboard-page">
      <AppNavbar user={user} onLogout={onLogout} />

      <main className="dashboard-container">
        <PageHeader
          eyebrow="Personal Storage Workspace"
          title={firstName ? `Welcome back, ${firstName}` : 'Welcome to FIND MY ITEMS'}
          description="Track where your keys, documents, electronics, and personal belongings are stored so you can locate them immediately."
          actions={
            <>
              <Link to="/add-item" className="btn btn-primary">
                <PlusCircle size={17} aria-hidden="true" />
                <span>Add Item</span>
              </Link>
              <Link to="/my-items" className="btn btn-secondary">
                <Search size={16} aria-hidden="true" />
                <span>Search My Items</span>
              </Link>
            </>
          }
        />

        {/* Balanced 3-Column Statistics */}
        <section className="overview-stats-grid" aria-label="Storage overview statistics">
          <StatCard
            icon={Package}
            value={items.length}
            label="Total Saved Items"
            helperText="View and filter all saved belongings"
            to="/my-items"
          />
          <StatCard
            icon={MapPin}
            value={uniqueLocationsCount}
            label="Storage Locations"
            helperText="Rooms, cupboards, and drawers tracked"
            to="/locations"
          />
          <StatCard
            icon={History}
            value={activityCount}
            label="Activity Records"
            helperText="Added, edited, found, and deleted events"
            to="/activity"
          />
        </section>

        {/* Prominent Dashboard Search */}
        <section className="dashboard-search-section" aria-label="Quick item search">
          <form className="quick-search-form" onSubmit={handleQuickSearchSubmit}>
            <div className="quick-search-input-wrap">
              <Search size={18} className="search-input-icon" aria-hidden="true" />
              <input
                type="search"
                className="search-input"
                placeholder="Search saved items by name, category, room, cupboard, or notes..."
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
                  <X size={15} />
                </button>
              )}
            </div>
            <button type="submit" className="btn btn-sky-soft">
              <span>Full Search</span>
              <ArrowRight size={15} aria-hidden="true" />
            </button>
          </form>
        </section>

        {/* Recent Items or Filtered Dashboard Results */}
        <section style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div className="section-header-row">
            <div>
              <h2>
                {trimmedQuery
                  ? `Search Results (${displayedItems.length})`
                  : 'Recent Items'}
              </h2>
              <p className="section-header-subtitle">
                {trimmedQuery
                  ? `Showing saved items matching "${quickQuery.trim()}".`
                  : items.length > 0
                    ? 'Your most recently stored belongings and exact locations.'
                    : 'Get started by saving your first item and its storage spot.'}
              </p>
            </div>

            {items.length > 0 && (
              <Link to="/my-items" className="link-btn">
                <span>View all items ({items.length})</span>
                <ArrowRight size={14} aria-hidden="true" />
              </Link>
            )}
          </div>

          {displayedItems.length > 0 ? (
            <div className="items-grid">
              {displayedItems.map((item) => (
                <ItemCard
                  key={item.id}
                  item={item}
                  onEdit={setEditingItem}
                  onDelete={setDeleteTarget}
                  onFind={handleFindItem}
                />
              ))}
            </div>
          ) : trimmedQuery ? (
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
          ) : (
            <EmptyState
              icon={PackageOpen}
              title="Your personal inventory is ready"
              description="Follow three simple steps to keep every important item easy to find whenever you need it."
              action={
                <Link to="/add-item" className="btn btn-primary">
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
                  <span className="onboarding-step-title">Search Anytime</span>
                  <span className="onboarding-step-desc">
                    Find where anything is stored in seconds from any page.
                  </span>
                </div>
              </div>
            </EmptyState>
          )}
        </section>
      </main>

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
    </div>
  );
}
