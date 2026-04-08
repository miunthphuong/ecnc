import { useEffect, useState } from 'react';
import { adminService } from '../../services/adminService';

export default function AdminDashboardPage() {
  const [stats, setStats] = useState(null);

  useEffect(() => {
    adminService.getDashboard().then(setStats).catch(() => setStats({}));
  }, []);

  if (!stats) {
    return <p className="text-sm font-semibold uppercase tracking-[0.16em] text-steel">Loading dashboard...</p>;
  }

  const items = [
    ['Pages', stats.pages],
    ['Services', stats.services],
    ['Portfolio', stats.portfolioItems],
    ['Blog Posts', stats.blogPosts],
    ['Clients', stats.clients],
    ['Q&A', stats.qaItems],
    ['Users', stats.users],
  ];

  const emailFlags = [
    ['Email Enabled', stats.emailEnabled],
    ['SMTP Configured', stats.smtpConfigured],
    ['Contact Notify', stats.contactNotificationEnabled],
    ['Auto Reply', stats.contactAutoReplyEnabled],
  ];

  return (
    <div>
      <p className="text-xs font-bold uppercase tracking-[0.2em] text-ember">Admin Dashboard</p>
      <h1 className="mt-3 font-display text-4xl font-semibold text-ink">Content overview</h1>
      <div className="mt-8 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
        {items.map(([label, value]) => (
          <div key={label} className="rounded-[2rem] border border-slate-200 bg-slate-50 p-6">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-steel">{label}</p>
            <p className="mt-4 font-display text-4xl font-semibold text-ink">{value ?? 0}</p>
          </div>
        ))}
      </div>

      <div className="mt-10 rounded-[2rem] border border-slate-200 bg-white p-6">
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-ember">Email System Health</p>
        <div className="mt-5 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {emailFlags.map(([label, enabled]) => (
            <div key={label} className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3">
              <p className="text-xs font-bold uppercase tracking-[0.14em] text-steel">{label}</p>
              <p className={`mt-2 text-sm font-bold uppercase tracking-[0.14em] ${enabled ? 'text-green-700' : 'text-red-600'}`}>
                {enabled ? 'ON' : 'OFF'}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
