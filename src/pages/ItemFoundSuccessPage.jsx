import { useMemo, useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import {
  CheckCircle2,
  Sparkles,
  MapPin,
  Archive,
  Calendar,
  FileText,
  Tag,
  AlignLeft,
  ArrowLeft,
  Search,
  Trash2,
} from 'lucide-react';
import ConfettiCanvas from '../components/ConfettiCanvas';
import DeleteConfirmModal from '../components/DeleteConfirmModal';
import { getCategoryMeta } from '../data/categories';
import { deleteItemById, getItemById, logActivity } from '../utils/storage';

/**
 * Page 3: Grand Item Found Success Page.
 * Displays sky-blue & white confetti, glowing 3D success emblem, dynamic item details,
 * and BACK TO DASHBOARD, FIND ANOTHER ITEM, and confirmed DELETE ITEM actions.
 */
export default function ItemFoundSuccessPage({ user }) {
  const { id } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const [showDeleteModal, setShowDeleteModal] = useState(false);

  const item = useMemo(() => {
    // Prefer up-to-date storage entry if present, falling back to route state
    if (id) {
      const stored = getItemById(id, user?.email);
      if (stored) return stored;
    }
    if (location.state?.item) return location.state.item;
    return null;
  }, [location.state, id, user?.email]);

  if (!item) {
    return (
      <main className="success-page">
        <section className="success-card">
          <h2>Item Not Found</h2>
          <p className="success-subtext">
            We could not find this item in your saved list. Please return to your
            dashboard to view or search your items.
          </p>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => navigate('/my-items')}
          >
            <ArrowLeft size={18} />
            BACK TO MY ITEMS
          </button>
        </section>
      </main>
    );
  }

  const category = getCategoryMeta(item.category);
  const CategoryIcon = category.icon;

  const handleConfirmDelete = (targetId) => {
    deleteItemById(targetId, user?.email);
    logActivity(user?.email, {
      action: 'Deleted',
      itemName: item.name,
      location: item.location,
      compartment: item.compartment,
      category: item.category,
    });
    setShowDeleteModal(false);
    navigate('/my-items');
  };

  return (
    <main className="success-page">
      <div className="success-aura" aria-hidden="true" />
      <ConfettiCanvas />

      <section className="success-card">
        <div className="success-icon-wrap">
          <div className="success-icon-circle" aria-hidden="true">
            <CheckCircle2 size={56} strokeWidth={2.2} />
          </div>
          <span className="success-sparkle-badge" aria-hidden="true">
            <Sparkles size={18} />
          </span>
        </div>

        <div className="success-heading-group">
          <h1 className="success-headline">YES! YOU FOUND IT!</h1>
          <p className="success-subtext">
            Mission Completed – Your Item Has Been Successfully Found!
          </p>
        </div>

        {/* Dynamic Selected Item Details Card */}
        <div className="success-item-showcase">
          <div className="success-item-top">
            <span className="item-category-badge">
              <CategoryIcon size={15} />
              {category.label}
            </span>
          </div>

          {item.image && (
            <img
              src={item.image}
              alt={item.name}
              className="success-item-thumb"
            />
          )}

          <h2 className="success-item-title">{item.name}</h2>

          <div className="success-details-grid">
            <div className="success-detail-box">
              <span className="success-detail-label">
                <Tag size={14} />
                Item Category
              </span>
              <span className="success-detail-value">{category.label}</span>
            </div>

            <div className="success-detail-box">
              <span className="success-detail-label">
                <Calendar size={14} />
                Date Stored
              </span>
              <span className="success-detail-value">
                {item.storageDate || 'Not specified'}
              </span>
            </div>

            <div className="success-detail-box">
              <span className="success-detail-label">
                <MapPin size={14} />
                Original Storage Location
              </span>
              <span className="success-detail-value">{item.location}</span>
            </div>

            <div className="success-detail-box">
              <span className="success-detail-label">
                <Archive size={14} />
                Locker / Cupboard / Drawer
              </span>
              <span className="success-detail-value">
                {item.compartment || 'Not specified'}
              </span>
            </div>
          </div>

          <div className="success-extra-info">
            <div className="success-info-row">
              <AlignLeft size={16} color="#0284C7" style={{ marginTop: 3, flexShrink: 0 }} />
              <span>
                <strong>Item Description:</strong>{' '}
                {item.description || 'No description provided.'}
              </span>
            </div>

            {item.notes && (
              <div className="success-info-row">
                <FileText size={16} color="#0284C7" style={{ marginTop: 3, flexShrink: 0 }} />
                <span>
                  <strong>Additional Notes:</strong> {item.notes}
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="success-actions">
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => navigate('/')}
          >
            <ArrowLeft size={17} />
            BACK TO HOME
          </button>

          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => navigate('/my-items', { state: { focusSearch: true } })}
          >
            <Search size={17} />
            FIND ANOTHER ITEM
          </button>

          <button
            type="button"
            className="btn btn-danger-outline"
            onClick={() => setShowDeleteModal(true)}
          >
            <Trash2 size={17} />
            DELETE ITEM
          </button>
        </div>
      </section>

      <DeleteConfirmModal
        item={showDeleteModal ? item : null}
        onCancel={() => setShowDeleteModal(false)}
        onConfirm={handleConfirmDelete}
      />
    </main>
  );
}
