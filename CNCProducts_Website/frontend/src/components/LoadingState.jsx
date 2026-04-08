export default function LoadingState({ label = 'Loading content...' }) {
  return (
    <div className="flex min-h-[220px] items-center justify-center rounded-[2rem] border border-white/50 bg-white/70 shadow-card">
      <p className="text-sm font-semibold uppercase tracking-[0.16em] text-steel">{label}</p>
    </div>
  );
}
