import { slotLabel } from '../utils/slots';
import EmptyState from './EmptyState';
import LoadingBlock from './LoadingBlock';

export default function ReadingList({
  readings,
  loading,
  error,
  onEdit,
  onDelete,
  emptyTitle = 'No readings yet.',
  emptyDescription = 'Add your first glucose value using the form.',
}) {
  if (loading) {
    return <LoadingBlock label="Loading readings…" />;
  }

  return (
    <div className="space-y-3">
      {error ? (
        <p className="alert-error" role="alert">
          {error}
        </p>
      ) : null}

      {!error && readings.length === 0 ? (
        <EmptyState title={emptyTitle} description={emptyDescription} />
      ) : null}

      {readings.length > 0 ? (
        <>
          <div className="hidden overflow-x-auto md:block">
            <table className="min-w-full text-left text-sm">
              <thead className="border-b border-slate-200 text-slate-500">
                <tr>
                  <th className="px-2 py-3 font-medium">Date</th>
                  <th className="px-2 py-3 font-medium">Time slot</th>
                  <th className="px-2 py-3 font-medium">Value</th>
                  <th className="px-2 py-3 font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                {readings.map((reading) => (
                  <tr key={reading.id} className="border-b border-slate-100">
                    <td className="px-2 py-3">{reading.date}</td>
                    <td className="px-2 py-3">{reading.slotLabel || slotLabel(reading.slot)}</td>
                    <td className="px-2 py-3 font-semibold">{reading.value} mg/dl</td>
                    <td className="px-2 py-3">
                      <div className="flex flex-wrap gap-2">
                        <button type="button" className="btn-secondary !min-h-10 !px-3" onClick={() => onEdit(reading)}>
                          Edit
                        </button>
                        <button type="button" className="btn-danger !min-h-10 !px-3" onClick={() => onDelete(reading.id)}>
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <ul className="space-y-3 md:hidden">
            {readings.map((reading) => (
              <li key={reading.id} className="rounded-xl border border-slate-200 bg-slate-50 p-3">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-xs text-slate-500">{reading.date}</p>
                    <p className="font-display text-2xl font-semibold text-brand-800">
                      {reading.value} <span className="text-sm font-sans font-medium">mg/dl</span>
                    </p>
                    <p className="mt-1 text-sm text-slate-600">
                      {reading.slotLabel || slotLabel(reading.slot)}
                    </p>
                  </div>
                </div>
                <div className="mt-3 flex gap-2">
                  <button type="button" className="btn-secondary flex-1" onClick={() => onEdit(reading)}>
                    Edit
                  </button>
                  <button type="button" className="btn-danger flex-1" onClick={() => onDelete(reading.id)}>
                    Delete
                  </button>
                </div>
              </li>
            ))}
          </ul>
        </>
      ) : null}
    </div>
  );
}
