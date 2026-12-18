export default function LoadingBlock({ label = 'Loading…' }) {
  return (
    <div className="flex items-center gap-3 rounded-xl bg-slate-50 px-4 py-6 text-sm text-slate-600">
      <span
        className="inline-block h-4 w-4 animate-spin rounded-full border-2 border-brand-700 border-r-transparent"
        aria-hidden="true"
      />
      <span>{label}</span>
    </div>
  );
}
