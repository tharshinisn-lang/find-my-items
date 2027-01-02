import { useEffect } from 'react';
import {
  Check,
  X,
  Package,
  MapPin,
  Calendar,
  Archive,
  Trash2,
} from 'lucide-react';
import { getCategoryMeta } from '../data/categories';

function formatAddedDate(item) {
  const raw = item?.createdAt || item?.storageDate;
  if (!raw) return 'Not specified';
  try {
    const parsed = new Date(raw);
    if (Number.isNaN(parsed.getTime())) return String(raw);
    if (String(raw).length <= 10) {
      return parsed.toLocaleDateString(undefined, { dateStyle: 'medium' });
    }
    return parsed.toLocaleString(undefined, {
      dateStyle: 'medium',
      timeStyle: 'short',
    });
  } catch {
    return String(raw);
  }
}

/**
 * Centered "Item Found!" celebration modal matching the clean SaaS UI/UX mockup:
 * green checkmark burst, item thumbnail/category preview, details list,
 * and Delete Item / Close actions.
 */
export default function ItemFoundModal({ item, onClose, onRequestDelete }) {
  useEffect(() => {
    if (!item) return undefined;
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [item, onClose]);

  if (!item) return null;

  const category = getCategoryMeta(item.category);
  const CategoryIcon = category.icon;

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="found-modal-heading"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="found-modal-card">
        <button
          type="button"
          className="found-modal-close"
          onClick={onClose}
          aria-label="Close modal"
        >
          <X size={19} />
        </button>

        <div className="found-check-burst" aria-hidden="true">
          <svg
            className="found-burst-rays"
            width="114"
            height="78"
            viewBox="0 0 114 78"
            fill="none"
          >
            <line x1="14" y1="22" x2="24" y2="28" stroke="#1D7AFC" strokeWidth="3" strokeLinecap="round" />
            <line x1="9" y1="40" x2="20" y2="40" stroke="#38BDF8" strokeWidth="3" strokeLinecap="round" />
            <line x1="15" y1="57" x2="24" y2="51" stroke="#1D7AFC" strokeWidth="3" strokeLinecap="round" />
            <line x1="100" y1="22" x2="90" y2="28" stroke="#1D7AFC" strokeWidth="3" strokeLinecap="round" />
            <line x1="105" y1="40" x2="94" y2="40" stroke="#38BDF8" strokeWidth="3" strokeLinecap="round" />
            <line x1="99" y1="57" x2="90" y2="51" stroke="#1D7AFC" strokeWidth="3" strokeLinecap="round" />
          </svg>
          <div className="found-check-circle">
            <Check size={34} strokeWidth={3} />
          </div>
        </div>

        <div>
          <h2 id="found-modal-heading" className="found-modal-title">
            Item Found!
          </h2>
          <p className="found-modal-subtitle">Here are the details:</p>
        </div>

        <div className="found-details-panel">
          <div className="found-item-thumb-box">
            {item.image ? (
              <img src={item.image} alt={item.name} />
            ) : (
              <CategoryIcon size={38} color="#1D7AFC" aria-hidden="true" />
            )}
          </div>

          <div className="found-details-list">
            <div className="found-detail-row">
              <span className="found-detail-icon" aria-hidden="true">
                <Package size={14} />
              </span>
              <div className="found-detail-text">
                <span className="found-detail-label">Item Name</span>
                <span className="found-detail-value">{item.name}</span>
              </div>
            </div>

            <div className="found-detail-row">
              <span className="found-detail-icon" aria-hidden="true">
                <MapPin size={14} />
              </span>
              <div className="found-detail-text">
                <span className="found-detail-label">Location</span>
                <span className="found-detail-value">
                  {item.location}
                  {item.compartment ? ` (${item.compartment})` : ''}
                </span>
              </div>
            </div>

            <div className="found-detail-row">
              <span className="found-detail-icon" aria-hidden="true">
                <Calendar size={14} />
              </span>
              <div className="found-detail-text">
                <span className="found-detail-label">Added On</span>
                <span className="found-detail-value">{formatAddedDate(item)}</span>
              </div>
            </div>
          </div>
        </div>

        {(item.description || item.notes || item.compartment) && (
          <div className="found-extra-notes">
            {item.compartment && (
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 4 }}>
                <Archive size={13} color="#1D7AFC" aria-hidden="true" />
                <span>
                  <strong>Details:</strong> {item.compartment}
                </span>
              </div>
            )}
            {item.description && (
              <div style={{ marginBottom: item.notes ? 4 : 0 }}>
                <strong>Description:</strong> {item.description}
              </div>
            )}
            {item.notes && (
              <div>
                <strong>Notes:</strong> {item.notes}
              </div>
            )}
          </div>
        )}

        <div className="found-modal-actions">
          <button
            type="button"
            className="btn btn-primary btn-pill"
            onClick={() => onRequestDelete(item)}
          >
            <Trash2 size={15} aria-hidden="true" />
            <span>Delete Item</span>
          </button>

          <button
            type="button"
            className="btn btn-secondary btn-pill"
            onClick={onClose}
          >
            <span>Close</span>
          </button>
        </div>
      </div>
    </div>
  );
}
