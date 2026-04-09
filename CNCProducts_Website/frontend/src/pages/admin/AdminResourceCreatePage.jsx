import { useEffect, useState } from 'react';
import { ArrowLeft, Upload } from 'lucide-react';
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { adminService } from '../../services/adminService';
import { adminSchemas, getInitialForm } from '../../utils/adminSchemas';

export default function AdminResourceCreatePage() {
  const { resource } = useParams();
  const navigate = useNavigate();
  const { role } = useAuth();
  const schema = adminSchemas[resource];

  const [form, setForm] = useState(schema ? getInitialForm(schema) : {});
  const [saving, setSaving] = useState(false);
  const [loadingOptions, setLoadingOptions] = useState(false);
  const [error, setError] = useState('');
  const [selectOptions, setSelectOptions] = useState({ categories: [] });
  const isCustomerResource = schema?.endpoint === 'customers';

  useEffect(() => {
    if (!schema) {
      navigate('/admin', { replace: true });
      return;
    }
    setForm(getInitialForm(schema));
    setError('');
  }, [navigate, schema]);

  useEffect(() => {
    if (!schema) {
      return;
    }

    async function loadSelectOptions() {
      if (!schema.fields.some((field) => field.optionsSource === 'categories')) {
        return;
      }

      setLoadingOptions(true);
      try {
        const categories = await adminService.listResource('categories');
        setSelectOptions({ categories });
      } catch (requestError) {
        setError(requestError.response?.data?.message || 'Unable to load form options');
      } finally {
        setLoadingOptions(false);
      }
    }

    loadSelectOptions();
  }, [schema]);

  if (schema?.adminOnly && role !== 'ADMIN') {
    return <Navigate to="/admin" replace />;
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

  async function handleSubmit(event) {
    event.preventDefault();
    setSaving(true);
    setError('');

    try {
      const payload = schema.serialize ? schema.serialize(form) : form;
      await adminService.createResource(schema.endpoint, payload);
      navigate(`/admin/${resource}`);
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Unable to create content');
    } finally {
      setSaving(false);
    }
  }

  if (!schema) {
    return null;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-ember">{schema.title}</p>
          <h1 className="mt-2 font-display text-4xl font-semibold text-ink">{isCustomerResource ? 'Add new customer' : 'Add new item'}</h1>
        </div>
        <Link
          to={`/admin/${resource}`}
          className="inline-flex items-center gap-2 rounded-full border border-slate-300 px-4 py-2 text-xs font-bold uppercase tracking-[0.14em] text-steel"
        >
          <ArrowLeft size={14} /> Back to list
        </Link>
      </div>

      <div className="rounded-[2rem] border border-slate-200 bg-slate-50 p-6">
        {loadingOptions ? (
          <p className="text-sm font-semibold uppercase tracking-[0.14em] text-steel">Loading form options...</p>
        ) : null}

        <form onSubmit={handleSubmit} className="space-y-5">
          {isCustomerResource ? (
            <div className="space-y-5">
              <div className="rounded-2xl border border-slate-200 bg-white p-5">
                <p className="text-xs font-bold uppercase tracking-[0.14em] text-ember">Customer Information</p>
                <div className="mt-4 grid gap-4 md:grid-cols-2">
                  <div>
                    <label className="admin-label">Name</label>
                    <input
                      type="text"
                      className="admin-input"
                      value={form.name ?? ''}
                      onChange={(event) => setForm((previous) => ({ ...previous, name: event.target.value }))}
                      placeholder="Enter full name"
                    />
                  </div>
                  <div>
                    <label className="admin-label">Email</label>
                    <input
                      type="email"
                      className="admin-input"
                      value={form.email ?? ''}
                      onChange={(event) => setForm((previous) => ({ ...previous, email: event.target.value }))}
                      placeholder="name@company.com"
                    />
                  </div>
                </div>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-5">
                <p className="text-xs font-bold uppercase tracking-[0.14em] text-ember">Business Details</p>
                <div className="mt-4 grid gap-4 md:grid-cols-2">
                  <div>
                    <label className="admin-label">Company</label>
                    <input
                      type="text"
                      className="admin-input"
                      value={form.company ?? ''}
                      onChange={(event) => setForm((previous) => ({ ...previous, company: event.target.value }))}
                      placeholder="Company name"
                    />
                  </div>
                  <div>
                    <label className="admin-label">Phone</label>
                    <input
                      type="text"
                      className="admin-input"
                      value={form.phone ?? ''}
                      onChange={(event) => setForm((previous) => ({ ...previous, phone: event.target.value }))}
                      placeholder="+1 555 000 0000"
                    />
                  </div>
                </div>
              </div>
            </div>
          ) : (
            schema.fields.map((field) => (
              <div key={field.name}>
                <label className="admin-label">{field.label}</label>
                {field.type === 'textarea' ? (
                  <textarea
                    className="admin-textarea"
                    value={form[field.name] ?? ''}
                    onChange={(event) => setForm((previous) => ({ ...previous, [field.name]: event.target.value }))}
                  />
                ) : null}

                {field.type === 'select' ? (
                  <select
                    className="admin-select"
                    value={form[field.name] ?? ''}
                    onChange={(event) => setForm((previous) => ({ ...previous, [field.name]: event.target.value }))}
                  >
                    <option value="">Select an option</option>
                    {fieldOptions(field).map((option) => (
                      <option key={option.value} value={option.value}>{option.label}</option>
                    ))}
                  </select>
                ) : null}

                {field.type === 'datetime-local' ? (
                  <input
                    type="datetime-local"
                    className="admin-input"
                    value={form[field.name] ?? ''}
                    onChange={(event) => setForm((previous) => ({ ...previous, [field.name]: event.target.value }))}
                  />
                ) : null}

                {field.type === 'number' ? (
                  <input
                    type="number"
                    className="admin-input"
                    value={form[field.name] ?? ''}
                    onChange={(event) => setForm((previous) => ({ ...previous, [field.name]: event.target.value }))}
                  />
                ) : null}

                {['text', 'password'].includes(field.type) ? (
                  <input
                    type={field.type}
                    className="admin-input"
                    value={form[field.name] ?? ''}
                    onChange={(event) => setForm((previous) => ({ ...previous, [field.name]: event.target.value }))}
                  />
                ) : null}

                {field.type === 'image' ? (
                  <div className="space-y-3">
                    <input
                      type="text"
                      className="admin-input"
                      value={form[field.name] ?? ''}
                      onChange={(event) => setForm((previous) => ({ ...previous, [field.name]: event.target.value }))}
                    />
                    <label className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-ink px-4 py-2 text-xs font-bold uppercase tracking-[0.18em] text-ink">
                      <Upload size={14} /> Upload image
                      <input
                        type="file"
                        className="hidden"
                        accept="image/*"
                        onChange={(event) => handleUpload(field.name, event.target.files?.[0])}
                      />
                    </label>
                  </div>
                ) : null}

                {field.helper ? <p className="mt-2 text-xs text-steel">{field.helper}</p> : null}
              </div>
            ))
          )}

          {error ? <p className="text-sm text-red-600">{error}</p> : null}

          <div className="flex flex-wrap gap-3">
            <button disabled={saving} className="rounded-full bg-ink px-6 py-3 text-sm font-bold uppercase tracking-[0.18em] text-white">
              {saving ? 'Saving...' : 'Create Item'}
            </button>
            <button
              type="button"
              disabled={saving}
              onClick={() => setForm(getInitialForm(schema))}
              className="rounded-full border border-slate-300 px-6 py-3 text-sm font-bold uppercase tracking-[0.18em] text-steel"
            >
              Reset
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
