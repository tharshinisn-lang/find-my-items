import { MapPin, Archive, Calendar, Pencil, Trash2, Search } from 'lucide-react';
import { getCategoryMeta } from '../data/categories';

/**
 * Clean white item card with sky-blue 3D border, optional item photo,
 * Edit/Delete actions, and FIND ITEM button.
 */
export default function ItemCard({ item, onEdit, onDelete, onFind }) {
  const category = getCategoryMeta(item.category);
  const CategoryIcon = category.icon;

  return (
    <article className="item-card">
      <div className="item-card-header">
        <span className="item-category-badge">
          <CategoryIcon size={15} />
          {category.label}
        </span>

        {item.storageDate && (
          <span className="item-date-tag">
            <Calendar size={14} />
            {item.storageDate}
          </span>
        )}
      </div>

      {item.image && (
        <img src={item.image} alt={item.name} className="item-card-thumb" />
      )}

      <div>
        <h3 className="item-card-title">{item.name}</h3>
        {item.description && <p className="item-card-desc">{item.description}</p>}
      </div>

      <div className="item-location-box">
        <div className="item-location-row">
          <MapPin size={16} color="#0284C7" />
          <span>{item.location}</span>
        </div>
        {item.compartment && (
          <div className="item-location-sub">
            <Archive size={15} />
            <span>{item.compartment}</span>
          </div>
        )}
      </div>

      {item.notes && <p className="item-notes-preview">Notes: {item.notes}</p>}

      <div className="item-card-actions">
        <button
          type="button"
          className="btn btn-primary"
          style={{ width: '100%' }}
          onClick={() => onFind(item)}
        >
          <Search size={17} />
          FIND ITEM
        </button>

        <div className="item-card-secondary-actions">
          <button
            type="button"
            className="btn btn-secondary btn-card-sm"
            onClick={() => onEdit(item)}
          >
            <Pencil size={15} />
            Edit
          </button>
          <button
            type="button"
            className="btn btn-danger-outline btn-card-sm"
            onClick={() => onDelete(item)}
          >
            <Trash2 size={15} />
            Delete
          </button>
        </div>
      </div>
    </article>
  );
}
