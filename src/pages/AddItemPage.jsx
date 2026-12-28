import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Save,
  ImagePlus,
  Trash2,
  AlertCircle,
  CheckCircle2,
  Package,
  ArrowLeft,
  Eye,
  Lightbulb,
} from 'lucide-react';
import AppNavbar from '../components/AppNavbar';
import PageHeader from '../components/PageHeader';
import ItemCard from '../components/ItemCard';
import { ITEM_CATEGORIES } from '../data/categories';
import { readImageAsDataUrl } from '../utils/imageUpload';
import { loadItems, logActivity, saveItems } from '../utils/storage';

function getTodayIso() {
  return new Date().toISOString().split('T')[0];
}

function createEmptyForm() {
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
 * Page 3 (Add Items): Proportional 12-column form layout (8 cols form + 4 cols live preview
 * & tips) so users clearly understand how saved items and locations appear later.
 */
export default function AddItemPage({ user, onLogout }) {
  const navigate = useNavigate();
  const [form, setForm] = useState(() => createEmptyForm());
  const [imageUrlInput, setImageUrlInput] = useState('');
  const [error, setError] = useState('');
  const [savedItemName, setSavedItemName] = useState('');

  const handleChange = (field) => (event) => {
    setForm((prev) => ({ ...prev, [field]: event.target.value }));
    if (error) setError('');
    if (savedItemName) setSavedItemName('');
  };

  const handleFileUpload = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await readImageAsDataUrl(file);
      setForm((prev) => ({ ...prev, image: dataUrl }));
      setImageUrlInput('');
      setError('');
    } catch (err) {
      setError(err.message);
    }
  };

  const handleApplyImageUrl = () => {
    const trimmed = imageUrlInput.trim();
    if (!trimmed) return;
    setForm((prev) => ({ ...prev, image: trimmed }));
    setError('');
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    setError('');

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

    const newItem = {
      id: `item-${Date.now()}`,
      name: form.name.trim(),
      category: form.category,
      description: form.description.trim(),
      location: form.location.trim(),
      compartment: form.compartment.trim(),
      storageDate: form.storageDate || getTodayIso(),
      notes: form.notes.trim(),
      image: form.image || '',
      createdAt: new Date().toISOString(),
    };

    const existing = loadItems(user?.email);
    saveItems([newItem, ...existing], user?.email);
    logActivity(user?.email, {
      action: 'Added',
      itemName: newItem.name,
      location: newItem.location,
      compartment: newItem.compartment,
      category: newItem.category,
    });

    setSavedItemName(newItem.name);
    setForm(createEmptyForm());
    setImageUrlInput('');
  };

  const previewItem = useMemo(
    () => ({
      id: 'preview',
      name: form.name.trim() || 'Item name preview',
      category: form.category || 'keys',
      description: form.description.trim(),
      location: form.location.trim() || 'Storage location preview',
      compartment: form.compartment.trim(),
      storageDate: form.storageDate || getTodayIso(),
      notes: form.notes.trim(),
      image: form.image || '',
    }),
    [form]
  );

  return (
    <div className="dashboard-page">
      <AppNavbar user={user} onLogout={onLogout} />

      <main className="dashboard-container">
        <PageHeader
          eyebrow="Inventory Entry"
          title="Add New Item"
          description="Save an item with its category, optional photo, and exact storage spot."
          actions={
            <Link to="/my-items" className="btn btn-secondary">
              <Package size={16} aria-hidden="true" />
              <span>View My Items</span>
            </Link>
          }
        />

        <div className="grid-12">
          <section className="add-item-card col-span-8">
            <form className="login-form" onSubmit={handleSubmit} noValidate>
              {error && (
                <div className="form-error" role="alert">
                  <AlertCircle size={17} style={{ flexShrink: 0 }} aria-hidden="true" />
                  <span>{error}</span>
                </div>
              )}

              {savedItemName && (
                <div
                  className="form-success-msg"
                  role="status"
                  style={{ justifyContent: 'space-between', flexWrap: 'wrap' }}
                >
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                    <CheckCircle2
                      size={17}
                      color="#0284C7"
                      style={{ flexShrink: 0 }}
                      aria-hidden="true"
                    />
                    <span>
                      <strong>{savedItemName}</strong> saved successfully.
                    </span>
                  </span>
                  <button
                    type="button"
                    className="link-btn"
                    onClick={() => navigate('/my-items')}
                  >
                    Open My Items →
                  </button>
                </div>
              )}

              {/* Section 1: Item Information */}
              <div className="form-section">
                <div className="form-section-header">
                  <h2 className="form-section-title">1. Item Information</h2>
                  <p className="form-section-desc">
                    Required fields are marked with <span className="required-star">*</span>.
                  </p>
                </div>

                <div className="form-grid-2">
                  <div className="form-group">
                    <label className="form-label" htmlFor="add-name">
                      Item Name <span className="required-star">*</span>
                    </label>
                    <input
                      id="add-name"
                      type="text"
                      className="form-input"
                      placeholder="e.g., Spare Car Keys, Passport"
                      value={form.name}
                      onChange={handleChange('name')}
                      autoFocus
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label" htmlFor="add-category">
                      Item Category <span className="required-star">*</span>
                    </label>
                    <select
                      id="add-category"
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

                <div className="form-grid-2">
                  <div className="form-group">
                    <label className="form-label" htmlFor="add-description">
                      Item Description
                    </label>
                    <input
                      id="add-description"
                      type="text"
                      className="form-input"
                      placeholder="Color, brand, or brief note (optional)"
                      value={form.description}
                      onChange={handleChange('description')}
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label" htmlFor="add-date">
                      Date Stored
                    </label>
                    <input
                      id="add-date"
                      type="date"
                      className="form-input"
                      value={form.storageDate}
                      onChange={handleChange('storageDate')}
                    />
                  </div>
                </div>
              </div>

              {/* Section 2: Item Photo */}
              <div className="form-section">
                <div className="form-section-header">
                  <h2 className="form-section-title">2. Item Photo (Optional)</h2>
                  <p className="form-section-desc">
                    Upload an image from your device or paste an image link.
                  </p>
                </div>

                <div className="image-upload-box">
                  <div className="image-upload-controls">
                    <label
                      htmlFor="add-image-file"
                      className="btn btn-secondary btn-card-sm"
                      style={{ cursor: 'pointer' }}
                    >
                      <ImagePlus size={15} aria-hidden="true" />
                      <span>{form.image ? 'Change Photo' : 'Upload Photo'}</span>
                    </label>
                    <input
                      id="add-image-file"
                      type="file"
                      accept="image/*"
                      style={{ display: 'none' }}
                      onChange={handleFileUpload}
                    />

                    <div className="image-url-row">
                      <input
                        type="url"
                        className="form-input"
                        style={{ minHeight: 36, padding: '6px 11px', fontSize: '0.86rem' }}
                        placeholder="Or paste image URL..."
                        value={imageUrlInput}
                        onChange={(e) => setImageUrlInput(e.target.value)}
                        aria-label="Paste image URL"
                      />
                      <button
                        type="button"
                        className="btn btn-secondary btn-card-sm"
                        onClick={handleApplyImageUrl}
                      >
                        Use URL
                      </button>
                    </div>

                    {form.image && (
                      <button
                        type="button"
                        className="btn btn-danger-outline btn-card-sm"
                        onClick={() => {
                          setForm((prev) => ({ ...prev, image: '' }));
                          setImageUrlInput('');
                        }}
                      >
                        <Trash2 size={14} aria-hidden="true" />
                        <span>Remove</span>
                      </button>
                    )}
                  </div>

                  {form.image && (
                    <div className="image-preview-wrap">
                      <img
                        src={form.image}
                        alt="Uploaded item preview"
                        className="image-preview-img"
                      />
                      <span className="form-hint">
                        Photo attached and ready to save with this item.
                      </span>
                    </div>
                  )}
                </div>
              </div>

              {/* Section 3: Storage Location & Notes */}
              <div className="form-section">
                <div className="form-section-header">
                  <h2 className="form-section-title">3. Storage Location &amp; Notes</h2>
                  <p className="form-section-desc">
                    Describe the room or place clearly so anyone can locate it fast.
                  </p>
                </div>

                <div className="form-grid-2">
                  <div className="form-group">
                    <label className="form-label" htmlFor="add-location">
                      Storage Location <span className="required-star">*</span>
                    </label>
                    <input
                      id="add-location"
                      type="text"
                      className="form-input"
                      placeholder="e.g., Bedroom Wardrobe, Study Desk"
                      value={form.location}
                      onChange={handleChange('location')}
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label" htmlFor="add-compartment">
                      Locker / Cupboard / Drawer Details
                    </label>
                    <input
                      id="add-compartment"
                      type="text"
                      className="form-input"
                      placeholder="e.g., Top shelf, Blue folder (optional)"
                      value={form.compartment}
                      onChange={handleChange('compartment')}
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="add-notes">
                    Additional Notes
                  </label>
                  <textarea
                    id="add-notes"
                    className="form-textarea"
                    placeholder="Any extra reminder for later (optional)"
                    value={form.notes}
                    onChange={handleChange('notes')}
                  />
                </div>
              </div>

              <div className="form-actions-bar">
                <button type="submit" className="btn btn-primary">
                  <Save size={16} aria-hidden="true" />
                  <span>Save Item</span>
                </button>
                <Link to="/" className="btn btn-secondary">
                  <ArrowLeft size={16} aria-hidden="true" />
                  <span>Back to Home</span>
                </Link>
              </div>
            </form>
          </section>

          {/* Right Live Preview & Quick Tips Column */}
          <aside className="add-preview-aside col-span-4" aria-label="Live item preview">
            <div className="aside-card">
              <div className="aside-card-title">
                <Eye size={16} color="#0284C7" aria-hidden="true" />
                <span>Live Card Preview</span>
              </div>
              <ItemCard item={previewItem} previewOnly />
            </div>

            <div className="aside-card">
              <div className="aside-card-title">
                <Lightbulb size={16} color="#0284C7" aria-hidden="true" />
                <span>Tips for Fast Retrieval</span>
              </div>
              <ul className="tips-list">
                <li>Use consistent room names (e.g., Bedroom, Study Room) to group items neatly in Storage Locations.</li>
                <li>Add cupboard or drawer details when storing small items inside larger furniture.</li>
                <li>Optional notes and photos help distinguish similar keys, chargers, or folders.</li>
              </ul>
            </div>
          </aside>
        </div>
      </main>
    </div>
  );
}
