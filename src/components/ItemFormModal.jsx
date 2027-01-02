import { useEffect, useState } from 'react';
import { X, PlusCircle, Save, AlertCircle, ImagePlus, Trash2 } from 'lucide-react';
import { ITEM_CATEGORIES } from '../data/categories';
import { readImageAsDataUrl } from '../utils/imageUpload';

function getTodayIso() {
  return new Date().toISOString().split('T')[0];
}

function buildInitialState(initialItem) {
  if (initialItem) {
    return {
      name: initialItem.name || '',
      category: initialItem.category || 'keys',
      description: initialItem.description || '',
      location: initialItem.location || '',
      compartment: initialItem.compartment || '',
      storageDate: initialItem.storageDate || getTodayIso(),
      notes: initialItem.notes || '',
      image: initialItem.image || '',
    };
  }

  return {
    name: '',
    category: 'keys',
    description: '',
    location: '',
    compartment: '',
    storageDate: getTodayIso(),
    notes: '',
    image: '',
  };
}

/**
 * Add / Edit Item modal form supporting optional image upload and clean validation.
 */
export default function ItemFormModal({ isOpen, initialItem, onClose, onSave }) {
  const [form, setForm] = useState(() => buildInitialState(initialItem));
  const [error, setError] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setForm(buildInitialState(initialItem));
      setError('');
      setIsSaving(false);
    }
  }, [isOpen, initialItem]);

  useEffect(() => {
    if (!isOpen) return undefined;
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const isEditing = Boolean(initialItem);

  const handleChange = (field) => (event) => {
    setForm((prev) => ({ ...prev, [field]: event.target.value }));
    if (error) setError('');
  };

  const handleImageUpload = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await readImageAsDataUrl(file);
      setForm((prev) => ({ ...prev, image: dataUrl }));
      setError('');
    } catch (err) {
      setError(err.message);
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (isSaving) return;

    if (!form.name.trim()) {
      setError('Please enter an Item Name.');
      return;
    }
    if (!form.category) {
      setError('Please select an Item Category.');
      return;
    }
    if (!form.location.trim()) {
      setError('Please enter the Storage Location.');
      return;
    }

    setIsSaving(true);
    setError('');
    try {
      await onSave({
        ...initialItem,
        id: initialItem?.id || '',
        name: form.name.trim(),
        category: form.category,
        description: form.description.trim(),
        location: form.location.trim(),
        compartment: form.compartment.trim(),
        storageDate: form.storageDate || getTodayIso(),
        notes: form.notes.trim(),
        image: form.image || '',
        createdAt: initialItem?.createdAt || new Date().toISOString(),
      });
    } catch (err) {
      setError(err?.message || 'Could not save item changes.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="item-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal-card">
        <div className="modal-header">
          <h2 id="item-modal-title">
            {isEditing ? (
              <Save size={21} color="#0284C7" />
            ) : (
              <PlusCircle size={21} color="#0284C7" />
            )}
            {isEditing ? 'Edit Item' : 'Add New Item'}
          </h2>
          <button
            type="button"
            className="modal-close-btn"
            onClick={onClose}
            aria-label="Close form"
          >
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate>
          <div className="modal-body">
            {error && (
              <div className="form-error" role="alert">
                <AlertCircle size={17} />
                <span>{error}</span>
              </div>
            )}

            <div className="form-grid-2">
              <div className="form-group">
                <label className="form-label" htmlFor="item-name">
                  Item Name <span className="required-star">*</span>
                </label>
                <input
                  id="item-name"
                  type="text"
                  className="form-input"
                  placeholder="Enter item name"
                  value={form.name}
                  onChange={handleChange('name')}
                  autoFocus
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="item-category">
                  Item Category <span className="required-star">*</span>
                </label>
                <select
                  id="item-category"
                  className="form-select"
                  value={form.category}
                  onChange={handleChange('category')}
                >
                  {ITEM_CATEGORIES.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="modal-item-image">
                Item Image (Optional)
              </label>
              <div className="image-upload-box">
                <div className="image-upload-controls">
                  <label
                    htmlFor="modal-item-image"
                    className="btn btn-secondary btn-card-sm"
                    style={{ cursor: 'pointer' }}
                  >
                    <ImagePlus size={16} />
                    {form.image ? 'Change Image' : 'Upload Image'}
                  </label>
                  <input
                    id="modal-item-image"
                    type="file"
                    accept="image/*"
                    style={{ display: 'none' }}
                    onChange={handleImageUpload}
                  />
                  {form.image && (
                    <button
                      type="button"
                      className="btn btn-danger-outline btn-card-sm"
                      onClick={() => setForm((prev) => ({ ...prev, image: '' }))}
                    >
                      <Trash2 size={15} />
                      Remove
                    </button>
                  )}
                </div>

                {form.image && (
                  <div className="image-preview-wrap">
                    <img
                      src={form.image}
                      alt="Item preview"
                      className="image-preview-img"
                    />
                  </div>
                )}
              </div>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="item-description">
                Item Description
              </label>
              <input
                id="item-description"
                type="text"
                className="form-input"
                placeholder="Enter a short description (optional)"
                value={form.description}
                onChange={handleChange('description')}
              />
            </div>

            <div className="form-grid-2">
              <div className="form-group">
                <label className="form-label" htmlFor="item-location">
                  Storage Location <span className="required-star">*</span>
                </label>
                <input
                  id="item-location"
                  type="text"
                  className="form-input"
                  placeholder="Enter storage location"
                  value={form.location}
                  onChange={handleChange('location')}
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="item-compartment">
                  Locker / Cupboard / Drawer Details
                </label>
                <input
                  id="item-compartment"
                  type="text"
                  className="form-input"
                  placeholder="Enter locker, cupboard, or drawer (optional)"
                  value={form.compartment}
                  onChange={handleChange('compartment')}
                />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="item-date">
                Date Stored
              </label>
              <input
                id="item-date"
                type="date"
                className="form-input"
                value={form.storageDate}
                onChange={handleChange('storageDate')}
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="item-notes">
                Additional Notes
              </label>
              <textarea
                id="item-notes"
                className="form-textarea"
                placeholder="Enter any extra notes (optional)"
                value={form.notes}
                onChange={handleChange('notes')}
              />
            </div>
          </div>

          <div className="modal-footer">
            <button
              type="button"
              className="btn btn-secondary"
              onClick={onClose}
              disabled={isSaving}
            >
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={isSaving}>
              <Save size={17} />
              {isSaving ? 'Saving...' : isEditing ? 'Save Changes' : 'Save Item'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
