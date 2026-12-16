import { useEffect, useState } from 'react';
import ReadingForm from '../components/ReadingForm';
import { api } from '../api';
import { useAuth } from '../auth';
import { slotLabel } from '../slots';

export default function DashboardPage() {
  const { token } = useAuth();
  const [readings, setReadings] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 });
  const [page, setPage] = useState(1);
  const [filterDate, setFilterDate] = useState('');
  const [editing, setEditing] = useState(null);
  const [error, setError] = useState('');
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
    setPage(1);
    await loadReadings(1, filterDate);
  }

  async function handleUpdate(payload) {
    await api.updateReading(token, editing.id, payload);
    setEditing(null);
    await loadReadings(page, filterDate);
  }

  async function handleDelete(id) {
    const confirmed = window.confirm('Delete this reading?');
    if (!confirmed) return;
    try {
      await api.deleteReading(token, id);
      await loadReadings(page, filterDate);
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="dashboard">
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

      <section className="card">
        <div className="list-header">
          <h2>Your readings</h2>
          <label className="inline-filter">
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

        {error ? (
          <p className="alert" role="alert">
            {error}
          </p>
        ) : null}

        {loading ? <p className="muted">Loading readings…</p> : null}

        {!loading && readings.length === 0 ? (
          <div className="empty">
            <p>No readings yet.</p>
            <p className="muted">Add your first glucose value using the form.</p>
          </div>
        ) : null}

        {!loading && readings.length > 0 ? (
          <>
            <div className="table-wrap desktop-only">
              <table>
                <thead>
                  <tr>
                    <th>Date</th>
                    <th>Slot</th>
                    <th>Value</th>
                    <th></th>
                  </tr>
                </thead>
                <tbody>
                  {readings.map((reading) => (
                    <tr key={reading.id}>
                      <td>{reading.date}</td>
                      <td>{reading.slotLabel || slotLabel(reading.slot)}</td>
                      <td>{reading.value} mg/dl</td>
                      <td className="row-actions">
                        <button type="button" className="secondary" onClick={() => setEditing(reading)}>
                          Edit
                        </button>
                        <button type="button" className="danger" onClick={() => handleDelete(reading.id)}>
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <ul className="reading-list">
              {readings.map((reading) => (
                <li className="reading-card" key={reading.id}>
                  <div className="reading-card-top">
                    <div>
                      <p className="muted">{reading.date}</p>
                      <p className="reading-value">{reading.value} mg/dl</p>
                    </div>
                    <span>{reading.slotLabel || slotLabel(reading.slot)}</span>
                  </div>
                  <div className="row-actions">
                    <button type="button" className="secondary" onClick={() => setEditing(reading)}>
                      Edit
                    </button>
                    <button type="button" className="danger" onClick={() => handleDelete(reading.id)}>
                      Delete
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          </>
        ) : null}

        <div className="pager">
          <button
            type="button"
            className="secondary"
            disabled={page <= 1}
            onClick={() => setPage((current) => current - 1)}
          >
            Previous
          </button>
          <span>
            Page {pagination.page} of {pagination.totalPages} · {pagination.total} readings
          </span>
          <button
            type="button"
            className="secondary"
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
