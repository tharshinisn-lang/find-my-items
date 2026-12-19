import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { MapPin, Archive, Search, X, PlusCircle, PackageOpen } from 'lucide-react';
import AppNavbar from '../components/AppNavbar';
import { getCategoryMeta } from '../data/categories';
import { loadItems, logActivity } from '../utils/storage';

/**
 * Page 4 (Storage Locations): Groups all saved items by their storage location
 * so users can quickly inspect what is stored in each place.
 */
export default function StorageLocationsPage({ user, onLogout }) {
  const navigate = useNavigate();
  const [items] = useState(() => loadItems(user?.email));
  const [query, setQuery] = useState('');

  const groupedLocations = useMemo(() => {
    const groups = new Map();

    for (const item of items) {
      const label = item.location.trim() || 'Unspecified Location';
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
            <h1>Storage Locations</h1>
            <p>
              See every storage spot you use and which items are kept inside each
              location.
            </p>
          </div>

          <div className="dashboard-count-pill">
            <span className="dashboard-count-value">{groupedLocations.length}</span>
            <span className="dashboard-count-label">
              {groupedLocations.length === 1 ? 'Location' : 'Locations'}
            </span>
          </div>
        </section>

        {items.length > 0 && (
          <section className="search-toolbar-card">
            <div className="search-input-wrap">
              <Search size={20} className="search-input-icon" />
              <input
                type="search"
                className="search-input"
                placeholder="Filter by storage location, locker, or item name..."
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
                >
                  <X size={16} />
                </button>
              )}
            </div>
          </section>
        )}

        {groupedLocations.length > 0 ? (
          <section className="locations-grid" aria-label="Storage locations list">
            {groupedLocations.map((group) => (
              <article key={group.location} className="location-group-card">
                <div className="location-group-header">
                  <div className="location-group-title">
                    <MapPin size={20} color="#0284C7" />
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
                            <span
                              className="overview-stat-icon"
                              style={{ width: 42, height: 42 }}
                            >
                              <CategoryIcon size={19} />
                            </span>
                          )}

                          <div>
                            <strong style={{ display: 'block', color: 'var(--text-dark)' }}>
                              {item.name}
                            </strong>
                            <span
                              style={{
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: 5,
                                fontSize: '0.86rem',
                                color: 'var(--sky-blue-deep)',
                                fontWeight: 600,
                              }}
                            >
                              <Archive size={13} />
                              {item.compartment || 'General area'}
                            </span>
                          </div>
                        </div>

                        <button
                          type="button"
                          className="btn btn-primary btn-card-sm"
                          onClick={() => handleFindItem(item)}
                        >
                          FIND ITEM
                        </button>
                      </div>
                    );
                  })}
                </div>
              </article>
            ))}
          </section>
        ) : (
          <section className="empty-state">
            <div className="empty-state-icon">
              <PackageOpen size={32} />
            </div>
            <h2>
              {items.length === 0
                ? 'No storage locations yet'
                : 'No matching locations found'}
            </h2>
            <p>
              {items.length === 0
                ? 'Add an item first and its storage location will appear here automatically.'
                : 'Try another search term or clear the location filter.'}
            </p>
            {items.length === 0 ? (
              <Link to="/add-item" className="btn btn-primary">
                <PlusCircle size={18} />
                Add Items
              </Link>
            ) : (
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => setQuery('')}
              >
                Clear Filter
              </button>
            )}
          </section>
        )}
      </main>
    </div>
  );
}
