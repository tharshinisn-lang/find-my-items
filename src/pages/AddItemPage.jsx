import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  PlusCircle,
  Save,
  ImagePlus,
  Trash2,
  AlertCircle,
  CheckCircle2,
  Package,
} from 'lucide-react';
import AppNavbar from '../components/AppNavbar';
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
 * Page 2 (Add Items): Dedicated form to add new belongings with name,
 * optional image upload/URL, category, storage location, compartment, date, and notes.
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

  return (
    <div className="dashboard-page">
      <AppNavbar user={user} onLogout={onLogout} />

      <main className="dashboard-container">
        <section className="dashboard-header-card">
          <div className="dashboard-header-text">
            <h1>Add New Item</h1>
            <p>
              Save your item&apos;s name, optional photo, category, and exact
              storage location so you can find it anytime.
            </p>
          </div>

          <Link to="/my-items" className="btn btn-secondary">
            <Package size={17} />
            Go to My Items
          </Link>
        </section>

        <section className="add-item-card">
          <form className="login-form" onSubmit={handleSubmit} noValidate>
            {error && (
              <div className="form-error" role="alert">
                <AlertCircle size={17} />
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
                  <CheckCircle2 size={18} color="#0284C7" />
                  <strong>{savedItemName}</strong> saved successfully!
                </span>
                <button
                  type="button"
                  className="link-btn"
                  onClick={() => navigate('/my-items')}
                >
                  View in My Items →
                </button>
              </div>
            )}

            <div className="form-grid-2">
              <div className="form-group">
                <label className="form-label" htmlFor="add-name">
                  Item Name <span className="required-star">*</span>
                </label>
                <input
                  id="add-name"
                  type="text"
                  className="form-input"
                  placeholder="Enter item name"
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

            <div className="form-group">
              <label className="form-label" htmlFor="add-image-file">
                Item Image (Optional)
              </label>
              <div className="image-upload-box">
                <div className="image-upload-controls">
                  <label
                    htmlFor="add-image-file"
                    className="btn btn-secondary btn-card-sm"
                    style={{ cursor: 'pointer' }}
                  >
                    <ImagePlus size={16} />
                    {form.image ? 'Change Image' : 'Upload Photo'}
                  </label>
                  <input
                    id="add-image-file"
                    type="file"
                    accept="image/*"
                    style={{ display: 'none' }}
                    onChange={handleFileUpload}
                  />

                  <div style={{ display: 'flex', gap: 8, flex: 1, minWidth: 220 }}>
                    <input
                      type="url"
                      className="form-input"
                      style={{ padding: '8px 12px', fontSize: '0.9rem' }}
                      placeholder="Or paste image URL..."
                      value={imageUrlInput}
                      onChange={(e) => setImageUrlInput(e.target.value)}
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
                      <Trash2 size={15} />
                      Remove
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
                    <span style={{ fontSize: '0.88rem', color: 'var(--text-muted)' }}>
                      Image ready to save with your item.
                    </span>
                  </div>
                )}
              </div>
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
                  placeholder="Enter storage location"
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
                  placeholder="Enter locker, cupboard, or drawer (optional)"
                  value={form.compartment}
                  onChange={handleChange('compartment')}
                />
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
                  placeholder="Short description (optional)"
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

            <div className="form-group">
              <label className="form-label" htmlFor="add-notes">
                Additional Notes
              </label>
              <textarea
                id="add-notes"
                className="form-textarea"
                placeholder="Any extra reminder (optional)"
                value={form.notes}
                onChange={handleChange('notes')}
              />
            </div>

            <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', paddingTop: 4 }}>
              <button type="submit" className="btn btn-primary">
                <Save size={18} />
                Save Item
              </button>
              <Link to="/" className="btn btn-secondary">
                <PlusCircle size={17} />
                Back to Home
              </Link>
            </div>
          </form>
        </section>
      </main>
    </div>
  );
}
