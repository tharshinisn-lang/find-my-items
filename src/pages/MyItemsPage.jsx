import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Search, X, Plus, PackageOpen } from 'lucide-react';
import AppNavbar from '../components/AppNavbar';
import ItemCard from '../components/ItemCard';
import ItemFormModal from '../components/ItemFormModal';
import DeleteConfirmModal from '../components/DeleteConfirmModal';
import { ITEM_CATEGORIES, getCategoryMeta } from '../data/categories';
import { loadItems, logActivity, saveItems } from '../utils/storage';

/**
 * Page 3 (My Items): View, search, filter, edit, delete, and find saved items.
 */
export default function MyItemsPage({ user, onLogout }) {
  const navigate = useNavigate();
  const location = useLocation();
  const searchInputRef = useRef(null);

  const [items, setItems] = useState(() => loadItems(user?.email));
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  useEffect(() => {
    saveItems(items, user?.email);
  }, [items, user?.email]);

  useEffect(() => {
    if (location.state?.focusSearch) {
      setSearchQuery('');
      setSelectedCategory('all');
      searchInputRef.current?.focus();
    }
  }, [location.state]);

  const filteredItems = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return items.filter((item) => {
      if (selectedCategory !== 'all' && item.category !== selectedCategory) {
        return false;
      }
      if (!query) return true;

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
  }, [items, searchQuery, selectedCategory]);

  const handleOpenEdit = (item) => {
    setEditingItem(item);
    setIsFormOpen(true);
  };

  const handleSaveItem = (savedItem) => {
    const exists = items.some((item) => item.id === savedItem.id);
    setItems((prev) => {
      if (exists) {
        return prev.map((item) => (item.id === savedItem.id ? savedItem : item));
      }
      return [savedItem, ...prev];
    });
    logActivity(user?.email, {
      action: exists ? 'Edited' : 'Added',
      itemName: savedItem.name,
      location: savedItem.location,
      compartment: savedItem.compartment,
      category: savedItem.category,
    });
    setIsFormOpen(false);
    setEditingItem(null);
  };

  const handleConfirmDelete = (id) => {
    const target = items.find((item) => item.id === id);
    setItems((prev) => prev.filter((item) => item.id !== id));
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
            <h1>My Items</h1>
            <p>
              Search, filter, edit, delete, or click FIND ITEM on any of your
              stored belongings.
            </p>
          </div>

          <div className="dashboard-count-pill">
            <span className="dashboard-count-value">{items.length}</span>
            <span className="dashboard-count-label">
              {items.length === 1 ? 'Saved Item' : 'Saved Items'}
            </span>
          </div>
        </section>

        <section className="search-toolbar-card" aria-label="Search and filter items">
          <div className="search-action-row">
            <div className="search-input-wrap">
              <Search size={20} className="search-input-icon" />
              <input
                ref={searchInputRef}
                type="search"
                className="search-input"
                placeholder="Search items by name, location, or keyword..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                aria-label="Search saved items"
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

            <Link to="/add-item" className="btn btn-primary">
              <Plus size={19} />
              Add Items
            </Link>
          </div>

          <div className="history-filter-row" role="tablist" aria-label="Filter by category">
            <button
              type="button"
              role="tab"
              aria-selected={selectedCategory === 'all'}
              className={`filter-pill-btn ${selectedCategory === 'all' ? 'active' : ''}`}
              onClick={() => setSelectedCategory('all')}
            >
              All ({items.length})
            </button>

            {ITEM_CATEGORIES.map((cat) => {
              const count = items.filter((item) => item.category === cat.id).length;
              if (count === 0) return null;
              return (
                <button
                  key={cat.id}
                  type="button"
                  role="tab"
                  aria-selected={selectedCategory === cat.id}
                  className={`filter-pill-btn ${selectedCategory === cat.id ? 'active' : ''}`}
                  onClick={() => setSelectedCategory(cat.id)}
                >
                  {cat.label} ({count})
                </button>
              );
            })}
          </div>

          {items.length > 0 && (
            <div className="results-meta-row">
              <span>
                Showing <strong>{filteredItems.length}</strong> of{' '}
                <strong>{items.length}</strong>{' '}
                {items.length === 1 ? 'item' : 'items'}
                {searchQuery.trim() ? ` for "${searchQuery.trim()}"` : ''}
              </span>

              {(searchQuery || selectedCategory !== 'all') && (
                <button
                  type="button"
                  className="link-btn"
                  onClick={() => {
                    setSearchQuery('');
                    setSelectedCategory('all');
                  }}
                >
                  Reset Filters
                </button>
              )}
            </div>
          )}
        </section>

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
              {items.length === 0 ? 'No items saved yet' : 'No matching items found'}
            </h2>
            <p>
              {items.length === 0
                ? 'Your saved items list is empty. Add your first item to track where it is stored.'
                : 'Try another search term or clear your active category filter.'}
            </p>
            {items.length === 0 ? (
              <Link to="/add-item" className="btn btn-primary">
                <Plus size={18} />
                Add Items
              </Link>
            ) : (
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => {
                  setSearchQuery('');
                  setSelectedCategory('all');
                }}
              >
                Clear Search &amp; Filters
              </button>
            )}
          </section>
        )}
      </main>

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
