import { useEffect, useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { adminService } from '../../services/adminService';
import { adminNavigation } from '../../utils/adminSchemas';

const INITIAL_FORM = {
  siteName: '',
  supportEmail: '',
  defaultLanguage: 'en',
  emailEnabled: false,
  smtpHost: '',
  smtpPort: 587,
  smtpUsername: '',
  smtpPassword: '',
  smtpFromEmail: '',
  smtpFromName: '',
  smtpAuthEnabled: true,
  smtpStartTlsEnabled: true,
  smtpSslEnabled: false,
  contactNotificationEnabled: false,
  contactNotificationRecipient: '',
  contactAutoReplyEnabled: false,
  contactAutoReplySubject: 'We received your message',
  contactAutoReplyBody: 'Hello {{name}},\n\nThank you for contacting us. Our team has received your message and will respond soon.\n\nBest regards,\n{{siteName}}',
};

function ToggleField({ label, checked, onChange, helper }) {
  return (
    <label className="flex items-start justify-between gap-4 rounded-2xl border border-slate-200 bg-white px-4 py-3">
      <div>
        <p className="text-sm font-semibold text-ink">{label}</p>
        {helper && <p className="mt-1 text-xs text-steel">{helper}</p>}
      </div>
      <input type="checkbox" checked={checked} onChange={onChange} className="mt-1 h-4 w-4 accent-ember" />
    </label>
  );
}

export default function AdminSystemSettingsPage() {
  const navigate = useNavigate();
  const { role } = useAuth();
  const [form, setForm] = useState(INITIAL_FORM);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [testingEmail, setTestingEmail] = useState(false);
  const [testEmailTo, setTestEmailTo] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [passwordConfigured, setPasswordConfigured] = useState(false);
  const [emailLogs, setEmailLogs] = useState([]);
  const [logsPage, setLogsPage] = useState(0);
  const [logsTotalPages, setLogsTotalPages] = useState(0);
  const [logsLoading, setLogsLoading] = useState(false);

  if (role !== 'ADMIN') {
    return <Navigate to="/admin" replace />;
  }

  useEffect(() => {
    async function loadSettings() {
      setLoading(true);
      setError('');
      try {
        const settings = await adminService.getSystemSettings();
        setForm({
          ...INITIAL_FORM,
          ...settings,
          smtpPassword: '',
        });
        setTestEmailTo(settings.supportEmail || settings.contactNotificationRecipient || '');
        setPasswordConfigured(Boolean(settings.smtpPasswordConfigured));
      } catch (requestError) {
        setError(requestError.response?.data?.message || 'Unable to load system settings');
      } finally {
        setLoading(false);
      }
    }

    loadSettings();
  }, []);

  async function loadEmailLogs(page = 0) {
    setLogsLoading(true);
    try {
      const result = await adminService.getSystemEmailLogs({ page, size: 10 });
      setEmailLogs(result.content || []);
      setLogsPage(result.page || 0);
      setLogsTotalPages(result.totalPages || 0);
    } catch {
      // Keep settings page usable even if logs fail to load.
      setEmailLogs([]);
      setLogsPage(0);
      setLogsTotalPages(0);
    } finally {
      setLogsLoading(false);
    }
  }

  useEffect(() => {
    loadEmailLogs(0);
  }, []);

  function formatLogDate(value) {
    if (!value) {
      return 'N/A';
    }
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? value : date.toLocaleString();
  }

  function updateField(name, value) {
    setForm((previous) => ({ ...previous, [name]: value }));
  }

  function normalizeOptional(value) {
    return value && String(value).trim() ? String(value).trim() : null;
  }

  async function handleSave(event) {
    event.preventDefault();
    setSaving(true);
    setMessage('');
    setError('');
    try {
      const result = await adminService.updateSystemSettings({
        ...form,
        supportEmail: normalizeOptional(form.supportEmail),
        smtpHost: normalizeOptional(form.smtpHost),
        smtpUsername: normalizeOptional(form.smtpUsername),
        smtpPassword: normalizeOptional(form.smtpPassword),
        smtpFromEmail: normalizeOptional(form.smtpFromEmail),
        smtpFromName: normalizeOptional(form.smtpFromName),
        contactNotificationRecipient: normalizeOptional(form.contactNotificationRecipient),
        contactAutoReplySubject: normalizeOptional(form.contactAutoReplySubject),
        contactAutoReplyBody: normalizeOptional(form.contactAutoReplyBody),
        smtpPort: form.smtpPort ? Number(form.smtpPort) : null,
      });
      setForm((previous) => ({
        ...previous,
        ...result,
        smtpPassword: '',
      }));
      setPasswordConfigured(Boolean(result.smtpPasswordConfigured));
      setMessage('System settings saved successfully.');
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Unable to save system settings');
    } finally {
      setSaving(false);
    }
  }

  async function handleSendTestEmail() {
    setTestingEmail(true);
    setMessage('');
    setError('');
    try {
      await adminService.sendSystemTestEmail({ to: testEmailTo });
      setMessage('Test email sent successfully.');
      await loadEmailLogs(0);
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Unable to send test email');
    } finally {
      setTestingEmail(false);
    }
  }

  if (loading) {
    return <p className="text-sm font-semibold uppercase tracking-[0.16em] text-steel">Loading system settings...</p>;
  }

  return (
    <div>
      <p className="text-xs font-bold uppercase tracking-[0.2em] text-ember">Admin Settings</p>
      <h1 className="mt-3 font-display text-4xl font-semibold text-ink">System settings</h1>
      <p className="mt-2 text-sm text-steel">Configure global site information and email delivery for notifications.</p>

      <form onSubmit={handleSave} className="mt-8 grid gap-8 xl:grid-cols-[0.95fr_1.05fr]">
        <section className="rounded-[2rem] border border-slate-200 bg-slate-50 p-6">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-ember">General</p>
          <div className="mt-6 grid gap-5">
            <div>
              <label className="admin-label">Site Name</label>
              <input className="admin-input" value={form.siteName} onChange={(event) => updateField('siteName', event.target.value)} />
            </div>
            <div>
              <label className="admin-label">Support Email</label>
              <input className="admin-input" type="email" value={form.supportEmail || ''} onChange={(event) => updateField('supportEmail', event.target.value)} />
            </div>
            <div>
              <label className="admin-label">Default Language</label>
              <select className="admin-select" value={form.defaultLanguage} onChange={(event) => updateField('defaultLanguage', event.target.value)}>
                <option value="en">English</option>
                <option value="es">Spanish</option>
                <option value="pt">Portuguese</option>
                <option value="zh-CN">Chinese</option>
                <option value="vi">Vietnamese</option>
              </select>
            </div>
          </div>
        </section>

        <section className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-card">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-ember">Email Delivery</p>
              <p className="mt-2 text-sm text-steel">Configure SMTP to send contact notifications and test outbound email.</p>
            </div>
            <span className={`rounded-full px-3 py-1 text-xs font-bold uppercase tracking-[0.14em] ${form.emailEnabled ? 'bg-green-100 text-green-700' : 'bg-slate-100 text-steel'}`}>
              {form.emailEnabled ? 'Enabled' : 'Disabled'}
            </span>
          </div>

          <div className="mt-6 grid gap-5">
            <ToggleField
              label="Enable email sending"
              checked={form.emailEnabled}
              onChange={(event) => updateField('emailEnabled', event.target.checked)}
              helper="When disabled, the system will store settings but will not send any outbound email."
            />

            <div className="grid gap-5 md:grid-cols-2">
              <div>
                <label className="admin-label">SMTP Host</label>
                <input className="admin-input" value={form.smtpHost || ''} onChange={(event) => updateField('smtpHost', event.target.value)} placeholder="smtp.gmail.com" />
              </div>
              <div>
                <label className="admin-label">SMTP Port</label>
                <input className="admin-input" type="number" value={form.smtpPort || ''} onChange={(event) => updateField('smtpPort', event.target.value)} placeholder="587" />
              </div>
            </div>

            <div className="grid gap-5 md:grid-cols-2">
              <div>
                <label className="admin-label">SMTP Username</label>
                <input className="admin-input" value={form.smtpUsername || ''} onChange={(event) => updateField('smtpUsername', event.target.value)} />
              </div>
              <div>
                <label className="admin-label">SMTP Password</label>
                <input
                  className="admin-input"
                  type="password"
                  value={form.smtpPassword}
                  onChange={(event) => updateField('smtpPassword', event.target.value)}
                  placeholder={passwordConfigured ? 'Saved password configured. Enter to replace.' : 'Enter SMTP password'}
                />
                {passwordConfigured && <p className="mt-2 text-xs text-steel">A password is already saved. Leave blank to keep the current one.</p>}
              </div>
            </div>

            <div className="grid gap-5 md:grid-cols-2">
              <div>
                <label className="admin-label">From Email</label>
                <input className="admin-input" type="email" value={form.smtpFromEmail || ''} onChange={(event) => updateField('smtpFromEmail', event.target.value)} />
              </div>
              <div>
                <label className="admin-label">From Name</label>
                <input className="admin-input" value={form.smtpFromName || ''} onChange={(event) => updateField('smtpFromName', event.target.value)} />
              </div>
            </div>

            <div className="grid gap-3 md:grid-cols-3">
              <ToggleField label="SMTP Auth" checked={form.smtpAuthEnabled} onChange={(event) => updateField('smtpAuthEnabled', event.target.checked)} />
              <ToggleField label="STARTTLS" checked={form.smtpStartTlsEnabled} onChange={(event) => updateField('smtpStartTlsEnabled', event.target.checked)} />
              <ToggleField label="SSL" checked={form.smtpSslEnabled} onChange={(event) => updateField('smtpSslEnabled', event.target.checked)} />
            </div>

            <div className="rounded-[1.5rem] border border-slate-200 bg-slate-50 p-4">
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-ember">Contact Notifications</p>
              <div className="mt-4 grid gap-4">
                <ToggleField
                  label="Notify when contact form is submitted"
                  checked={form.contactNotificationEnabled}
                  onChange={(event) => updateField('contactNotificationEnabled', event.target.checked)}
                  helper="When enabled, every new contact form submission can trigger an email to the configured recipient."
                />
                <div>
                  <label className="admin-label">Notification Recipient</label>
                  <input
                    className="admin-input"
                    type="email"
                    value={form.contactNotificationRecipient || ''}
                    onChange={(event) => updateField('contactNotificationRecipient', event.target.value)}
                    placeholder="sales@your-company.com"
                  />
                </div>

                <ToggleField
                  label="Send auto-reply to customer"
                  checked={form.contactAutoReplyEnabled}
                  onChange={(event) => updateField('contactAutoReplyEnabled', event.target.checked)}
                  helper="Automatically sends a confirmation email to the customer who submitted the form."
                />

                <div>
                  <label className="admin-label">Auto-reply Subject</label>
                  <input
                    className="admin-input"
                    value={form.contactAutoReplySubject || ''}
                    onChange={(event) => updateField('contactAutoReplySubject', event.target.value)}
                    placeholder="We received your message"
                  />
                </div>

                <div>
                  <label className="admin-label">Auto-reply Body</label>
                  <textarea
                    className="admin-textarea"
                    value={form.contactAutoReplyBody || ''}
                    onChange={(event) => updateField('contactAutoReplyBody', event.target.value)}
                  />
                  <p className="mt-2 text-xs text-steel">Available variables: {'{{name}}'}, {'{{siteName}}'}</p>
                </div>
              </div>
            </div>

            <div className="rounded-[1.5rem] border border-slate-200 bg-slate-50 p-4">
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-ember">Test Email</p>
              <div className="mt-4 flex flex-col gap-3 md:flex-row">
                <input
                  className="admin-input md:flex-1"
                  type="email"
                  value={testEmailTo}
                  onChange={(event) => setTestEmailTo(event.target.value)}
                  placeholder="recipient@example.com"
                />
                <button
                  type="button"
                  onClick={handleSendTestEmail}
                  disabled={testingEmail || !testEmailTo}
                  className="rounded-full border border-ink px-5 py-3 text-xs font-bold uppercase tracking-[0.18em] text-ink disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {testingEmail ? 'Sending...' : 'Send Test Email'}
                </button>
              </div>
            </div>
          </div>
        </section>

        <div className="xl:col-span-2">
          {error && <p className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}
          {message && <p className="rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">{message}</p>}

          <div className="mt-5 flex flex-wrap gap-3">
            <button disabled={saving} className="rounded-full bg-ink px-6 py-3 text-sm font-bold uppercase tracking-[0.18em] text-white disabled:opacity-50">
              {saving ? 'Saving...' : 'Save Settings'}
            </button>
          </div>

          <section className="mt-8 rounded-[2rem] border border-slate-200 bg-white p-6 shadow-card">
            <div className="flex items-center justify-between gap-3">
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-ember">Recent Email Logs</p>
              <button
                type="button"
                onClick={() => loadEmailLogs(logsPage)}
                className="rounded-full border border-slate-300 px-4 py-2 text-xs font-bold uppercase tracking-[0.14em] text-steel"
              >
                Refresh Logs
              </button>
            </div>

            {logsLoading ? (
              <p className="mt-4 text-sm text-steel">Loading logs...</p>
            ) : emailLogs.length === 0 ? (
              <p className="mt-4 rounded-xl border border-dashed border-slate-300 bg-slate-50 px-4 py-3 text-sm text-steel">No email logs yet.</p>
            ) : (
              <div className="mt-4 overflow-x-auto">
                <table className="min-w-full border-separate border-spacing-y-2 text-sm">
                  <thead>
                    <tr>
                      <th className="px-2 py-1 text-left text-xs font-bold uppercase tracking-[0.14em] text-steel">Time</th>
                      <th className="px-2 py-1 text-left text-xs font-bold uppercase tracking-[0.14em] text-steel">Type</th>
                      <th className="px-2 py-1 text-left text-xs font-bold uppercase tracking-[0.14em] text-steel">Status</th>
                      <th className="px-2 py-1 text-left text-xs font-bold uppercase tracking-[0.14em] text-steel">Recipient</th>
                      <th className="px-2 py-1 text-left text-xs font-bold uppercase tracking-[0.14em] text-steel">Subject</th>
                    </tr>
                  </thead>
                  <tbody>
                    {emailLogs.map((log) => (
                      <tr key={log.id} className="rounded-xl bg-slate-50">
                        <td className="whitespace-nowrap px-2 py-2 text-steel">{formatLogDate(log.createdAt)}</td>
                        <td className="px-2 py-2 text-ink">{log.type}</td>
                        <td className="px-2 py-2">
                          <span className={`rounded-full px-2.5 py-1 text-xs font-bold uppercase tracking-[0.12em] ${log.status === 'SUCCESS' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-600'}`}>
                            {log.status}
                          </span>
                        </td>
                        <td className="px-2 py-2 text-steel">{log.recipient}</td>
                        <td className="px-2 py-2 text-steel">
                          <p>{log.subject}</p>
                          {log.errorMessage && <p className="mt-1 text-xs text-red-600">{log.errorMessage}</p>}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {logsTotalPages > 1 && (
              <div className="mt-4 flex items-center justify-center gap-3">
                <button
                  type="button"
                  disabled={logsPage <= 0 || logsLoading}
                  onClick={() => loadEmailLogs(logsPage - 1)}
                  className="rounded-full border border-slate-300 px-4 py-2 text-xs font-bold uppercase tracking-[0.14em] text-steel disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Previous
                </button>
                <p className="text-xs font-bold uppercase tracking-[0.14em] text-steel">Page {logsPage + 1} / {logsTotalPages}</p>
                <button
                  type="button"
                  disabled={logsPage >= logsTotalPages - 1 || logsLoading}
                  onClick={() => loadEmailLogs(logsPage + 1)}
                  className="rounded-full border border-slate-300 px-4 py-2 text-xs font-bold uppercase tracking-[0.14em] text-steel disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Next
                </button>
              </div>
            )}
          </section>

          <section className="mt-8 rounded-[2rem] border border-slate-200 bg-slate-50 p-6">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-ember">Quick Navigation</p>
            <div className="mt-4 flex flex-wrap gap-2">
              {adminNavigation.map((item) => (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => navigate(`/admin/${item.key}`)}
                  className="rounded-full border border-slate-300 px-4 py-2 text-xs font-bold uppercase tracking-[0.18em] text-steel"
                >
                  {item.label}
                </button>
              ))}
            </div>
          </section>
        </div>
      </form>
    </div>
  );
}