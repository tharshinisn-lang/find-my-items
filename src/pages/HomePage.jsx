import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Package,
  MapPin,
  History,
  PlusCircle,
  Search,
  PackageOpen,
} from 'lucide-react';
import AppNavbar from '../components/AppNavbar';
import ItemCard from '../components/ItemCard';
import ItemFormModal from '../components/ItemFormModal';
import DeleteConfirmModal from '../components/DeleteConfirmModal';
import {
  loadActivityHistory,
  loadItems,
  logActivity,
  saveItems,
} from '../utils/storage';

/**
 * Page 1 (Home): Main dashboard with an overview of all saved items,
 * storage location counts, activity count, and quick actions.
 */
export default function HomePage({ user, onLogout }) {
  const navigate = useNavigate();
  const [items, setItems] = useState(() => loadItems(user?.email));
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
        <section className="dashboard-header-card">
          <div className="dashboard-header-text">
            <h1>Welcome to FIND MY ITEMS</h1>
            <p>
              Get a complete overview of your saved belongings, storage spots,
              and recent changes.
            </p>
          </div>

          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
            <Link to="/add-item" className="btn btn-primary">
              <PlusCircle size={18} />
              Add Items
            </Link>
            <Link to="/my-items" className="btn btn-secondary">
              <Search size={18} />
              Search My Items
            </Link>
          </div>
        </section>

        {/* Overview Stats */}
        <section className="overview-stats-grid" aria-label="Items overview">
          <div className="overview-stat-card">
            <span className="overview-stat-icon">
              <Package size={24} />
            </span>
            <div>
              <span className="overview-stat-value">{items.length}</span>
              <span className="overview-stat-label">Total Saved Items</span>
            </div>
          </div>

          <Link
            to="/locations"
            className="overview-stat-card"
            style={{ textDecoration: 'none' }}
          >
            <span className="overview-stat-icon">
              <MapPin size={24} />
            </span>
            <div>
              <span className="overview-stat-value">{uniqueLocationsCount}</span>
              <span className="overview-stat-label">Storage Locations</span>
            </div>
          </Link>

          <Link
            to="/activity"
            className="overview-stat-card"
            style={{ textDecoration: 'none' }}
          >
            <span className="overview-stat-icon">
              <History size={24} />
            </span>
            <div>
              <span className="overview-stat-value">{activityCount}</span>
              <span className="overview-stat-label">Activity Records</span>
            </div>
          </Link>
        </section>

        {/* Overview of Items */}
        <section style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div className="section-header-row">
            <h2>All Items Overview</h2>
            {items.length > 0 && (
              <Link to="/my-items" className="link-btn">
                View &amp; Search All ({items.length}) →
              </Link>
            )}
          </div>

          {items.length > 0 ? (
            <div className="items-grid">
              {items.map((item) => (
                <ItemCard
                  key={item.id}
                  item={item}
                  onEdit={setEditingItem}
                  onDelete={setDeleteTarget}
                  onFind={handleFindItem}
                />
              ))}
            </div>
          ) : (
            <section className="empty-state">
              <div className="empty-state-icon">
                <PackageOpen size={32} />
              </div>
              <h2>No items saved yet</h2>
              <p>
                Your dashboard is empty. Open Add Items to save your first
                belonging with its name, photo, category, and storage location.
              </p>
              <Link to="/add-item" className="btn btn-primary">
                <PlusCircle size={18} />
                Add Your First Item
              </Link>
            </section>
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
