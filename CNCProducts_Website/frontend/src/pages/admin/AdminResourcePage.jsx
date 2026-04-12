import { useEffect, useMemo, useState } from 'react';
import { Navigate, useNavigate, useParams } from 'react-router-dom';
import { Eye, Mail, MessageCircle, Pencil, Power, Trash2, Upload } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { adminService } from '../../services/adminService';
import { adminSchemas, getInitialForm } from '../../utils/adminSchemas';

const SECTIONED_RESOURCE_LAYOUTS = {
  services: [
    { title: 'Service Basics', fields: ['title', 'slug', 'showInNavigation', 'navigationOrder'] },
    { title: 'Content', fields: ['shortDescription', 'description'] },
    { title: 'Media And SEO', fields: ['imageUrl', 'metaTitle', 'metaDescription'] },
  ],
  categories: [
    { title: 'Category Details', fields: ['name', 'slug'] },
  ],
  'portfolio-items': [
    { title: 'Portfolio Basics', fields: ['title', 'slug', 'coverImageUrl'] },
    { title: 'Project Story', fields: ['challengeSummary', 'solutionSummary', 'description'] },
    { title: 'SEO And Gallery', fields: ['metaTitle', 'metaDescription', 'imagesJson'] },
  ],
  clients: [
    { title: 'Client Profile', fields: ['name', 'slug'] },
    { title: 'Brand And Website', fields: ['logoUrl', 'websiteUrl', 'summary'] },
  ],
  pages: [
    { title: 'Page Basics', fields: ['title', 'slug', 'navigationSection', 'showInNavigation', 'navigationOrder'] },
    { title: 'Visual And SEO', fields: ['heroImageUrl', 'metaTitle', 'metaDescription'] },
    { title: 'Page Content', fields: ['content'] },
  ],
  'contact-types': [
    { title: 'Contact Type', fields: ['name', 'code', 'description'] },
    { title: 'Status And Order', fields: ['active', 'displayOrder'] },
  ],
  contacts: [
    { title: 'Contact Info', fields: ['email', 'phone', 'address'] },
    { title: 'Support Details', fields: ['workingHours', 'mapEmbedUrl'] },
  ],
  users: [
    { title: 'User Access', fields: ['username', 'password', 'role'] },
  ],
  'blog-posts': [
    { title: 'Post Basics', fields: ['title', 'slug', 'publishedAt', 'categoryId'] },
    { title: 'Content', fields: ['excerpt', 'content'] },
    { title: 'Media And SEO', fields: ['coverImageUrl', 'metaTitle', 'metaDescription'] },
  ],
  qa: [
    { title: 'Q&A Content', fields: ['question', 'answer'] },
    { title: 'Display', fields: ['displayOrder'] },
  ],
};

const SECTIONED_VIEW_ENDPOINTS = new Set(['services', 'categories', 'portfolio-items', 'clients', 'pages', 'contact-types', 'contacts', 'users', 'blog-posts', 'qa']);

const ADD_LABEL_BY_RESOURCE = {
  services: 'Add service',
  categories: 'Add category',
  'portfolio-items': 'Add portfolio',
  clients: 'Add client',
  pages: 'Add page',
  'contact-types': 'Add contact type',
  contacts: 'Add contact',
  users: 'Add user',
  'blog-posts': 'Add blog post',
  qa: 'Add Q&A',
  customers: 'Add customer',
};

function normalizeListResponse(schema, response) {
  return schema.paginated ? (response.content || []) : response;
}

function formatValue(value) {
  if (value === null || value === undefined || value === '') {
    return 'N/A';
  }
  if (typeof value === 'boolean') {
    return value ? 'Yes' : 'No';
  }
  if (typeof value === 'object') {
    return JSON.stringify(value);
  }
  return String(value);
}

function toDateLabel(value) {
  if (!value) {
    return 'N/A';
  }
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? String(value) : date.toLocaleString();
}

function shorten(value, max = 140) {
  const text = String(value || '');
  if (text.length <= max) {
    return text;
  }
  return `${text.slice(0, max - 1)}...`;
}

function toTitleLabel(value) {
  return String(value || '')
    .replace(/([a-z0-9])([A-Z])/g, '$1 $2')
    .replace(/[_-]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/^./, (char) => char.toUpperCase());
}

function normalizePhoneForChat(phone) {
  const raw = String(phone || '').trim();
  if (!raw) {
    return '';
  }
  const keepPlus = raw.startsWith('+');
  const digits = raw.replace(/\D/g, '');
  return keepPlus ? `+${digits}` : digits;
}

function buildCustomerCareLink(customer) {
  const phone = normalizePhoneForChat(customer?.phone);
  const greetingName = customer?.name || 'Customer';
  const message = encodeURIComponent(`Hello ${greetingName}, this is E-CNC customer care.`);
  if (phone) {
    const chatPhone = phone.replace(/^\+/, '');
    return `https://wa.me/${chatPhone}?text=${message}`;
  }
  const q = encodeURIComponent(customer?.email || customer?.name || '');
  return `/admin/contact-submissions?q=${q}`;
}

