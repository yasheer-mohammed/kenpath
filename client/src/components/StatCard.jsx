export default function StatCard({ label, value, suffix = '' }) {
  return (
    <div className="card-panel !p-3 sm:!p-4">
      <p className="text-xs font-medium uppercase tracking-wide text-slate-500">{label}</p>
      <p className="mt-1 font-display text-2xl font-semibold text-brand-800">
        {value == null || value === '' ? '—' : `${value}${suffix}`}
      </p>
    </div>
  );
}
