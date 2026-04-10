import { Link } from 'react-router-dom';

export default function LoadingState({ label = 'Loading content...', description = 'Please wait while we prepare the latest content.', actionLabel, actionTo = '/' }) {
  return (
    <div className="flex min-h-[220px] items-center justify-center rounded-[2rem] border border-white/50 bg-white/70 shadow-card">
      <div className="px-6 text-center">
        <div className="mx-auto h-10 w-10 rounded-full border-2 border-sand/30 border-t-ember animate-spin" />
        <p className="mt-5 text-sm font-semibold uppercase tracking-[0.16em] text-steel">{label}</p>
        <p className="mt-2 text-sm text-steel">{description}</p>
        {actionLabel && (
          <Link to={actionTo} className="mt-5 inline-flex rounded-full border border-slate-300 px-4 py-2 text-xs font-bold uppercase tracking-[0.14em] text-ink">
            {actionLabel}
          </Link>
        )}
      </div>
    </div>
  );
}
