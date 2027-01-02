import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  Search,
  X,
  PlusCircle,
  PackageOpen,
  AlertCircle,
  Loader2,
} from 'lucide-react';
import AppLayout from '../components/AppLayout';
import PageHeader from '../components/PageHeader';
import EmptyState from '../components/EmptyState';
import ItemCard from '../components/ItemCard';
import ItemFoundModal from '../components/ItemFoundModal';
import ItemFormModal from '../components/ItemFormModal';
import DeleteConfirmModal from '../components/DeleteConfirmModal';
import { ITEM_CATEGORIES, getCategoryMeta } from '../data/categories';
import {
  createUserItem,
  deleteUserItem,
  getFriendlyFirestoreError,
  logUserActivity,
  subscribeToUserItems,
  updateUserItem,
} from '../utils/firestoreService';

/**
 * Page 4 (My Items): Real-time Cloud Firestore search, category filter, edit,
 * delete, and Item Found modal scoped strictly to user.uid.
 */
export default function MyItemsPage({ user, onLogout }) {
  const location = useLocation();
  const searchInputRef = useRef(null);

  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [dbError, setDbError] = useState('');
  const [searchQuery, setSearchQuery] = useState(
    () => location.state?.initialQuery || ''
  );
  const [selectedCategory, setSelectedCategory] = useState('all');

  const [foundItem, setFoundItem] = useState(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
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

  useEffect(() => {
    if (typeof location.state?.initialQuery === 'string') {
      setSearchQuery(location.state.initialQuery);
      setSelectedCategory('all');
    }
    if (location.state?.focusSearch) {
      if (typeof location.state?.initialQuery !== 'string') {
        setSearchQuery('');
        setSelectedCategory('all');
      }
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

  const handleSaveItem = async (savedItem) => {
    try {
      const existing = savedItem.id
        ? items.find((item) => item.id === savedItem.id)
        : null;

      if (existing) {
        await updateUserItem(
          user?.uid,
          savedItem.id,
          savedItem,
          existing.createdAt
        );
      } else {
        await createUserItem(user?.uid, savedItem);
      }

      await logUserActivity(user?.uid, {
        action: existing ? 'Edited' : 'Added',
        itemName: savedItem.name,
        location: savedItem.location,
        compartment: savedItem.compartment,
        category: savedItem.category,
      });

      setIsFormOpen(false);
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
    <AppLayout user={user} onLogout={onLogout}>
      <PageHeader
        eyebrow="Saved Inventory"
        title="My Items"
        description="Search, filter by category, update details, or click Find Item to view its exact location."
        badge={
          <span className="count-pill">
            {items.length} {items.length === 1 ? 'Item' : 'Items'}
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

      <section className="search-toolbar-card" aria-label="Search and filter items">
        <div className="search-action-row">
          <div className="search-input-wrap">
            <Search size={18} className="search-input-icon" aria-hidden="true" />
            <input
              ref={searchInputRef}
              type="search"
              className="search-input"
              placeholder="Search items by name, room, cupboard, notes, or keyword..."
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
                title="Clear search"
              >
                <X size={15} />
              </button>
            )}
          </div>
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
          <div className="results-meta-row" aria-live="polite">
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

      {loading ? (
        <EmptyState
          icon={Loader2}
          title="Loading your items..."
          description="Fetching your saved items from Cloud Firestore."
        />
      ) : filteredItems.length > 0 ? (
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
        <EmptyState
          icon={PackageOpen}
          title={items.length === 0 ? 'No items saved yet' : 'No matching items found'}
          description={
            items.length === 0
              ? 'Your saved items list is empty. Add your first item to start tracking where it is stored.'
              : 'Try another search keyword or clear your active category filter.'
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
                onClick={() => {
                  setSearchQuery('');
                  setSelectedCategory('all');
                }}
              >
                Clear Search &amp; Filters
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
    </AppLayout>
  );
}
