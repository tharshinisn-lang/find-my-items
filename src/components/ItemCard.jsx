import { MapPin, Archive, Calendar, Pencil, Trash2, Search } from 'lucide-react';
import { getCategoryMeta } from '../data/categories';

/**
 * Equal-height SaaS item card displaying category, optional photo, storage location,
 * optional notes, and Find Item / Edit / Delete actions (or live preview mode).
 */
export default function ItemCard({
  item,
  onEdit,
  onDelete,
  onFind,
  previewOnly = false,
}) {
  const category = getCategoryMeta(item.category);
  const CategoryIcon = category.icon;

  return (
    <article className="item-card">
      <div className="item-card-header">
        <span className="item-category-badge">
          <CategoryIcon size={14} aria-hidden="true" />
          {category.label}
        </span>

        {item.storageDate && (
          <span className="item-date-tag" title="Date stored">
            <Calendar size={13} aria-hidden="true" />
            {item.storageDate}
          </span>
        )}
      </div>

      {item.image && (
        <img src={item.image} alt={item.name || 'Item preview'} className="item-card-thumb" />
      )}

      <div>
        <h3 className="item-card-title">{item.name}</h3>
        {item.description && <p className="item-card-desc">{item.description}</p>}
      </div>

      <div className="item-location-box">
        <div className="item-location-row">
          <MapPin size={15} color="#0284C7" aria-hidden="true" />
          <span>{item.location}</span>
        </div>
        {item.compartment && (
          <div className="item-location-sub">
            <Archive size={14} aria-hidden="true" />
            <span>{item.compartment}</span>
          </div>
        )}
      </div>

      {item.notes && <p className="item-notes-preview">Notes: {item.notes}</p>}

      {!previewOnly && (
        <div className="item-card-actions">
          <button
            type="button"
            className="btn btn-primary"
            style={{ width: '100%' }}
            onClick={() => onFind(item)}
            title="Confirm and view full location details"
          >
            <Search size={16} aria-hidden="true" />
            <span>Find Item</span>
          </button>

          <div className="item-card-secondary-actions">
            <button
              type="button"
              className="btn btn-secondary btn-card-sm"
              onClick={() => onEdit(item)}
              title="Edit item details or storage location"
            >
              <Pencil size={14} aria-hidden="true" />
              <span>Edit</span>
            </button>
            <button
              type="button"
              className="btn btn-danger-outline btn-card-sm"
              onClick={() => onDelete(item)}
              title="Delete this item"
            >
              <Trash2 size={14} aria-hidden="true" />
              <span>Delete</span>
            </button>
          </div>
        </div>
      )}
    </article>
  );
}
