import { useEffect, useState } from 'react';
import { useAuth } from '../../hooks/useAuth';
import { adminService } from '../../services/adminService';

const REPLY_TEMPLATES = [
  {
    key: 'QUOTE',
    label: 'Quote follow-up',
    subject: (item) => `Re: ${item.subject || 'Your quote request'}`,
    message: (item) =>
      `Hello ${item.name || 'Customer'},\n\nThank you for your interest in our CNC services. We reviewed your request and our team can support this project. Please share your drawing/specification file so we can send a detailed quote and timeline.\n\nBest regards,\nE-CNC Team`,
  },
  {
    key: 'CAPABILITY',
    label: 'Capability answer',
    subject: (item) => `Re: ${item.subject || 'CNC service capabilities'}`,
    message: (item) =>
      `Hello ${item.name || 'Customer'},\n\nThanks for reaching out. We can support CNC machining for custom parts with strict tolerance requirements. Please send your material, quantity, and deadline so we can advise the best manufacturing approach.\n\nBest regards,\nE-CNC Team`,
  },
  {
    key: 'PARTNERSHIP',
    label: 'Partnership response',
    subject: (item) => `Re: ${item.subject || 'Partnership opportunity'}`,
    message: (item) =>
      `Hello ${item.name || 'Customer'},\n\nThank you for your partnership proposal. We are interested in learning more. Please share your company profile and the collaboration model you have in mind, and we will arrange a follow-up discussion.\n\nBest regards,\nE-CNC Team`,
  },
];

function formatDate(value) {
  if (!value) {
    return 'N/A';
  }
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return value;
  }
  return date.toLocaleString();
}

function formatInquiryType(value) {
  const labels = {
    SERVICE_REQUEST: 'Request CNC machining services',
    SERVICE_DISCOVERY: 'Explore service capabilities',
    COMPANY_INFO: 'Learn about your company',
    PARTNERSHIP: 'Partnership opportunity',
    OTHER: 'Other inquiry',
  };

  return labels[value] || 'Other inquiry';
}

