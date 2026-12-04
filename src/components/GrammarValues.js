import React, { useCallback, useEffect, useState } from 'react';
import { Eye, Pencil, RefreshCw, X } from 'lucide-react';
import api from '../services/api';
import ActionIconButton from './ActionIconButton';

const emptyForm = {
  languageId: '',
  grammarCategoryId: '',
  name: '',
  displayName: '',
  description: '',
  displayOrder: 1,
  isActive: true,
};

function GrammarValues() {
  const [values, setValues] = useState([]);
  const [languages, setLanguages] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editingValue, setEditingValue] = useState(null);
  const [formData, setFormData] = useState(emptyForm);
  const [selectedValue, setSelectedValue] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);

  const fetchValues = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const response = await api.get('/admin/grammar-values');
      setValues(Array.isArray(response.data) ? response.data : []);
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to load grammar values.');
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchCategories = useCallback(async () => {
    try {
      const response = await api.get('/admin/grammar-categories');
      setCategories(Array.isArray(response.data) ? response.data : []);
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to load grammar categories.');
    }
  }, []);

  const fetchLanguages = useCallback(async () => {
    try {
      const response = await api.get('/admin/languages');
      setLanguages(Array.isArray(response.data) ? response.data : []);
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to load languages.');
    }
  }, []);

  useEffect(() => {
    fetchValues();
    fetchCategories();
    fetchLanguages();
  }, [fetchValues, fetchCategories, fetchLanguages]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError('');

    try {
      const payload = {
          grammarCategoryId: Number(formData.grammarCategoryId),
        name: formData.name.trim(),
        displayName: formData.displayName.trim(),
        description: formData.description.trim(),
        displayOrder: Number(formData.displayOrder) || 1,
        isActive: formData.isActive,
      };

      if (editingValue) {
        await api.patch(`/admin/grammar-values/${editingValue.id}`, payload);
      } else {
          await api.post('/admin/grammar-values', payload);
      }

      setFormData(emptyForm);
      setEditingValue(null);
      setShowForm(false);
      await fetchValues();
    } catch (err) {
      setError(err.response?.data?.message || err.message || `Failed to ${editingValue ? 'update' : 'create'} grammar value.`);
    } finally {
      setSaving(false);
    }
  };

  const viewValue = async (value) => {
    setDetailLoading(true);
    setError('');
    try {
      const response = await api.get(`/admin/grammar-values/${value.id}`);
      setSelectedValue(response.data);
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to load grammar value details.');
    } finally {
      setDetailLoading(false);
    }
  };

  const updateForm = (field, value) => {
    setFormData((current) => ({ ...current, [field]: value }));
  };

  const categoriesForLanguage = categories.filter((category) => (
    !formData.languageId || String(category.languageId) === String(formData.languageId)
  ));
  const normalizedSearchQuery = searchQuery.trim().toLocaleLowerCase();
  const filteredValues = values.filter((value) => [
    value.name,
    value.displayName,
    value.description,
    value.grammarCategoryName,
    value.languageName,
  ].some(field => String(field || '').toLocaleLowerCase().includes(normalizedSearchQuery)));

  const handleLanguageChange = (languageId) => {
    const matchingCategories = categories.filter((category) => String(category.languageId) === String(languageId));
    setFormData((current) => ({
      ...current,
      languageId,
      grammarCategoryId: matchingCategories.some((category) => String(category.id) === String(current.grammarCategoryId))
        ? current.grammarCategoryId
        : matchingCategories[0]?.id ? String(matchingCategories[0].id) : '',
    }));
  };

  const openCreateForm = () => {
    setEditingValue(null);
    const firstLanguageId = languages[0]?.id ? String(languages[0].id) : '';
    const firstCategory = categories.find((category) => String(category.languageId) === firstLanguageId);
    setFormData({ ...emptyForm, languageId: firstLanguageId, grammarCategoryId: firstCategory?.id ? String(firstCategory.id) : '' });
    setShowForm(true);
  };

  const openEditForm = (value) => {
    setEditingValue(value);
    const languageId = value.languageId ? String(value.languageId) : value.grammarCategory?.languageId ? String(value.grammarCategory.languageId) : '';
    setFormData({
      languageId,
      grammarCategoryId: value.grammarCategoryId ? String(value.grammarCategoryId) : '',
      name: value.name || '',
      displayName: value.displayName || '',
      description: value.description || '',
      displayOrder: value.displayOrder || 1,
      isActive: value.isActive !== false,
    });
    setShowForm(true);
  };

  return (
    <div className="languages-page grammar-values-page">
      <div className="languages-header">
        <div>
          <div className="languages-kicker">Grammar settings</div>
          <h1>Grammar values</h1>
          <p>Manage the learning values inside each grammar category.</p>
        </div>
        <button className="btn btn-primary" type="button" onClick={showForm ? () => setShowForm(false) : openCreateForm}>
          {showForm ? 'Close form' : '+ Add value'}
        </button>
      </div>

      {error && <div className="error-message">{error}</div>}

      {showForm && (
        <form className="language-form card" onSubmit={handleSubmit}>
          <div className="language-form-heading">
            <div>
              <h2>{editingValue ? 'Edit grammar value' : 'Add grammar value'}</h2>
              <p>{editingValue ? 'Update the category and details for this grammar value.' : 'Define a value for a grammar category.'}</p>
            </div>
          </div>
          <div className="language-form-grid">
            <label>Language
              <select value={formData.languageId} onChange={(event) => handleLanguageChange(event.target.value)} required>
                <option value="">Select language</option>
                {languages.map((language) => <option key={language.id} value={language.id}>{language.name} ({language.code})</option>)}
              </select>
            </label>
            <label>Grammar category
              <select value={formData.grammarCategoryId} onChange={(event) => updateForm('grammarCategoryId', event.target.value)} required disabled={!formData.languageId || !categoriesForLanguage.length}>
                <option value="">Select category</option>
                {categoriesForLanguage.map((category) => <option key={category.id} value={category.id}>{category.displayName || category.name}</option>)}
              </select>
              {editingValue && (
                <small className="grammar-value-selected-category">
                  Current API category: {editingValue.grammarCategoryName || editingValue.grammarCategoryId}
                  {editingValue.languageName ? ` - ${editingValue.languageName}` : ''}
                </small>
              )}
            </label>
            <label>Name<input value={formData.name} onChange={(event) => updateForm('name', event.target.value)} placeholder="Present Tense" required /></label>
            <label>Display name<input value={formData.displayName} onChange={(event) => updateForm('displayName', event.target.value)} placeholder="Present Tense" required /></label>
            <label>Display order<input type="number" min="1" value={formData.displayOrder} onChange={(event) => updateForm('displayOrder', event.target.value)} required /></label>
            <label className="language-form-wide">Description<textarea value={formData.description} onChange={(event) => updateForm('description', event.target.value)} placeholder="Example values for present tense grammar" rows="3" /></label>
          </div>
          <div className="language-toggles"><label><input type="checkbox" checked={formData.isActive} onChange={(event) => updateForm('isActive', event.target.checked)} /> Value active</label></div>
          <div className="language-form-actions">
            <button className="btn" type="button" onClick={() => setShowForm(false)}>Cancel</button>
            <button className="btn btn-primary" type="submit" disabled={saving || !formData.languageId || !formData.grammarCategoryId}>{saving ? 'Saving...' : editingValue ? 'Update value' : 'Save value'}</button>
          </div>
        </form>
      )}

      <div className="card languages-card">
        <div className="languages-card-heading">
          <div>
            <h2>Grammar values</h2>
            <p>
              {normalizedSearchQuery
                ? `${filteredValues.length} of ${values.length} values`
                : `${values.length} value${values.length === 1 ? '' : 's'} configured`}
            </p>
          </div>
          <ActionIconButton icon={RefreshCw} label="Refresh grammar values" onClick={fetchValues} disabled={loading} />
        </div>
        <label style={{ display: 'block', margin: '0 0 16px' }}>
          <span className="visually-hidden">Search grammar values</span>
          <input
            type="search"
            value={searchQuery}
            onChange={event => setSearchQuery(event.target.value)}
            placeholder="Search values by name, category, language, or description..."
            aria-label="Search grammar values"
            style={{ width: '100%', maxWidth: 480, padding: '10px 12px' }}
          />
        </label>
        {loading ? <div className="loading">Loading grammar values...</div> : values.length === 0 ? <div className="language-empty">No grammar values configured yet.</div> : filteredValues.length === 0 ? <div className="language-empty">No grammar values match your search.</div> : (
          <div className="languages-table-wrap">
            <table className="languages-table">
              <thead><tr><th>Order</th><th>Category</th><th>Language</th><th>Name</th><th>Description</th><th>Status</th><th>Actions</th></tr></thead>
              <tbody>{filteredValues.map((value) => (
                <tr key={value.id}>
                  <td>{value.displayOrder}</td>
                  <td><span className="language-code">{value.grammarCategoryName || value.grammarCategoryId}</span></td>
                  <td><strong>{value.languageName || value.languageId}</strong><small className="grammar-category-name">{value.languageCode || '—'}</small></td>
                  <td><strong>{value.displayName || value.name}</strong><small className="grammar-category-name">{value.name}</small></td>
                  <td>{value.description || '—'}</td>
                  <td><span className={`badge ${value.isActive ? 'badge-active' : 'badge-inactive'}`}>{value.isActive ? 'Active' : 'Inactive'}</span></td>
                  <td className="language-actions"><ActionIconButton icon={Pencil} label="Edit grammar value" className="action-icon-button-primary" onClick={() => openEditForm(value)} /><ActionIconButton icon={Eye} label="View grammar value details" onClick={() => viewValue(value)} /></td>
                </tr>
              ))}</tbody>
            </table>
          </div>
        )}
      </div>

      {(detailLoading || selectedValue) && (
        <div className="modal" onClick={() => !detailLoading && setSelectedValue(null)}>
          <div className="modal-content language-detail-modal" onClick={(event) => event.stopPropagation()}>
            {detailLoading ? <div className="loading">Loading value...</div> : (
              <>
                <div className="language-detail-heading"><div><div className="languages-kicker">Grammar value details</div><h2>{selectedValue.displayName || selectedValue.name}</h2></div><ActionIconButton icon={X} label="Close grammar value details" onClick={() => setSelectedValue(null)} /></div>
                <div className="language-detail-grid">
                  <div><span>Grammar category</span><strong>{selectedValue.grammarCategoryName || selectedValue.grammarCategoryId}</strong></div>
                  <div><span>Language</span><strong>{selectedValue.languageName || selectedValue.languageId}{selectedValue.languageCode ? ` (${selectedValue.languageCode})` : ''}</strong></div>
                  <div><span>Name</span><strong>{selectedValue.name}</strong></div>
                  <div><span>Display order</span><strong>{selectedValue.displayOrder}</strong></div>
                  <div><span>Status</span><strong>{selectedValue.isActive ? 'Active' : 'Inactive'}</strong></div>
                  <div className="language-detail-wide"><span>Description</span><p>{selectedValue.description || '—'}</p></div>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default GrammarValues;
