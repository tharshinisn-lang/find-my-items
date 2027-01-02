import { useEffect, useState } from 'react';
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
import {
  deleteUserItem,
  getFriendlyFirestoreError,
  getUserItemById,
  logUserActivity,
} from '../utils/firestoreService';

/**
 * Item Found Success Page: Displays dynamic item details fetched from Cloud Firestore
 * (with route state instant fallback), Back to Home, Find Another Item, and Delete actions.
 */
export default function ItemFoundSuccessPage({ user }) {
  const { id } = useParams();
  const location = useLocation();
  const navigate = useNavigate();

  const [item, setItem] = useState(() => location.state?.item || null);
  const [loading, setLoading] = useState(() => Boolean(id && !location.state?.item));
  const [showDeleteModal, setShowDeleteModal] = useState(false);

  useEffect(() => {
    let active = true;
    if (!id || !user?.uid) {
      setLoading(false);
      return undefined;
    }

    getUserItemById(user.uid, id)
      .then((stored) => {
        if (!active) return;
        if (stored) {
          setItem(stored);
        } else if (!location.state?.item) {
          setItem(null);
        }
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [id, user?.uid, location.state]);

  if (loading) {
    return (
      <main className="success-page">
        <section className="success-card">
          <h2>Loading Item Details...</h2>
          <p className="success-subtext">
            Retrieving your item details from Cloud Firestore.
          </p>
        </section>
      </main>
    );
  }

  if (!item) {
    return (
      <main className="success-page">
        <section className="success-card">
          <h2>Item Not Found</h2>
          <p className="success-subtext">
            We could not find this item in your saved list. Return to My Items to
            search your stored belongings.
          </p>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => navigate('/my-items')}
          >
            <ArrowLeft size={16} />
            Back to My Items
          </button>
        </section>
      </main>
    );
  }

  const category = getCategoryMeta(item.category);
  const CategoryIcon = category.icon;

  const handleConfirmDelete = async (targetId) => {
    try {
      await deleteUserItem(user?.uid, targetId);
      await logUserActivity(user?.uid, {
        action: 'Deleted',
        itemName: item.name,
        location: item.location,
        compartment: item.compartment,
        category: item.category,
      });
      setShowDeleteModal(false);
      navigate('/my-items');
    } catch (error) {
      throw new Error(getFriendlyFirestoreError(error));
    }
  };

  return (
    <main className="success-page">
      <div className="success-aura" aria-hidden="true" />
      <ConfettiCanvas />

      <section className="success-card">
        <div className="success-icon-wrap">
          <div className="success-icon-circle" aria-hidden="true">
            <CheckCircle2 size={44} strokeWidth={2.1} />
          </div>
          <span className="success-sparkle-badge" aria-hidden="true">
            <Sparkles size={15} />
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
              <CategoryIcon size={14} />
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
                <Tag size={13} />
                Item Category
              </span>
              <span className="success-detail-value">{category.label}</span>
            </div>

            <div className="success-detail-box">
              <span className="success-detail-label">
                <Calendar size={13} />
                Date Stored
              </span>
              <span className="success-detail-value">
                {item.storageDate || 'Not specified'}
              </span>
            </div>

            <div className="success-detail-box">
              <span className="success-detail-label">
                <MapPin size={13} />
                Original Storage Location
              </span>
              <span className="success-detail-value">{item.location}</span>
            </div>

            <div className="success-detail-box">
              <span className="success-detail-label">
                <Archive size={13} />
                Locker / Cupboard / Drawer
              </span>
              <span className="success-detail-value">
                {item.compartment || 'Not specified'}
              </span>
            </div>
          </div>

          <div className="success-extra-info">
            <div className="success-info-row">
              <AlignLeft size={15} color="#0284C7" style={{ marginTop: 3, flexShrink: 0 }} />
              <span>
                <strong>Item Description:</strong>{' '}
                {item.description || 'No description provided.'}
              </span>
            </div>

            {item.notes && (
              <div className="success-info-row">
                <FileText size={15} color="#0284C7" style={{ marginTop: 3, flexShrink: 0 }} />
                <span>
                  <strong>Additional Notes:</strong> {item.notes}
                </span>
              </div>
            )}
          </div>
        </div>

        <div className="success-actions">
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => navigate('/')}
          >
            <ArrowLeft size={16} />
            Back to Home
          </button>

          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => navigate('/my-items', { state: { focusSearch: true } })}
          >
            <Search size={16} />
            Find Another Item
          </button>

          <button
            type="button"
            className="btn btn-danger-outline"
            onClick={() => setShowDeleteModal(true)}
          >
            <Trash2 size={16} />
            Delete Item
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
