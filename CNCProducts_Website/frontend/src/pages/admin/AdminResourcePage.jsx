import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Upload } from 'lucide-react';
import { adminService } from '../../services/adminService';
import { adminNavigation, adminSchemas, getInitialForm } from '../../utils/adminSchemas';

function normalizeListResponse(schema, response) {
  return schema.paginated ? response.content : response;
}

export default function AdminResourcePage() {
  const navigate = useNavigate();
  const { resource } = useParams();
  const schema = adminSchemas[resource];
  const [items, setItems] = useState([]);
  const [form, setForm] = useState(schema ? getInitialForm(schema) : {});
  const [selectedId, setSelectedId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [selectOptions, setSelectOptions] = useState({ categories: [] });

  useEffect(() => {
    if (!schema) {
      navigate('/admin', { replace: true });
      return;
    }
    setForm(getInitialForm(schema));
    setSelectedId(null);
  }, [schema, navigate]);

  useEffect(() => {
    if (!schema) {
      return;
    }

    async function loadData() {
      setLoading(true);
      setError('');
      try {
        const requests = [adminService.listResource(schema.endpoint, schema.paginated ? { page: 0, size: 50 } : {})];
        if (schema.fields.some((field) => field.optionsSource === 'categories')) {
          requests.push(adminService.listResource('categories'));
        }
        const [listResponse, categories = []] = await Promise.all(requests);
        setItems(normalizeListResponse(schema, listResponse));
        setSelectOptions({ categories });
      } catch (requestError) {
        setError(requestError.response?.data?.message || 'Unable to load content');
      } finally {
        setLoading(false);
      }
    }

    loadData();
  }, [schema]);

  if (!schema) {
    return null;
  }

  function beginCreate() {
    setSelectedId(null);
    setForm(getInitialForm(schema));
    setError('');
  }

  function beginEdit(item) {
    const deserialized = schema.deserialize ? schema.deserialize(item) : item;
    setSelectedId(item.id);
    setForm({ ...getInitialForm(schema), ...deserialized, password: '' });
    setError('');
  }

  async function refresh() {
    const response = await adminService.listResource(schema.endpoint, schema.paginated ? { page: 0, size: 50 } : {});
    setItems(normalizeListResponse(schema, response));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setSaving(true);
    setError('');
    try {
      const payload = schema.serialize ? schema.serialize(form) : form;
      if (selectedId) {
        await adminService.updateResource(schema.endpoint, selectedId, payload);
      } else {
        await adminService.createResource(schema.endpoint, payload);
      }
      await refresh();
      beginCreate();
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Unable to save content');
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id) {
    try {
      await adminService.deleteResource(schema.endpoint, id);
      await refresh();
      if (selectedId === id) {
        beginCreate();
      }
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Unable to delete content');
    }
  }

  async function handleUpload(fieldName, file) {
    if (!file) {
      return;
    }
    try {
      const path = await adminService.uploadFile(file);
      setForm((previous) => ({ ...previous, [fieldName]: path }));
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Upload failed');
    }
  }

  function fieldOptions(field) {
    if (field.options) {
      return field.options;
    }
    if (field.optionsSource === 'categories') {
      return selectOptions.categories.map((category) => ({ value: String(category.id), label: category.name }));
    }
    return [];
  }

  return (
    <div className="grid gap-8 xl:grid-cols-[0.95fr_1.05fr]">
      <div>
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-ember">Content Manager</p>
            <h1 className="mt-3 font-display text-4xl font-semibold text-ink">{schema.title}</h1>
          </div>
          <button onClick={beginCreate} className="rounded-full border border-ink px-5 py-2 text-xs font-bold uppercase tracking-[0.18em] text-ink">
            New Item
          </button>
        </div>

        {loading ? (
          <p className="mt-8 text-sm font-semibold uppercase tracking-[0.16em] text-steel">Loading items...</p>
        ) : (
          <div className="mt-8 space-y-4">
            {items.map((item) => (
              <article key={item.id} className={`rounded-[1.75rem] border p-5 transition ${selectedId === item.id ? 'border-ink bg-slate-50' : 'border-slate-200 bg-white'}`}>
                <button className="w-full text-left" onClick={() => beginEdit(item)}>
                  <p className="font-display text-2xl font-semibold text-ink">{item.title || item.name || item.question || item.username || item.email}</p>
                  <p className="mt-2 text-sm leading-7 text-steel">{item.slug || item.shortDescription || item.summary || item.address || item.role || item.excerpt}</p>
                </button>
                <button onClick={() => handleDelete(item.id)} className="mt-4 text-sm font-bold uppercase tracking-[0.18em] text-red-600">
                  Delete
                </button>
              </article>
            ))}
            {items.length === 0 && <p className="text-steel">No items found.</p>}
          </div>
        )}
      </div>

      <div className="rounded-[2rem] border border-slate-200 bg-slate-50 p-6">
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-ember">{selectedId ? 'Edit' : 'Create'}</p>
        <h2 className="mt-3 font-display text-3xl font-semibold text-ink">{selectedId ? 'Update item' : 'Add new item'}</h2>
        <form onSubmit={handleSubmit} className="mt-8 space-y-5">
          {schema.fields.map((field) => (
            <div key={field.name}>
              <label className="admin-label">{field.label}</label>
              {field.type === 'textarea' && (
                <textarea className="admin-textarea" value={form[field.name] ?? ''} onChange={(event) => setForm({ ...form, [field.name]: event.target.value })} />
              )}
              {field.type === 'select' && (
                <select className="admin-select" value={form[field.name] ?? ''} onChange={(event) => setForm({ ...form, [field.name]: event.target.value })}>
                  <option value="">Select an option</option>
                  {fieldOptions(field).map((option) => (
                    <option key={option.value} value={option.value}>{option.label}</option>
                  ))}
                </select>
              )}
              {field.type === 'datetime-local' && (
                <input type="datetime-local" className="admin-input" value={form[field.name] ?? ''} onChange={(event) => setForm({ ...form, [field.name]: event.target.value })} />
              )}
              {field.type === 'number' && (
                <input type="number" className="admin-input" value={form[field.name] ?? ''} onChange={(event) => setForm({ ...form, [field.name]: event.target.value })} />
              )}
              {['text', 'password'].includes(field.type) && (
                <input type={field.type} className="admin-input" value={form[field.name] ?? ''} onChange={(event) => setForm({ ...form, [field.name]: event.target.value })} />
              )}
              {field.type === 'image' && (
                <div className="space-y-3">
                  <input type="text" className="admin-input" value={form[field.name] ?? ''} onChange={(event) => setForm({ ...form, [field.name]: event.target.value })} />
                  <label className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-ink px-4 py-2 text-xs font-bold uppercase tracking-[0.18em] text-ink">
                    <Upload size={14} /> Upload image
                    <input type="file" className="hidden" accept="image/*" onChange={(event) => handleUpload(field.name, event.target.files?.[0])} />
                  </label>
                </div>
              )}
              {field.helper && <p className="mt-2 text-xs text-steel">{field.helper}</p>}
            </div>
          ))}

          {error && <p className="text-sm text-red-600">{error}</p>}

          <div className="flex flex-wrap gap-3">
            <button disabled={saving} className="rounded-full bg-ink px-6 py-3 text-sm font-bold uppercase tracking-[0.18em] text-white">
              {saving ? 'Saving...' : selectedId ? 'Update Item' : 'Create Item'}
            </button>
            <button type="button" onClick={beginCreate} className="rounded-full border border-slate-300 px-6 py-3 text-sm font-bold uppercase tracking-[0.18em] text-steel">
              Reset
            </button>
          </div>
        </form>

        <div className="mt-10 border-t border-slate-200 pt-6">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-steel">Quick Navigation</p>
          <div className="mt-4 flex flex-wrap gap-2">
            {adminNavigation.map((item) => (
              <button key={item.key} onClick={() => navigate(`/admin/${item.key}`)} className="rounded-full border border-slate-300 px-4 py-2 text-xs font-bold uppercase tracking-[0.18em] text-steel">
                {item.label}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