export default function AdminContactSubmissionsPage() {
  const { role } = useAuth();
  const [submissions, setSubmissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [currentPage, setCurrentPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [totalElements, setTotalElements] = useState(0);
  const [query, setQuery] = useState('');
  const [readFilter, setReadFilter] = useState('all');
  const [inquiryTypeFilter, setInquiryTypeFilter] = useState('all');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [pageSize, setPageSize] = useState(20);
  const [replyForms, setReplyForms] = useState({});
  const [sendingReplyId, setSendingReplyId] = useState(null);
  const [loadingReplyLogsId, setLoadingReplyLogsId] = useState(null);
  const [replyLogsBySubmissionId, setReplyLogsBySubmissionId] = useState({});
  const [replySuccess, setReplySuccess] = useState('');
  const [replyDetailModal, setReplyDetailModal] = useState(null); // { subject, recipient, body, status, createdAt, errorMessage }

  function buildFilterParams(page, overrides = {}) {
    const nextQuery = overrides.query ?? query;
    const nextReadFilter = overrides.readFilter ?? readFilter;
    const nextInquiryTypeFilter = overrides.inquiryTypeFilter ?? inquiryTypeFilter;
    const nextFromDate = overrides.fromDate ?? fromDate;
    const nextToDate = overrides.toDate ?? toDate;
    const nextPageSize = overrides.pageSize ?? pageSize;
    const params = { page, size: nextPageSize };
    if (nextQuery.trim()) {
      params.q = nextQuery.trim();
    }
    if (nextReadFilter !== 'all') {
      params.read = nextReadFilter === 'read';
    }
    if (nextInquiryTypeFilter !== 'all') {
      params.inquiryType = nextInquiryTypeFilter;
    }
    if (nextFromDate) {
      params.from = new Date(`${nextFromDate}T00:00:00`).toISOString();
    }
    if (nextToDate) {
      params.to = new Date(`${nextToDate}T23:59:59`).toISOString();
    }
    return params;
  }

  async function loadSubmissions(page = currentPage, overrides = {}) {
    setLoading(true);
    setError('');
    try {
      const result = await adminService.listContactSubmissions(buildFilterParams(page, overrides));
      setSubmissions(result.content || []);
      setCurrentPage(result.page || 0);
      setTotalPages(result.totalPages || 0);
      setTotalElements(result.totalElements || 0);
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Unable to load contact submissions');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadSubmissions(0);
  }, []);

  function applyFilters() {
    loadSubmissions(0);
  }

  function clearFilters() {
    setQuery('');
    setReadFilter('all');
    setInquiryTypeFilter('all');
    setFromDate('');
    setToDate('');
    loadSubmissions(0, { query: '', readFilter: 'all', inquiryTypeFilter: 'all', fromDate: '', toDate: '' });
  }

  async function handleMarkRead(id) {
    try {
      await adminService.markContactSubmissionRead(id);
      await loadSubmissions(currentPage);
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Unable to mark submission as read');
    }
  }

  async function handleDelete(id) {
    try {
      await adminService.deleteContactSubmission(id);
      const nextPage = submissions.length === 1 && currentPage > 0 ? currentPage - 1 : currentPage;
      await loadSubmissions(nextPage);
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Unable to delete submission');
    }
  }

  async function loadReplyHistory(id) {
    setLoadingReplyLogsId(id);
    try {
      const logs = await adminService.getContactSubmissionReplies(id, { size: 5 });
      setReplyLogsBySubmissionId((current) => ({ ...current, [id]: logs || [] }));
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Unable to load reply history');
    } finally {
      setLoadingReplyLogsId(null);
    }
  }

  function openReplyForm(item) {
    setReplySuccess('');
    loadReplyHistory(item.id);
    setReplyForms((current) => ({
      ...current,
      [item.id]: current[item.id] || {
        subject: item.subject ? `Re: ${item.subject}` : 'Re: Your contact request',
        message: `Hello ${item.name || 'Customer'},\n\nThank you for contacting us.\n\nBest regards,\nE-CNC Team`,
      },
    }));
  }

  function applyReplyTemplate(id, item, template) {
    setReplyForms((current) => ({
      ...current,
      [id]: {
        subject: template.subject(item),
        message: template.message(item),
      },
    }));
  }

  function closeReplyForm(id) {
    setReplyForms((current) => {
      const next = { ...current };
      delete next[id];
      return next;
    });
  }

  function updateReplyField(id, field, value) {
    setReplyForms((current) => ({
      ...current,
      [id]: {
        ...(current[id] || { subject: '', message: '' }),
        [field]: value,
      },
    }));
  }

  async function handleSendReply(id) {
    const payload = replyForms[id] || { subject: '', message: '' };
    if (!payload.subject?.trim() || !payload.message?.trim()) {
      setError('Reply subject and message are required');
      return;
    }

    setSendingReplyId(id);
    setError('');
    setReplySuccess('');
    try {
      await adminService.replyContactSubmission(id, {
        subject: payload.subject.trim(),
        message: payload.message.trim(),
      });
      setReplySuccess('Reply email sent successfully.');
      await loadReplyHistory(id);
      await loadSubmissions(currentPage);
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Unable to send reply email');
    } finally {
      setSendingReplyId(null);
    }
  }

  return (
    <div>
      {/* Reply detail modal */}
      {replyDetailModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
          onClick={() => setReplyDetailModal(null)}
        >
          <div
            className="w-full max-w-lg rounded-[1.75rem] border border-slate-200 bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3 border-b border-slate-100 px-6 py-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.16em] text-ember">Reply detail</p>
                <p className="mt-1 font-display text-xl font-semibold text-ink leading-snug">{replyDetailModal.subject}</p>
              </div>
              <button
                onClick={() => setReplyDetailModal(null)}
                className="mt-0.5 shrink-0 rounded-full border border-slate-200 px-3 py-1.5 text-[11px] font-bold uppercase tracking-[0.12em] text-steel hover:bg-slate-50"
              >
                Close
              </button>
            </div>
            <div className="px-6 py-4 space-y-3">
              <div className="flex flex-wrap gap-x-6 gap-y-2 text-xs text-steel">
                <span><span className="font-semibold uppercase tracking-[0.1em]">To: </span>{replyDetailModal.recipient}</span>
                <span><span className="font-semibold uppercase tracking-[0.1em]">Sent: </span>{formatDate(replyDetailModal.createdAt)}</span>
                <span>
                  <span className="font-semibold uppercase tracking-[0.1em]">Status: </span>
                  <span className={replyDetailModal.status === 'SUCCESS' ? 'text-emerald-600 font-bold' : 'text-red-600 font-bold'}>
                    {replyDetailModal.status}
                  </span>
                </span>
              </div>
              {replyDetailModal.errorMessage && (
                <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">{replyDetailModal.errorMessage}</p>
              )}
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-steel mb-1.5">Message body</p>
                <div className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm leading-7 text-ink whitespace-pre-wrap max-h-80 overflow-y-auto">
                  {replyDetailModal.body || <span className="italic text-steel">No body recorded</span>}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
      <p className="text-xs font-bold uppercase tracking-[0.2em] text-ember">Admin Inbox</p>
      <h1 className="mt-3 font-display text-4xl font-semibold text-ink">CONTACT SUBMISSIONS</h1>
      <p className="mt-2 text-sm text-steel">Messages submitted from the public contact form.</p>

      <div className="mt-6 rounded-[1.5rem] border border-slate-200 bg-slate-50 p-4">
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-12">
          <div className="xl:col-span-3">
            <label className="block text-[11px] font-semibold uppercase tracking-[0.1em] text-steel">Search</label>
            <input
              type="text"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === 'Enter') {
                  event.preventDefault();
                  applyFilters();
                }
              }}
              placeholder="Name, email, subject, message"
              className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-ink"
            />
          </div>
          <div className="xl:col-span-2">
            <label className="block text-[11px] font-semibold uppercase tracking-[0.1em] text-steel">Status</label>
            <select
              value={readFilter}
              onChange={(event) => setReadFilter(event.target.value)}
              className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-ink"
            >
              <option value="all">All</option>
              <option value="unread">Unread</option>
              <option value="read">Read</option>
            </select>
          </div>
          <div className="xl:col-span-3">
            <label className="block text-[11px] font-semibold uppercase tracking-[0.1em] text-steel">Contact type</label>
            <select
              value={inquiryTypeFilter}
              onChange={(event) => setInquiryTypeFilter(event.target.value)}
              className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-ink"
            >
              <option value="all">All</option>
              <option value="SERVICE_REQUEST">Request CNC machining services</option>
              <option value="SERVICE_DISCOVERY">Explore service capabilities</option>
              <option value="COMPANY_INFO">Learn about your company</option>
              <option value="PARTNERSHIP">Partnership opportunity</option>
              <option value="OTHER">Other inquiry</option>
            </select>
          </div>
          <div className="xl:col-span-2">
            <label className="block text-[11px] font-semibold uppercase tracking-[0.1em] text-steel">From</label>
            <input
              type="date"
              value={fromDate}
              onChange={(event) => setFromDate(event.target.value)}
              className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-ink"
            />
          </div>
          <div className="xl:col-span-2">
            <label className="block text-[11px] font-semibold uppercase tracking-[0.1em] text-steel">To</label>
            <input
              type="date"
              value={toDate}
              onChange={(event) => setToDate(event.target.value)}
              className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-ink"
            />
          </div>
        </div>
        <div className="mt-4 flex flex-wrap gap-3">
          <button
            onClick={applyFilters}
            className="rounded-full bg-ink px-4 py-2 text-xs font-bold uppercase tracking-[0.14em] text-white"
          >
            Apply filters
          </button>
          <button
            onClick={clearFilters}
            className="rounded-full border border-slate-300 px-4 py-2 text-xs font-bold uppercase tracking-[0.14em] text-steel"
          >
            Clear
          </button>
        </div>
      </div>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3">
        <p className="text-xs font-bold uppercase tracking-[0.16em] text-steel">Matching messages: {totalElements}</p>
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2">
            <label className="text-xs font-bold uppercase tracking-[0.14em] text-steel">Per page</label>
            <select
              value={pageSize}
              onChange={(event) => {
                const next = Number(event.target.value);
                setPageSize(next);
                loadSubmissions(0, { pageSize: next });
              }}
              className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-sm text-ink"
            >
              <option value={5}>5</option>
              <option value={10}>10</option>
              <option value={20}>20</option>
              <option value={30}>30</option>
            </select>
          </div>
          <button
            onClick={() => loadSubmissions(currentPage)}
            className="rounded-full border border-slate-300 px-4 py-2 text-xs font-bold uppercase tracking-[0.14em] text-steel"
          >
            Refresh
          </button>
        </div>
      </div>

      {error && <p className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}
      {replySuccess && <p className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">{replySuccess}</p>}

      {loading ? (
        <p className="mt-8 text-sm font-semibold uppercase tracking-[0.16em] text-steel">Loading submissions...</p>
      ) : submissions.length === 0 ? (
        <div className="mt-8 rounded-[1.75rem] border border-dashed border-slate-300 bg-slate-50 p-8 text-center text-steel">
          No contact submissions yet.
        </div>
      ) : (
        <div className="mt-8 space-y-4">
          {submissions.map((item) => (
            <article
              key={item.id}
              className={`rounded-[1.75rem] border p-5 ${item.read ? 'border-slate-200 bg-white' : 'border-amber-200 bg-amber-50/50'}`}
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="font-display text-2xl font-semibold text-ink">{item.name}</p>
                  <p className="mt-1 text-sm text-steel">{item.email}{item.company ? ` · ${item.company}` : ''}</p>
                </div>
                <div className="flex items-center gap-2">
                  <span className={`rounded-full px-3 py-1 text-xs font-bold uppercase tracking-[0.14em] ${item.read ? 'bg-slate-100 text-steel' : 'bg-amber-100 text-amber-700'}`}>
                    {item.read ? 'Read' : 'Unread'}
                  </span>
                  <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-bold uppercase tracking-[0.14em] text-steel">
                    {formatDate(item.createdAt)}
                  </span>
                </div>
              </div>

              {item.subject && <p className="mt-4 text-sm font-semibold text-ink">Subject: {item.subject}</p>}
              <p className="mt-1 text-sm text-steel">Contact type: {formatInquiryType(item.inquiryType)}</p>
              {item.phone && <p className="mt-1 text-sm text-steel">Phone: {item.phone}</p>}

              <div className="mt-4 rounded-xl border border-slate-200 bg-white p-4 text-sm leading-7 text-steel">
                {item.message}
              </div>

              <div className="mt-5 flex flex-wrap gap-3">
                {!item.read && (
                  <button
                    onClick={() => handleMarkRead(item.id)}
                    className="rounded-full bg-ink px-5 py-2 text-xs font-bold uppercase tracking-[0.14em] text-white"
                  >
                    Mark as read
                  </button>
                )}
                <button
                  onClick={() => (replyForms[item.id] ? closeReplyForm(item.id) : openReplyForm(item))}
                  className="rounded-full border border-ink px-5 py-2 text-xs font-bold uppercase tracking-[0.14em] text-ink"
                >
                  {replyForms[item.id] ? 'Close reply form' : 'Reply in page'}
                </button>
                {role === 'ADMIN' ? (
                  <button
                    onClick={() => handleDelete(item.id)}
                    className="rounded-full border border-red-300 px-5 py-2 text-xs font-bold uppercase tracking-[0.14em] text-red-600"
                  >
                    Delete
                  </button>
                ) : null}
              </div>

              {replyForms[item.id] && (
                <div className="mt-5 rounded-2xl border border-slate-200 bg-slate-50 p-4">
                  <p className="text-xs font-bold uppercase tracking-[0.14em] text-steel">Reply to {item.email}</p>

                  <div className="mt-3 flex flex-wrap gap-2">
                    {REPLY_TEMPLATES.map((template) => (
                      <button
                        key={template.key}
                        type="button"
                        onClick={() => applyReplyTemplate(item.id, item, template)}
                        className="rounded-full border border-slate-300 bg-white px-3 py-1.5 text-[11px] font-bold uppercase tracking-[0.12em] text-steel"
                      >
                        {template.label}
                      </button>
                    ))}
                  </div>

                  <label className="mt-3 block text-[11px] font-semibold uppercase tracking-[0.1em] text-steel">Subject</label>
                  <input
                    type="text"
                    value={replyForms[item.id].subject}
                    onChange={(event) => updateReplyField(item.id, 'subject', event.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-ink"
                    placeholder="Reply subject"
                  />

                  <label className="mt-3 block text-[11px] font-semibold uppercase tracking-[0.1em] text-steel">Message</label>
                  <textarea
                    rows={6}
                    value={replyForms[item.id].message}
                    onChange={(event) => updateReplyField(item.id, 'message', event.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm leading-6 text-ink"
                    placeholder="Type your reply..."
                  />

                  <div className="mt-4 flex flex-wrap gap-3">
                    <button
                      onClick={() => handleSendReply(item.id)}
                      disabled={sendingReplyId === item.id}
                      className="rounded-full bg-ink px-5 py-2 text-xs font-bold uppercase tracking-[0.14em] text-white disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {sendingReplyId === item.id ? 'Sending...' : 'Send reply email'}
                    </button>
                    <button
                      onClick={() => closeReplyForm(item.id)}
                      disabled={sendingReplyId === item.id}
                      className="rounded-full border border-slate-300 px-5 py-2 text-xs font-bold uppercase tracking-[0.14em] text-steel disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      Cancel
                    </button>
                  </div>

                  <div className="mt-5 rounded-xl border border-slate-200 bg-white p-3">
                    <p className="text-xs font-bold uppercase tracking-[0.14em] text-steel">Recent replies</p>
                    {loadingReplyLogsId === item.id ? (
                      <p className="mt-2 text-sm text-steel">Loading reply history...</p>
                    ) : (replyLogsBySubmissionId[item.id] || []).length === 0 ? (
                      <p className="mt-2 text-sm text-steel">No replies sent yet.</p>
                    ) : (
                      <div className="mt-2 space-y-2">
                        {(replyLogsBySubmissionId[item.id] || []).map((log) => (
                          <button
                            key={log.id}
                            type="button"
                            onClick={() => setReplyDetailModal(log)}
                            className="w-full rounded-lg border border-slate-200 px-3 py-2 text-left hover:border-ink hover:bg-slate-50 transition-colors"
                          >
                            <p className="text-xs font-semibold uppercase tracking-[0.1em] text-ink">{log.subject}</p>
                            <p className="mt-1 text-xs text-steel">
                              {formatDate(log.createdAt)} ·{' '}
                              <span className={log.status === 'SUCCESS' ? 'text-emerald-600 font-semibold' : 'text-red-600 font-semibold'}>
                                {log.status}
                              </span>
                            </p>
                            {log.errorMessage ? <p className="mt-1 text-xs text-red-600">{log.errorMessage}</p> : null}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              )}
            </article>
          ))}
        </div>
      )}

      {totalPages > 1 && (
        <div className="mt-8 flex items-center justify-center gap-3">
          <button
            disabled={currentPage <= 0 || loading}
            onClick={() => loadSubmissions(currentPage - 1)}
            className="rounded-full border border-slate-300 px-4 py-2 text-xs font-bold uppercase tracking-[0.14em] text-steel disabled:cursor-not-allowed disabled:opacity-50"
          >
            Previous
          </button>
          <p className="text-xs font-bold uppercase tracking-[0.14em] text-steel">Page {currentPage + 1} / {totalPages}</p>
          <button
            disabled={currentPage >= totalPages - 1 || loading}
            onClick={() => loadSubmissions(currentPage + 1)}
            className="rounded-full border border-slate-300 px-4 py-2 text-xs font-bold uppercase tracking-[0.14em] text-steel disabled:cursor-not-allowed disabled:opacity-50"
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
}
