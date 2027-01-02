import { useEffect, useState } from 'react';
import { AlertCircle, AlertTriangle, MapPin, Trash2, X } from 'lucide-react';

/**
 * Confirmation dialog before permanently removing a saved item.
 */
export default function DeleteConfirmModal({ item, onCancel, onConfirm }) {
  const [isDeleting, setIsDeleting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    setIsDeleting(false);
    setError('');
  }, [item]);

  useEffect(() => {
    if (!item) return undefined;
    const handleKeyDown = (event) => {
      if (event.key === 'Escape' && !isDeleting) onCancel();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [item, onCancel, isDeleting]);

  if (!item) return null;

  const handleConfirmClick = async () => {
    if (isDeleting) return;
    setIsDeleting(true);
    setError('');
    try {
      await onConfirm(item.id);
    } catch (err) {
      setError(err?.message || 'Could not delete item.');
      setIsDeleting(false);
    }
  };

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="delete-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget && !isDeleting) onCancel();
      }}
    >
      <div className="modal-card" style={{ maxWidth: 440 }}>
        <div className="modal-header">
          <h2 id="delete-modal-title">
            <AlertTriangle size={19} color="#dc2626" />
            Delete Item
          </h2>
          <button
            type="button"
            className="modal-close-btn"
            onClick={onCancel}
            disabled={isDeleting}
            aria-label="Close modal"
          >
            <X size={17} />
          </button>
        </div>

        <div className="modal-body">
          {error && (
            <div className="form-error" role="alert">
              <AlertCircle size={17} style={{ flexShrink: 0 }} />
              <span>{error}</span>
            </div>
          )}

          <p style={{ color: 'var(--text-muted)', fontSize: '0.93rem' }}>
            Are you sure you want to permanently remove this saved item? This action
            cannot be undone.
          </p>

          <div className="delete-item-preview">
            <strong style={{ color: 'var(--text-dark)', fontSize: '0.96rem' }}>
              {item.name}
            </strong>
            {item.location && (
              <span
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 5,
                  fontSize: '0.84rem',
                  color: 'var(--text-muted)',
                }}
              >
                <MapPin size={13} color="#0284C7" />
                {item.location}
                {item.compartment ? ` · ${item.compartment}` : ''}
              </span>
            )}
          </div>
        </div>

        <div className="modal-footer">
          <button
            type="button"
            className="btn btn-secondary"
            onClick={onCancel}
            disabled={isDeleting}
          >
            Cancel
          </button>
          <button
            type="button"
            className="btn btn-danger"
            onClick={handleConfirmClick}
            disabled={isDeleting}
          >
            <Trash2 size={15} />
            <span>{isDeleting ? 'Deleting...' : 'Delete Item'}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