export default function AdminResourcePage() {
  const navigate = useNavigate();
  const { resource } = useParams();
  const { role } = useAuth();
  const schema = adminSchemas[resource];

  const [items, setItems] = useState([]);
  const [form, setForm] = useState(schema ? getInitialForm(schema) : {});
  const [selectedId, setSelectedId] = useState(null);
  const [viewingItem, setViewingItem] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [selectOptions, setSelectOptions] = useState({ categories: [] });
  const [searchTerm, setSearchTerm] = useState('');
  const [listFilter, setListFilter] = useState('all');
  const [dateFilter, setDateFilter] = useState('all');
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [deleteConfirm, setDeleteConfirm] = useState(null); // { id, label }
  const [deletingItemId, setDeletingItemId] = useState(null);
  const [customerEmailModal, setCustomerEmailModal] = useState(null); // { id, name, email, subject, message, html, preview }
  const [sendingCustomerEmail, setSendingCustomerEmail] = useState(false);
  const [customerEmailSuccess, setCustomerEmailSuccess] = useState('');

  useEffect(() => {
    if (!schema) {
      navigate('/admin', { replace: true });
      return;
    }
    setForm(getInitialForm(schema));
    setSelectedId(null);
    setViewingItem(null);
    setSearchTerm('');
    setListFilter('all');
    setDateFilter('all');
    setCurrentPage(1);
  }, [schema, navigate]);

  if (schema?.adminOnly && role !== 'ADMIN') {
    return <Navigate to="/admin" replace />;
  }

  useEffect(() => {
    if (!schema) {
      return;
    }

    async function loadData() {
      setLoading(true);
      setError('');
      try {
        const requests = [adminService.listResource(schema.endpoint, schema.paginated ? { page: 0, size: 200 } : {})];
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

  const filteredItems = useMemo(() => {
    const keyword = searchTerm.trim().toLowerCase();
    const now = Date.now();

    return items.filter((item) => {
      if (listFilter !== 'all' && schema?.listFilter?.field) {
        if (String(item[schema.listFilter.field] ?? '').toLowerCase() !== String(listFilter).toLowerCase()) {
          return false;
        }
      }

      if (dateFilter !== 'all') {
        const updatedAt = item.updatedAt ? new Date(item.updatedAt).getTime() : null;
        if (!updatedAt || Number.isNaN(updatedAt)) {
          return false;
        }
        if (dateFilter === '7d' && now - updatedAt > 7 * 24 * 60 * 60 * 1000) {
          return false;
        }
        if (dateFilter === '30d' && now - updatedAt > 30 * 24 * 60 * 60 * 1000) {
          return false;
        }
      }

      if (!keyword) {
        return true;
      }

      const searchFields = schema?.searchFields || Object.keys(item);
      return searchFields.some((field) => String(item[field] ?? '').toLowerCase().includes(keyword));
    });
  }, [dateFilter, items, listFilter, schema, searchTerm]);

  const totalPages = Math.max(1, Math.ceil(filteredItems.length / pageSize));
  const pagedItems = filteredItems.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  useEffect(() => {
    if (currentPage > totalPages) {
      setCurrentPage(totalPages);
    }
  }, [currentPage, totalPages]);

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
    setViewingItem(null);
    setError('');
  }

  function beginView(item) {
    setSelectedId(null);
    setViewingItem(item);
  }

  async function refresh() {
    const response = await adminService.listResource(schema.endpoint, schema.paginated ? { page: 0, size: 200 } : {});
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
    setDeletingItemId(id);
    try {
      await adminService.deleteResource(schema.endpoint, id);
      await refresh();
      if (selectedId === id) {
        beginCreate();
      }
      if (viewingItem?.id === id) {
        setViewingItem(null);
      }
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Unable to delete content');
    } finally {
      setDeletingItemId(null);
    }
  }

  async function handleToggleActive(id) {
    try {
      await adminService.toggleResourceActive(schema.endpoint, id);
      await refresh();
      if (viewingItem?.id === id) {
        setViewingItem((current) => current ? { ...current, active: !current.active } : current);
      }
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Unable to update active status');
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

  function openCustomerEmailModal(customer) {
    setError('');
    setCustomerEmailSuccess('');
    setCustomerEmailModal({
      id: customer.id,
      name: customer.name || 'Customer',
      email: customer.email || '',
      subject: `Re: Your request at E-CNC`,
      message: `Hello ${customer.name || 'Customer'},\n\nThank you for being with E-CNC. We would like to follow up with you regarding your request.\n\nBest regards,\nE-CNC Team`,
      html: false,
      preview: false,
    });
  }

  async function handleSendCustomerEmail() {
    if (!customerEmailModal) {
      return;
    }
    if (!customerEmailModal.subject.trim() || !customerEmailModal.message.trim()) {
      setError('Email subject and message are required');
      return;
    }

    setSendingCustomerEmail(true);
    setError('');
    setCustomerEmailSuccess('');
    try {
      await adminService.sendCustomerEmail(customerEmailModal.id, {
        subject: customerEmailModal.subject.trim(),
        message: customerEmailModal.message,
        html: Boolean(customerEmailModal.html),
      });
      setCustomerEmailSuccess(`Email sent to ${customerEmailModal.email}`);
      setCustomerEmailModal(null);
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Unable to send customer email');
    } finally {
      setSendingCustomerEmail(false);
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

  function renderFormField(field) {
    return (
      <>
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
      </>
    );
  }

  const listTitleField = schema.listTitleField || ['title', 'name', 'question', 'username', 'email'].find((key) => items.some((it) => it[key]));
  const listSubtitleField = schema.listSubtitleField || ['slug', 'shortDescription', 'summary', 'address', 'role', 'excerpt'].find((key) => items.some((it) => it[key]));
  const isBlogPostList = schema.endpoint === 'blog-posts';
  const isQaList = schema.endpoint === 'qa';
  const isCustomerResource = schema.endpoint === 'customers';
  const isCustomerList = isCustomerResource;
  const isInlineInteractionResource = isBlogPostList || isQaList;
  const sectionLayout = SECTIONED_RESOURCE_LAYOUTS[schema.endpoint] || null;
  const useSectionedView = SECTIONED_VIEW_ENDPOINTS.has(schema.endpoint);
  const isRowListView = isBlogPostList || isQaList || isCustomerList;
  const canDelete = role === 'ADMIN';
  const canToggleActive = !schema.noActiveToggle;
  const addButtonLabel = ADD_LABEL_BY_RESOURCE[resource] || `Add ${String(schema.title || 'item').toLowerCase()}`;
  const fieldByName = Object.fromEntries(schema.fields.map((field) => [field.name, field]));
  const declaredSectionFieldNames = new Set((sectionLayout || []).flatMap((section) => section.fields));
  const additionalFields = schema.fields.filter((field) => !declaredSectionFieldNames.has(field.name));
  const mergedSectionLayout = sectionLayout
    ? [
      ...sectionLayout,
      ...(additionalFields.length > 0 ? [{ title: 'Additional Information', fields: additionalFields.map((field) => field.name) }] : []),
    ]
    : null;

  return (
    <div className="space-y-8">
      {deleteConfirm && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
          onClick={() => (deletingItemId ? null : setDeleteConfirm(null))}
        >
          <div
            className="w-full max-w-md rounded-[1.75rem] border border-slate-200 bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="border-b border-slate-100 px-6 py-4">
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-red-600">Confirm delete</p>
              <p className="mt-2 text-sm leading-6 text-steel">
                Are you sure you want to delete this record ({deleteConfirm.label})?
                This action cannot be undone.
              </p>
            </div>
            <div className="flex justify-end gap-3 px-6 py-4">
              <button
                type="button"
                onClick={() => setDeleteConfirm(null)}
                disabled={Boolean(deletingItemId)}
                className="rounded-full border border-slate-300 px-4 py-2 text-xs font-bold uppercase tracking-[0.12em] text-steel disabled:opacity-60"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={async () => {
                  await handleDelete(deleteConfirm.id);
                  setDeleteConfirm(null);
                }}
                disabled={Boolean(deletingItemId)}
                className="rounded-full bg-red-600 px-4 py-2 text-xs font-bold uppercase tracking-[0.12em] text-white disabled:opacity-60"
              >
                {deletingItemId ? 'Deleting...' : 'Delete'}
              </button>
            </div>
          </div>
        </div>
      )}

      {customerEmailModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
          onClick={() => (sendingCustomerEmail ? null : setCustomerEmailModal(null))}
        >
          <div
            className="w-full max-w-3xl rounded-[1.75rem] border border-slate-200 bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3 border-b border-slate-100 px-6 py-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.16em] text-ember">Send email to customer</p>
                <p className="mt-1 text-sm text-steel">To: {customerEmailModal.email || 'N/A'}</p>
              </div>
              <button
                type="button"
                onClick={() => setCustomerEmailModal(null)}
                disabled={sendingCustomerEmail}
                className="rounded-full border border-slate-300 px-4 py-1.5 text-xs font-bold uppercase tracking-[0.12em] text-steel disabled:opacity-60"
              >
                Close
              </button>
            </div>

            <div className="space-y-3 px-6 py-4">
              <label className="block text-[11px] font-semibold uppercase tracking-[0.1em] text-steel">Subject</label>
              <input
                type="text"
                value={customerEmailModal.subject}
                onChange={(event) => setCustomerEmailModal((current) => ({ ...current, subject: event.target.value }))}
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-ink"
                placeholder="Email subject"
              />

              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="text-[11px] font-semibold uppercase tracking-[0.1em] text-steel">Format:</span>
                  <button
                    type="button"
                    onClick={() => setCustomerEmailModal((current) => ({ ...current, html: false, preview: false }))}
                    className={`rounded-full px-3 py-1 text-[11px] font-bold uppercase tracking-[0.1em] ${!customerEmailModal.html ? 'bg-ink text-white' : 'border border-slate-300 bg-white text-steel'}`}
                  >
                    Plain text
                  </button>
                  <button
                    type="button"
                    onClick={() => setCustomerEmailModal((current) => ({ ...current, html: true }))}
                    className={`rounded-full px-3 py-1 text-[11px] font-bold uppercase tracking-[0.1em] ${customerEmailModal.html ? 'bg-ember text-white' : 'border border-slate-300 bg-white text-steel'}`}
                  >
                    HTML
                  </button>
                </div>

                {customerEmailModal.html && (
                  <button
                    type="button"
                    onClick={() => setCustomerEmailModal((current) => ({ ...current, preview: !current.preview }))}
                    className="text-[11px] font-bold uppercase tracking-[0.1em] text-ember underline"
                  >
                    {customerEmailModal.preview ? 'Edit source' : 'Preview email'}
                  </button>
                )}
              </div>

              {customerEmailModal.html && customerEmailModal.preview ? (
                <div className="rounded-xl border border-slate-200 bg-white overflow-auto" style={{ minHeight: '220px', maxHeight: '440px' }}>
                  <iframe
                    srcDoc={customerEmailModal.message}
                    title="Customer email preview"
                    sandbox="allow-same-origin"
                    className="w-full border-none"
                    style={{ minHeight: '220px', height: '440px' }}
                  />
                </div>
              ) : (
                <textarea
                  rows={customerEmailModal.html ? 14 : 8}
                  value={customerEmailModal.message}
                  onChange={(event) => setCustomerEmailModal((current) => ({ ...current, message: event.target.value }))}
                  className={`w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm leading-6 text-ink ${customerEmailModal.html ? 'font-mono' : ''}`}
                  placeholder={customerEmailModal.html ? 'Paste or type your HTML email here...' : 'Type your message...'}
                  spellCheck={!customerEmailModal.html}
                />
              )}
            </div>

            <div className="flex justify-end gap-3 border-t border-slate-100 px-6 py-4">
              <button
                type="button"
                onClick={() => setCustomerEmailModal(null)}
                disabled={sendingCustomerEmail}
                className="rounded-full border border-slate-300 px-5 py-2 text-xs font-bold uppercase tracking-[0.12em] text-steel disabled:opacity-60"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSendCustomerEmail}
                disabled={sendingCustomerEmail}
                className="rounded-full bg-ink px-5 py-2 text-xs font-bold uppercase tracking-[0.12em] text-white disabled:opacity-60"
              >
                {sendingCustomerEmail ? 'Sending...' : 'Send email'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Search and List Section */}
      <div>
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-ember">Content Manager</p>
            <h1 className="mt-3 font-display text-4xl font-semibold text-ink">{String(schema.title || '').toUpperCase()}</h1>
          </div>
          <button
            onClick={() => navigate(`/admin/${resource}/new`)}
            className="rounded-full bg-ink px-5 py-2.5 text-xs font-bold uppercase tracking-[0.14em] text-white"
          >
            {addButtonLabel}
          </button>
        </div>

        <div className="mt-6 rounded-2xl border border-slate-200 bg-slate-50 p-4">
          <div className="grid gap-3 md:grid-cols-3">
            <input
              value={searchTerm}
              onChange={(event) => {
                setSearchTerm(event.target.value);
                setCurrentPage(1);
              }}
              placeholder="Search records..."
              className="admin-input"
            />
            {schema.listFilter ? (
              <select
                className="admin-select"
                value={listFilter}
                onChange={(event) => {
                  setListFilter(event.target.value);
                  setCurrentPage(1);
                }}
              >
                <option value="all">All</option>
                {schema.listFilter.options.map((option) => (
                  <option key={option.value} value={option.value}>{option.label}</option>
                ))}
              </select>
            ) : (
              <div className="flex items-center rounded-xl border border-slate-200 bg-white px-4 text-xs font-bold uppercase tracking-[0.14em] text-steel">
                {filteredItems.length} result(s)
              </div>
            )}
            <select
              className="admin-select"
              value={dateFilter}
              onChange={(event) => {
                setDateFilter(event.target.value);
                setCurrentPage(1);
              }}
            >
              <option value="all">All Time</option>
              <option value="7d">Updated Last 7 Days</option>
              <option value="30d">Updated Last 30 Days</option>
            </select>
          </div>
          <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-steel">
              {filteredItems.length} record(s) &mdash; page {currentPage} / {totalPages}
            </p>
            <div className="flex items-center gap-2">
              <label className="text-xs font-bold uppercase tracking-[0.14em] text-steel">Per page</label>
              <select
                value={pageSize}
                onChange={(event) => {
                  setPageSize(Number(event.target.value));
                  setCurrentPage(1);
                }}
                className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-sm text-ink"
              >
                <option value={5}>5</option>
                <option value={10}>10</option>
                <option value={20}>20</option>
                <option value={30}>30</option>
              </select>
            </div>
          </div>
        </div>

        {customerEmailSuccess && <p className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">{customerEmailSuccess}</p>}

        {loading ? (
          <p className="mt-8 text-sm font-semibold uppercase tracking-[0.16em] text-steel">Loading items...</p>
        ) : (
          <>
            {isRowListView ? (
              <div className="mt-6 overflow-hidden rounded-[1.75rem] border border-slate-200 bg-white">
                <div className="hidden grid-cols-[minmax(280px,2fr)_minmax(180px,1fr)_auto] gap-4 border-b border-slate-200 bg-slate-50 px-5 py-3 md:grid">
                  <p className="text-xs font-bold uppercase tracking-[0.14em] text-steel">{isBlogPostList ? 'Blog Post' : isCustomerList ? 'Customer' : 'Q&A'}</p>
                  <p className="text-xs font-bold uppercase tracking-[0.14em] text-steel">Last Updated</p>
                  <p className="text-xs font-bold uppercase tracking-[0.14em] text-steel">Actions</p>
                </div>

                {pagedItems.length === 0 ? (
                  <p className="px-5 py-6 text-sm text-steel">No items found.</p>
                ) : (
                  pagedItems.map((item) => (
                    <article key={item.id} className={`border-b px-5 py-4 last:border-b-0 ${item.active === false ? 'border-amber-200 bg-amber-50/70' : 'border-slate-100'} ${selectedId === item.id || viewingItem?.id === item.id ? 'bg-slate-50' : item.active === false ? 'bg-amber-50/70' : 'bg-white'}`}>
                      <div className="grid gap-3 md:grid-cols-[minmax(280px,2fr)_minmax(180px,1fr)_auto] md:items-center">
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <p className={`font-display text-2xl font-semibold ${item.active === false ? 'text-slate-500' : 'text-ink'}`}>
                              {isBlogPostList
                                ? (item.title || `Record #${item.id}`)
                                : isCustomerList
                                  ? (item.name || item.email || `Record #${item.id}`)
                                  : (item.question || `Record #${item.id}`)}
                            </p>
                            {item.active === false ? (
                              <span className="rounded-full border border-amber-300 bg-amber-100 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.14em] text-amber-700">
                                Inactive
                              </span>
                            ) : null}
                          </div>
                          {isBlogPostList ? (
                            <p className="mt-1 text-xs font-semibold uppercase tracking-[0.14em] text-steel">/{item.slug || 'no-slug'}</p>
                          ) : isCustomerList ? (
                            <p className="mt-1 text-xs font-semibold uppercase tracking-[0.14em] text-steel">{item.email || 'No email'}</p>
                          ) : null}
                          <p className="mt-2 text-sm leading-6 text-steel">
                            {isBlogPostList
                              ? shorten(item.excerpt || item.metaDescription || 'No summary available.')
                              : isCustomerList
                                ? shorten(`${item.company || 'No company'}${item.phone ? ` • ${item.phone}` : ''}`)
                                : shorten(item.answer || 'No answer available.')}
                          </p>
                        </div>
                        <p className="text-sm text-steel">{toDateLabel(item.updatedAt)}</p>
                        {isCustomerList ? (
                          <div className="space-y-2 md:justify-self-end">
                            <div className="flex flex-wrap gap-2 md:justify-end">
                              <button
                                onClick={() => window.open(buildCustomerCareLink(item), '_blank', 'noopener,noreferrer')}
                                className="inline-flex items-center gap-2 rounded-full border border-emerald-300 bg-emerald-50/40 px-4 py-2 text-xs font-bold uppercase tracking-[0.14em] text-emerald-700"
                              >
                                <MessageCircle size={14} /> Contact
                              </button>
                              <button
                                onClick={() => openCustomerEmailModal(item)}
                                className="inline-flex items-center gap-2 rounded-full border border-indigo-300 bg-indigo-50/40 px-4 py-2 text-xs font-bold uppercase tracking-[0.14em] text-indigo-700"
                              >
                                <Mail size={14} /> Send email
                              </button>
                            </div>
                            <div className="flex flex-wrap gap-2 md:justify-end">
                              <button onClick={() => beginView(item)} className="inline-flex items-center gap-2 rounded-full border border-slate-300 px-4 py-2 text-xs font-bold uppercase tracking-[0.14em] text-steel">
                                <Eye size={14} /> View
                              </button>
                              <button onClick={() => beginEdit(item)} className="inline-flex items-center gap-2 rounded-full border border-ink px-4 py-2 text-xs font-bold uppercase tracking-[0.14em] text-ink">
                                <Pencil size={14} /> Update
                              </button>
                              {canToggleActive ? (
                                <button onClick={() => handleToggleActive(item.id)} className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-xs font-bold uppercase tracking-[0.14em] ${item.active === false ? 'border-emerald-300 text-emerald-700' : 'border-amber-300 text-amber-700'}`}>
                                  <Power size={14} /> {item.active === false ? 'Activate' : 'Deactivate'}
                                </button>
                              ) : null}
                              {canDelete ? (
                                <button onClick={() => setDeleteConfirm({ id: item.id, label: item[listTitleField] || `#${item.id}` })} className="inline-flex items-center gap-2 rounded-full border border-red-300 px-4 py-2 text-xs font-bold uppercase tracking-[0.14em] text-red-600">
                                  <Trash2 size={14} /> Delete
                                </button>
                              ) : null}
                            </div>
                          </div>
                        ) : (
                          <div className="flex flex-wrap gap-2 md:justify-end">
                            <button onClick={() => beginView(item)} className="inline-flex items-center gap-2 rounded-full border border-slate-300 px-4 py-2 text-xs font-bold uppercase tracking-[0.14em] text-steel">
                              <Eye size={14} /> View
                            </button>
                            <button onClick={() => beginEdit(item)} className="inline-flex items-center gap-2 rounded-full border border-ink px-4 py-2 text-xs font-bold uppercase tracking-[0.14em] text-ink">
                              <Pencil size={14} /> Update
                            </button>
                            {canToggleActive ? (
                              <button onClick={() => handleToggleActive(item.id)} className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-xs font-bold uppercase tracking-[0.14em] ${item.active === false ? 'border-emerald-300 text-emerald-700' : 'border-amber-300 text-amber-700'}`}>
                                <Power size={14} /> {item.active === false ? 'Activate' : 'Deactivate'}
                              </button>
                            ) : null}
                            {canDelete ? (
                              <button onClick={() => setDeleteConfirm({ id: item.id, label: item[listTitleField] || `#${item.id}` })} className="inline-flex items-center gap-2 rounded-full border border-red-300 px-4 py-2 text-xs font-bold uppercase tracking-[0.14em] text-red-600">
                                <Trash2 size={14} /> Delete
                              </button>
                            ) : null}
                          </div>
                        )}
                      </div>

                      {isInlineInteractionResource && selectedId === item.id ? (
                        <div className="mt-5 rounded-2xl border border-slate-200 bg-white p-5">
                          <p className="text-xs font-bold uppercase tracking-[0.14em] text-ember">Update</p>
                          <form onSubmit={handleSubmit} className="mt-4 space-y-5">
                            <div className="space-y-5">
                              {(mergedSectionLayout || [{ title: `${schema.title} Information`, fields: schema.fields.map((field) => field.name) }]).map((section) => (
                                <div key={section.title} className="rounded-2xl border border-slate-200 bg-slate-50 p-5">
                                  <p className="text-xs font-bold uppercase tracking-[0.14em] text-ember">{section.title}</p>
                                  <div className="mt-4 grid gap-4 md:grid-cols-2">
                                    {section.fields
                                      .map((name) => fieldByName[name])
                                      .filter(Boolean)
                                      .map((field) => {
                                        const expandedField = field.type === 'textarea'
                                          || field.type === 'image'
                                          || ['content', 'description', 'metaDescription', 'excerpt', 'answer', 'imagesJson'].includes(field.name);
                                        return (
                                          <div key={field.name} className={expandedField ? 'md:col-span-2' : ''}>
                                            {renderFormField(field)}
                                          </div>
                                        );
                                      })}
                                  </div>
                                </div>
                              ))}
                            </div>

                            {error && <p className="text-sm text-red-600">{error}</p>}

                            <div className="flex flex-wrap gap-3">
                              <button disabled={saving} className="rounded-full bg-ink px-6 py-3 text-sm font-bold uppercase tracking-[0.18em] text-white">
                                {saving ? 'Saving...' : 'Update Item'}
                              </button>
                              <button type="button" onClick={beginCreate} className="rounded-full border border-slate-300 px-6 py-3 text-sm font-bold uppercase tracking-[0.18em] text-steel">
                                Cancel update
                              </button>
                            </div>
                          </form>
                        </div>
                      ) : null}

                      {isInlineInteractionResource && viewingItem?.id === item.id ? (
                        <div className="mt-5 rounded-2xl border border-slate-200 bg-white p-5">
                          <p className="text-xs font-bold uppercase tracking-[0.14em] text-ember">View Record</p>
                          <div className="mt-4 space-y-5">
                            {(mergedSectionLayout || [{ title: `${schema.title} Information`, fields: schema.fields.map((field) => field.name) }]).map((section) => (
                              <div key={section.title} className="rounded-2xl border border-slate-200 bg-slate-50 p-5">
                                <p className="text-xs font-bold uppercase tracking-[0.14em] text-ember">{section.title}</p>
                                <div className="mt-4 grid gap-3 md:grid-cols-2">
                                  {section.fields
                                    .map((name) => fieldByName[name])
                                    .filter(Boolean)
                                    .filter((field) => field.name !== 'password')
                                    .map((field) => (
                                      <div key={field.name} className={field.type === 'textarea' ? 'md:col-span-2' : ''}>
                                        <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-steel">{field.label}</p>
                                        <p className="mt-1 break-words text-sm text-ink">{formatValue(viewingItem[field.name])}</p>
                                      </div>
                                    ))}
                                </div>
                              </div>
                            ))}

                            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5">
                              <p className="text-xs font-bold uppercase tracking-[0.14em] text-ember">System Information</p>
                              <div className="mt-4 grid gap-3 md:grid-cols-3">
                                <div>
                                  <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-steel">ID</p>
                                  <p className="mt-1 text-sm text-ink">{formatValue(viewingItem.id)}</p>
                                </div>
                                <div>
                                  <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-steel">Created At</p>
                                  <p className="mt-1 text-sm text-ink">{toDateLabel(viewingItem.createdAt)}</p>
                                </div>
                                <div>
                                  <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-steel">Updated At</p>
                                  <p className="mt-1 text-sm text-ink">{toDateLabel(viewingItem.updatedAt)}</p>
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                      ) : null}
                    </article>
                  ))
                )}
              </div>
            ) : (
              <div className="mt-6 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {pagedItems.map((item) => (
                  <article key={item.id} className={`rounded-[1.75rem] border p-5 transition ${selectedId === item.id ? 'border-ink bg-slate-50' : item.active === false ? 'border-amber-200 bg-amber-50/70' : 'border-slate-200 bg-white'} ${item.active === false ? 'opacity-80' : ''}`}>
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <p className={`font-display text-2xl font-semibold ${item.active === false ? 'text-slate-500' : 'text-ink'}`}>{item[listTitleField] || `Record #${item.id}`}</p>
                        {item.active === false ? (
                          <span className="rounded-full border border-amber-300 bg-amber-100 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.14em] text-amber-700">
                            Inactive
                          </span>
                        ) : null}
                      </div>
                      <p className="mt-2 text-sm leading-7 text-steel">{item[listSubtitleField] || 'No summary available.'}</p>
                    </div>
                    <div className="mt-4 flex flex-wrap gap-2">
                      {isCustomerResource ? (
                        <>
                          <button
                            onClick={() => window.open(buildCustomerCareLink(item), '_blank', 'noopener,noreferrer')}
                            className="inline-flex items-center gap-2 rounded-full border border-emerald-300 px-4 py-2 text-xs font-bold uppercase tracking-[0.14em] text-emerald-700"
                          >
                            Contact customer
                          </button>
                          <button
                            onClick={() => openCustomerEmailModal(item)}
                            className="inline-flex items-center gap-2 rounded-full border border-indigo-300 px-4 py-2 text-xs font-bold uppercase tracking-[0.14em] text-indigo-700"
                          >
                            Send email
                          </button>
                        </>
                      ) : null}
                      <button onClick={() => beginView(item)} className="inline-flex items-center gap-2 rounded-full border border-slate-300 px-4 py-2 text-xs font-bold uppercase tracking-[0.14em] text-steel">
                        <Eye size={14} /> View
                      </button>
                      <button onClick={() => beginEdit(item)} className="inline-flex items-center gap-2 rounded-full border border-ink px-4 py-2 text-xs font-bold uppercase tracking-[0.14em] text-ink">
                        <Pencil size={14} /> Update
                      </button>
                      {canToggleActive ? (
                        <button onClick={() => handleToggleActive(item.id)} className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-xs font-bold uppercase tracking-[0.14em] ${item.active === false ? 'border-emerald-300 text-emerald-700' : 'border-amber-300 text-amber-700'}`}>
                          <Power size={14} /> {item.active === false ? 'Activate' : 'Deactivate'}
                        </button>
                      ) : null}
                      {canDelete ? (
                        <button onClick={() => setDeleteConfirm({ id: item.id, label: item[listTitleField] || `#${item.id}` })} className="inline-flex items-center gap-2 rounded-full border border-red-300 px-4 py-2 text-xs font-bold uppercase tracking-[0.14em] text-red-600">
                          <Trash2 size={14} /> Delete
                        </button>
                      ) : null}
                    </div>
                  </article>
                ))}
                {filteredItems.length === 0 && <p className="text-steel">No items found.</p>}
              </div>
            )}

            {filteredItems.length > pageSize && (
              <div className="mt-4 flex items-center justify-center gap-3">
                <button
                  disabled={currentPage <= 1}
                  onClick={() => setCurrentPage((prev) => Math.max(1, prev - 1))}
                  className="rounded-full border border-slate-300 px-4 py-2 text-xs font-bold uppercase tracking-[0.14em] text-steel disabled:opacity-50"
                >
                  Previous
                </button>
                <p className="text-xs font-bold uppercase tracking-[0.14em] text-steel">Page {currentPage} / {totalPages}</p>
                <button
                  disabled={currentPage >= totalPages}
                  onClick={() => setCurrentPage((prev) => Math.min(totalPages, prev + 1))}
                  className="rounded-full border border-slate-300 px-4 py-2 text-xs font-bold uppercase tracking-[0.14em] text-steel disabled:opacity-50"
                >
                  Next
                </button>
              </div>
            )}
          </>
        )}
      </div>

      {selectedId && !isInlineInteractionResource ? (
        <div className="rounded-[2rem] border border-slate-200 bg-slate-50 p-6">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-ember">Update</p>
          <h2 className="mt-3 font-display text-3xl font-semibold text-ink">{isCustomerResource ? 'Update customer' : 'Update item'}</h2>
          <form onSubmit={handleSubmit} className="mt-8 space-y-5">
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
                        onChange={(event) => setForm({ ...form, name: event.target.value })}
                        placeholder="Enter full name"
                      />
                    </div>
                    <div>
                      <label className="admin-label">Email</label>
                      <input
                        type="email"
                        className="admin-input"
                        value={form.email ?? ''}
                        onChange={(event) => setForm({ ...form, email: event.target.value })}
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
                        onChange={(event) => setForm({ ...form, company: event.target.value })}
                        placeholder="Company name"
                      />
                    </div>
                    <div>
                      <label className="admin-label">Phone</label>
                      <input
                        type="text"
                        className="admin-input"
                        value={form.phone ?? ''}
                        onChange={(event) => setForm({ ...form, phone: event.target.value })}
                        placeholder="+1 555 000 0000"
                      />
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="space-y-5">
                {(mergedSectionLayout || [{ title: `${schema.title} Information`, fields: schema.fields.map((field) => field.name) }]).map((section) => (
                  <div key={section.title} className="rounded-2xl border border-slate-200 bg-white p-5">
                    <p className="text-xs font-bold uppercase tracking-[0.14em] text-ember">{section.title}</p>
                    <div className="mt-4 grid gap-4 md:grid-cols-2">
                      {section.fields
                        .map((name) => fieldByName[name])
                        .filter(Boolean)
                        .map((field) => {
                          const expandedField = field.type === 'textarea'
                            || field.type === 'image'
                            || ['content', 'description', 'metaDescription', 'excerpt', 'answer', 'imagesJson'].includes(field.name);
                          return (
                            <div key={field.name} className={expandedField ? 'md:col-span-2' : ''}>
                              {renderFormField(field)}
                            </div>
                          );
                        })}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {error && <p className="text-sm text-red-600">{error}</p>}

            <div className="flex flex-wrap gap-3">
              <button disabled={saving} className="rounded-full bg-ink px-6 py-3 text-sm font-bold uppercase tracking-[0.18em] text-white">
                {saving ? 'Saving...' : 'Update Item'}
              </button>
              <button type="button" onClick={beginCreate} className="rounded-full border border-slate-300 px-6 py-3 text-sm font-bold uppercase tracking-[0.18em] text-steel">
                Cancel update
              </button>
            </div>
          </form>
        </div>
      ) : null}

      {viewingItem && !isInlineInteractionResource ? (
        <div className="rounded-[2rem] border border-slate-200 bg-slate-50 p-6">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-ember">View Record</p>
          {isCustomerResource ? (
            <div className="mt-4 space-y-5">
              <div className="grid gap-3 rounded-2xl border border-slate-200 bg-white p-5 sm:grid-cols-2">
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-steel">Name</p>
                  <p className="mt-1 text-base font-semibold text-ink">{formatValue(viewingItem.name)}</p>
                </div>
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-steel">Email</p>
                  <p className="mt-1 break-all text-base font-semibold text-ink">{formatValue(viewingItem.email)}</p>
                </div>
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-steel">Company</p>
                  <p className="mt-1 text-sm text-ink">{formatValue(viewingItem.company)}</p>
                </div>
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-steel">Phone</p>
                  <p className="mt-1 text-sm text-ink">{formatValue(viewingItem.phone)}</p>
                </div>
              </div>

              <div className="grid gap-3 rounded-2xl border border-slate-200 bg-white p-5 sm:grid-cols-3">
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-steel">ID</p>
                  <p className="mt-1 text-sm font-semibold text-ink">{formatValue(viewingItem.id)}</p>
                </div>
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-steel">Created</p>
                  <p className="mt-1 text-sm text-ink">{toDateLabel(viewingItem.createdAt)}</p>
                </div>
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-steel">Updated</p>
                  <p className="mt-1 text-sm text-ink">{toDateLabel(viewingItem.updatedAt)}</p>
                </div>
              </div>
            </div>
          ) : useSectionedView ? (
            <div className="mt-4 space-y-5">
              {(mergedSectionLayout || [{ title: `${schema.title} Information`, fields: schema.fields.map((field) => field.name) }]).map((section) => (
                <div key={section.title} className="rounded-2xl border border-slate-200 bg-white p-5">
                  <p className="text-xs font-bold uppercase tracking-[0.14em] text-ember">{section.title}</p>
                  <div className="mt-4 grid gap-3 md:grid-cols-2">
                    {section.fields
                      .map((name) => fieldByName[name])
                      .filter(Boolean)
                      .filter((field) => field.name !== 'password')
                      .map((field) => (
                        <div key={field.name} className={field.type === 'textarea' ? 'md:col-span-2' : ''}>
                          <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-steel">{field.label}</p>
                          <p className="mt-1 break-words text-sm text-ink">{formatValue(viewingItem[field.name])}</p>
                        </div>
                      ))}
                  </div>
                </div>
              ))}

              <div className="rounded-2xl border border-slate-200 bg-white p-5">
                <p className="text-xs font-bold uppercase tracking-[0.14em] text-ember">System Information</p>
                <div className="mt-4 grid gap-3 md:grid-cols-3">
                  <div>
                    <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-steel">ID</p>
                    <p className="mt-1 text-sm text-ink">{formatValue(viewingItem.id)}</p>
                  </div>
                  <div>
                    <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-steel">Created At</p>
                    <p className="mt-1 text-sm text-ink">{toDateLabel(viewingItem.createdAt)}</p>
                  </div>
                  <div>
                    <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-steel">Updated At</p>
                    <p className="mt-1 text-sm text-ink">{toDateLabel(viewingItem.updatedAt)}</p>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="mt-4 rounded-2xl border border-slate-200 bg-white p-5">
              <div className="grid gap-3 md:grid-cols-2">
                {Object.entries(viewingItem)
                  .filter(([key]) => key !== 'createdAt' && key !== 'updatedAt')
                  .map(([key, value]) => (
                    <div key={key}>
                      <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-steel">{toTitleLabel(key)}</p>
                      <p className="mt-1 break-words text-sm text-ink">{formatValue(value)}</p>
                    </div>
                  ))}
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-steel">Created At</p>
                  <p className="mt-1 text-sm text-ink">{toDateLabel(viewingItem.createdAt)}</p>
                </div>
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-steel">Updated At</p>
                  <p className="mt-1 text-sm text-ink">{toDateLabel(viewingItem.updatedAt)}</p>
                </div>
              </div>
            </div>
          )}
        </div>
      ) : null}

    </div>
  );
}
