import { useEffect, useMemo, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Search, X, Plus, LogOut, PackageOpen } from 'lucide-react';
import BrandLogo from '../components/BrandLogo';
import ItemCard from '../components/ItemCard';
import ItemFormModal from '../components/ItemFormModal';
import DeleteConfirmModal from '../components/DeleteConfirmModal';
import { getCategoryMeta } from '../data/categories';
import { loadItems, saveItems } from '../utils/storage';

/**
 * Page 2: Search & Items Dashboard.
 * Starts completely empty until the user manually adds items.
 */
export default function DashboardPage({ user, onLogout }) {
  const navigate = useNavigate();
  const location = useLocation();
  const searchInputRef = useRef(null);

  const [items, setItems] = useState(() => loadItems(user?.email));
  const [searchQuery, setSearchQuery] = useState('');

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  useEffect(() => {
    // Remove any legacy pre-seeded items if an open tab kept old HMR state
    setItems((prev) => {
      const cleaned = prev.filter((item) => !String(item?.id || '').startsWith('item-seed-'));
      return cleaned.length === prev.length ? prev : cleaned;
    });
  }, []);

  useEffect(() => {
    saveItems(items, user?.email);
  }, [items, user?.email]);

  useEffect(() => {
    if (location.state?.focusSearch) {
      setSearchQuery('');
      searchInputRef.current?.focus();
    }
  }, [location.state]);

  const filteredItems = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    if (!query) return items;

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

      return searchable.includes(query);
    });
  }, [items, searchQuery]);

  const handleOpenAdd = () => {
    setEditingItem(null);
    setIsFormOpen(true);
  };

  const handleOpenEdit = (item) => {
    setEditingItem(item);
    setIsFormOpen(true);
  };

  const handleSaveItem = (savedItem) => {
    setItems((prev) => {
      const exists = prev.some((item) => item.id === savedItem.id);
      if (exists) {
        return prev.map((item) => (item.id === savedItem.id ? savedItem : item));
      }
      return [savedItem, ...prev];
    });
    setIsFormOpen(false);
    setEditingItem(null);
  };

  const handleConfirmDelete = (id) => {
    setItems((prev) => prev.filter((item) => item.id !== id));
    setDeleteTarget(null);
  };

  const handleFindItem = (item) => {
    navigate(`/found/${item.id}`, { state: { item } });
  };

  const handleLogoutClick = () => {
    onLogout();
    navigate('/login');
  };

  const userInitial = (user?.name || user?.email || 'U').charAt(0).toUpperCase();

  return (
    <div className="dashboard-page">
      <header className="navbar">
        <div className="navbar-inner">
          <BrandLogo />

          <div className="navbar-actions">
            <div className="user-pill" title={`Logged in as ${user?.email}`}>
              <span className="user-avatar">{userInitial}</span>
              <span className="user-pill-email">{user?.email}</span>
            </div>

            <button
              type="button"
              className="btn btn-secondary"
              style={{ padding: '9px 16px', fontSize: '0.92rem' }}
              onClick={handleLogoutClick}
            >
              <LogOut size={16} />
              Logout
            </button>
          </div>
        </div>
      </header>

      <main className="dashboard-container">
        {/* Clean Dashboard Header */}
        <section className="dashboard-header-card">
          <div className="dashboard-header-text">
            <h1>Search &amp; Saved Items</h1>
            <p>
              Add your personal belongings with their storage details, then search
              anytime to find them quickly.
            </p>
          </div>

          <div className="dashboard-count-pill">
            <span className="dashboard-count-value">{items.length}</span>
            <span className="dashboard-count-label">
              {items.length === 1 ? 'Saved Item' : 'Saved Items'}
            </span>
          </div>
        </section>

        {/* Search Section & Add New Item Button */}
        <section className="search-toolbar-card" aria-label="Search and add items">
          <div className="search-action-row">
            <div className="search-input-wrap">
              <Search size={20} className="search-input-icon" />
              <input
                ref={searchInputRef}
                type="search"
                className="search-input"
                placeholder="Search items by name..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                aria-label="Search items by name"
              />
              {searchQuery && (
                <button
                  type="button"
                  className="search-clear-btn"
                  onClick={() => setSearchQuery('')}
                  aria-label="Clear search"
                >
                  <X size={16} />
                </button>
              )}
            </div>

            <button type="button" className="btn btn-primary" onClick={handleOpenAdd}>
              <Plus size={19} />
              Add New Item
            </button>
          </div>

          {items.length > 0 && (
            <div className="results-meta-row">
              <span>
                Showing <strong>{filteredItems.length}</strong> of{' '}
                <strong>{items.length}</strong>{' '}
                {items.length === 1 ? 'item' : 'items'}
                {searchQuery.trim() ? ` for "${searchQuery.trim()}"` : ''}
              </span>

              {searchQuery && (
                <button
                  type="button"
                  className="link-btn"
                  onClick={() => setSearchQuery('')}
                >
                  Clear Search
                </button>
              )}
            </div>
          )}
        </section>

        {/* Saved Items Section or Friendly Empty State */}
        {filteredItems.length > 0 ? (
          <section className="items-grid" aria-label="Saved items">
            {filteredItems.map((item) => (
              <ItemCard
                key={item.id}
                item={item}
                onEdit={handleOpenEdit}
                onDelete={setDeleteTarget}
                onFind={handleFindItem}
              />
            ))}
          </section>
        ) : (
          <section className="empty-state">
            <div className="empty-state-icon">
              <PackageOpen size={32} />
            </div>
            <h2>
              {items.length === 0
                ? 'No items saved yet'
                : 'No matching items found'}
            </h2>
            <p>
              {items.length === 0
                ? 'Your dashboard is empty. Click "Add New Item" to save an item and remember where you stored it.'
                : `No saved items match "${searchQuery.trim()}". Try another item name or clear your search.`}
            </p>
            {items.length === 0 ? (
              <button type="button" className="btn btn-primary" onClick={handleOpenAdd}>
                <Plus size={18} />
                Add New Item
              </button>
            ) : (
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => setSearchQuery('')}
              >
                Clear Search
              </button>
            )}
          </section>
        )}
      </main>

      {/* Modals */}
      <ItemFormModal
        isOpen={isFormOpen}
        initialItem={editingItem}
        onClose={() => {
          setIsFormOpen(false);
          setEditingItem(null);
        }}
        onSave={handleSaveItem}
      />

      <DeleteConfirmModal
        item={deleteTarget}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
