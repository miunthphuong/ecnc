import { useEffect, useRef, useState } from 'react';
import { useAuth } from '../../hooks/useAuth';
import { adminService } from '../../services/adminService';
import DashboardCharts from '../../components/admin/DashboardCharts';

export default function AdminDashboardPage() {
  const { role } = useAuth();
  const [stats, setStats] = useState(null);
  const [rangeType, setRangeType] = useState('month');
  const [fromDate, setFromDate] = useState(() => defaultFrom('month'));
  const [toDate, setToDate] = useState(() => todayString());
  const [seedStatus, setSeedStatus] = useState('');
  const [isSeeding, setIsSeeding] = useState(false);
  const [reloadNonce, setReloadNonce] = useState(0);
  const [statsError, setStatsError] = useState('');
  const latestRequestRef = useRef(0);

  useEffect(() => {
    const params = buildDashboardParams(rangeType, fromDate, toDate);
    if (!params) {
      return;
    }

    const requestId = latestRequestRef.current + 1;
    latestRequestRef.current = requestId;

    adminService.getDashboard(params)
      .then((response) => {
        if (latestRequestRef.current === requestId) {
          setStats(response);
          setStatsError('');
        }
      })
      .catch(() => {
        if (latestRequestRef.current === requestId) {
          setStats((previous) => previous || {});
          setStatsError('Unable to load dashboard metrics right now. Please try again.');
        }
      });
  }, [fromDate, rangeType, reloadNonce, toDate]);

  if (!stats) {
    return <p className="rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-steel">Loading dashboard...</p>;
  }

  const items = [
    ['Pages', stats.pages],
    ['Services', stats.services],
    ['Portfolio', stats.portfolioItems],
    ['Blog Posts', stats.blogPosts],
    ['Clients', stats.clients],
    ['Q&A', stats.qaItems],
    ['Users', stats.users],
    ['Contact Submissions', stats.contactSubmissions],
  ];

  const emailFlags = [
    ['Email Enabled', stats.emailEnabled],
    ['SMTP Configured', stats.smtpConfigured],
    ['Contact Notify', stats.contactNotificationEnabled],
    ['Auto Reply', stats.contactAutoReplyEnabled],
  ];

  function applyPreset(nextRangeType) {
    const nextToDate = todayString();
    setRangeType(nextRangeType);
    setToDate(nextToDate);
    setFromDate(defaultFrom(nextRangeType, nextToDate));
  }

  function formatDateLabel(value) {
    if (!value) {
      return 'N/A';
    }
    return new Date(`${value}T00:00:00`).toLocaleDateString();
  }

  async function handleSeedTestData() {
    try {
      setIsSeeding(true);
      setSeedStatus('Seeding dashboard test data...');
      const message = await adminService.seedDashboardTestData();
      setSeedStatus(message || 'Dashboard test data seeded successfully.');
      setReloadNonce((value) => value + 1);
    } catch {
      setSeedStatus('Failed to seed dashboard test data. Please try again.');
    } finally {
      setIsSeeding(false);
    }
  }

  return (
    <div className="space-y-8">
      <section className="relative overflow-hidden rounded-[2rem] border border-slate-200 bg-white px-7 py-8 shadow-sm">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(166,109,47,0.16),transparent_40%)]" />
        <div className="relative">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-ember">Admin Dashboard</p>
          <h1 className="mt-3 font-display text-4xl font-semibold text-ink">CONTENT OVERVIEW</h1>
          <p className="mt-3 max-w-3xl text-sm leading-relaxed text-steel">
            Monitor content growth and inbound activity with range-based metrics and trend charts.
          </p>
        </div>
      </section>

      {statsError ? (
        <div className="rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p>{statsError}</p>
            <button
              type="button"
              onClick={() => setReloadNonce((value) => value + 1)}
              className="rounded-full border border-amber-300 px-4 py-2 text-xs font-bold uppercase tracking-[0.14em] text-amber-800"
            >
              Retry
            </button>
          </div>
        </div>
      ) : null}

      {rangeType === 'custom' && stats.fromDate && stats.toDate ? (
        <div className="mt-3 flex flex-wrap items-center gap-3 text-sm text-steel">
          <span className="rounded-full bg-slate-100 px-4 py-2 font-semibold">
            Showing data from {formatDateLabel(stats.fromDate)} to {formatDateLabel(stats.toDate)}
          </span>
        </div>
      ) : null}

      <div className="lift-card rounded-[2rem] border border-slate-200 bg-white p-6">
        <div className="flex flex-col gap-5 xl:flex-row xl:items-end xl:justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-ember">Report Range</p>
            <p className="mt-2 text-sm text-steel">View dashboard statistics by week, month, or a custom day range.</p>
          </div>

          <div className="flex flex-wrap gap-3">
            <button onClick={() => applyPreset('week')} className={`rounded-full px-4 py-2 text-xs font-bold uppercase tracking-[0.16em] transition ${rangeType === 'week' ? 'bg-ink text-white shadow-sm' : 'border border-slate-300 text-steel hover:border-slate-400 hover:bg-slate-50'}`}>
              This Week
            </button>
            <button onClick={() => applyPreset('month')} className={`rounded-full px-4 py-2 text-xs font-bold uppercase tracking-[0.16em] transition ${rangeType === 'month' ? 'bg-ink text-white shadow-sm' : 'border border-slate-300 text-steel hover:border-slate-400 hover:bg-slate-50'}`}>
              This Month
            </button>
            <button onClick={() => setRangeType('custom')} className={`rounded-full px-4 py-2 text-xs font-bold uppercase tracking-[0.16em] transition ${rangeType === 'custom' ? 'bg-ink text-white shadow-sm' : 'border border-slate-300 text-steel hover:border-slate-400 hover:bg-slate-50'}`}>
              Custom
            </button>
          </div>
        </div>

        {role === 'ADMIN' ? (
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3">
            <p className="text-sm text-steel">Need sample timeline records for charts? Seed synthetic dashboard test data.</p>
            <button
              onClick={handleSeedTestData}
              disabled={isSeeding}
              className="rounded-full bg-ink px-4 py-2 text-xs font-bold uppercase tracking-[0.14em] text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSeeding ? 'Seeding...' : 'Seed Test Data'}
            </button>
          </div>
        ) : null}

        {seedStatus ? (
          <p className="mt-3 text-xs font-semibold uppercase tracking-[0.12em] text-steel">{seedStatus}</p>
        ) : null}

        <div className={`mt-5 grid gap-4 ${rangeType === 'custom' ? 'md:grid-cols-2' : 'md:grid-cols-1'}`}>
          {rangeType === 'custom' ? (
            <>
              <div>
                <label className="admin-label">From</label>
                <input
                  type="date"
                  className="admin-input"
                  value={fromDate}
                  max={toDate || undefined}
                  onChange={(event) => {
                    applyCustomRange(event.target.value, toDate, setFromDate, setToDate);
                  }}
                />
              </div>
              <div>
                <label className="admin-label">To</label>
                <input
                  type="date"
                  className="admin-input"
                  value={toDate}
                  min={fromDate || undefined}
                  onChange={(event) => {
                    applyCustomRange(fromDate, event.target.value, setFromDate, setToDate);
                  }}
                />
              </div>
            </>
          ) : null}
        </div>
      </div>

      <section>
        <div className="flex items-end justify-between gap-4">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-ember">Key Metrics</p>
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-steel">Created in selected range</p>
        </div>
      <div className="mt-4 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {items.map(([label, value]) => (
          <div key={label} className="lift-card rounded-[1.6rem] border border-slate-200 bg-white p-5">
            <div className="flex items-center justify-between gap-3">
              <p className="text-xs font-bold uppercase tracking-[0.14em] text-steel">{label}</p>
              <span className="h-2.5 w-2.5 rounded-full bg-ember/60" />
            </div>
            <p className="mt-3 font-display text-4xl font-semibold text-ink">{value ?? 0}</p>
          </div>
        ))}
      </div>
      </section>

      <DashboardCharts trend={stats.trend} stats={stats} rangeType={stats.rangeType || rangeType} fromDate={stats.fromDate} toDate={stats.toDate} />

      <section className="lift-card rounded-[2rem] border border-slate-200 bg-white p-6">
        <div className="flex items-end justify-between gap-4">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-ember">Email System Health</p>
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-steel">Configuration status</p>
        </div>
        <div className="mt-5 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {emailFlags.map(([label, enabled]) => (
            <div key={label} className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3">
              <p className="text-xs font-bold uppercase tracking-[0.14em] text-steel">{label}</p>
              <span className={`mt-3 inline-flex rounded-full px-3 py-1 text-xs font-bold uppercase tracking-[0.14em] ${enabled ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                {enabled ? 'ON' : 'OFF'}
              </span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

function todayString() {
  return formatDateInput(new Date());
}

function defaultFrom(rangeType, endDate = todayString()) {
  const end = new Date(`${endDate}T00:00:00`);
  const days = rangeType === 'week' ? 6 : 29;
  end.setDate(end.getDate() - days);
  return formatDateInput(end);
}

function formatDateInput(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function buildDashboardParams(rangeType, fromDate, toDate) {
  if (rangeType !== 'custom') {
    return { rangeType };
  }

  if (!fromDate || !toDate) {
    return null;
  }

  if (fromDate <= toDate) {
    return {
      rangeType,
      from: fromDate,
      to: toDate,
    };
  }

  return {
    rangeType,
    from: toDate,
    to: fromDate,
  };
}

function applyCustomRange(nextFrom, nextTo, setFromDate, setToDate) {
  if (nextFrom && nextTo && nextTo < nextFrom) {
    return;
  }

  if (!nextFrom || !nextTo || nextFrom <= nextTo) {
    setFromDate(nextFrom);
    setToDate(nextTo);
    return;
  }

  setFromDate(nextTo);
  setToDate(nextFrom);
}
