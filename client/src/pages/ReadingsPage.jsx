import { useEffect, useState } from 'react';
import ReadingForm from '../components/ReadingForm';
import ReadingList from '../components/ReadingList';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';

export default function ReadingsPage() {
  const { token } = useAuth();
  const [readings, setReadings] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 });
  const [page, setPage] = useState(1);
  const [filterDate, setFilterDate] = useState('');
  const [editing, setEditing] = useState(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(true);

  async function loadReadings(nextPage = page, date = filterDate) {
    setLoading(true);
    setError('');
    try {
      const result = await api.listReadings(token, {
        page: nextPage,
        limit: 10,
        date: date || undefined,
      });
      setReadings(result.data);
      setPagination(result.pagination);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadReadings(page, filterDate);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, filterDate, token]);

  async function handleCreate(payload) {
    await api.createReading(token, payload);
    setSuccess('Reading saved.');
    setPage(1);
    await loadReadings(1, filterDate);
  }

  async function handleUpdate(payload) {
    await api.updateReading(token, editing.id, payload);
    setEditing(null);
    setSuccess('Reading updated.');
    await loadReadings(page, filterDate);
  }

  async function handleDelete(id) {
    const confirmed = window.confirm('Delete this reading?');
    if (!confirmed) return;
    try {
      await api.deleteReading(token, id);
      setSuccess('Reading deleted.');
      await loadReadings(page, filterDate);
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="grid gap-5 lg:grid-cols-[minmax(0,22rem)_minmax(0,1fr)]">
      <section>
        {editing ? (
          <ReadingForm
            key={`edit-${editing.id}`}
            initialValue={{
              date: editing.date,
              slot: editing.slot,
              value: String(editing.value),
            }}
            submitLabel="Update reading"
            onSubmit={handleUpdate}
            onCancel={() => setEditing(null)}
          />
        ) : (
          <ReadingForm key="new" submitLabel="Add reading" onSubmit={handleCreate} />
        )}
      </section>

      <section className="card-panel space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="font-display text-xl font-semibold text-brand-900">Reading history</h2>
            <p className="text-sm text-slate-500">Your personal glucose log</p>
          </div>
          <label className="field max-w-xs">
            Filter by date
            <input
              type="date"
              value={filterDate}
              onChange={(event) => {
                setPage(1);
                setFilterDate(event.target.value);
              }}
            />
          </label>
        </div>

        {success ? (
          <p className="alert-success" role="status">
            {success}
          </p>
        ) : null}

        <ReadingList
          readings={readings}
          loading={loading}
          error={error}
          onEdit={(reading) => {
            setSuccess('');
            setEditing(reading);
          }}
          onDelete={handleDelete}
        />

        <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
          <button
            type="button"
            className="btn-secondary"
            disabled={page <= 1}
            onClick={() => setPage((current) => current - 1)}
          >
            Previous
          </button>
          <span className="text-sm text-slate-600">
            Page {pagination.page} of {pagination.totalPages} · {pagination.total} readings
          </span>
          <button
            type="button"
            className="btn-secondary"
            disabled={page >= pagination.totalPages}
            onClick={() => setPage((current) => current + 1)}
          >
            Next
          </button>
        </div>
      </section>
    </div>
  );
}
