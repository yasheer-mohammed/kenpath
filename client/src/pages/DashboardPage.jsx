import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import StatCard from '../components/StatCard';
import LoadingBlock from '../components/LoadingBlock';
import EmptyState from '../components/EmptyState';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import { todayLocal } from '../utils/validation';
import { slotLabel } from '../utils/slots';

const TABS = [
  { id: 'daily', label: 'Daily' },
  { id: 'mtd', label: 'Month to date' },
  { id: 'monthly', label: 'Monthly' },
];

export default function DashboardPage() {
  const { user, token } = useAuth();
  const [date, setDate] = useState(todayLocal());
  const [tab, setTab] = useState('daily');
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;

    async function load() {
      setLoading(true);
      setError('');
      try {
        let result;
        if (tab === 'daily') {
          result = await api.dailyReport(token, date);
        } else if (tab === 'mtd') {
          result = await api.monthToDateReport(token, date);
        } else {
          result = await api.monthlyReport(token, date);
        }
        if (!cancelled) {
          setReport(result.data);
        }
      } catch (err) {
        if (!cancelled) {
          setError(err.message);
          setReport(null);
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, [token, date, tab]);

  return (
    <div className="space-y-5">
      <section className="card-panel">
        <p className="text-sm text-slate-500">Welcome back</p>
        <h1 className="font-display text-3xl font-semibold text-brand-900">{user?.name}</h1>
        <p className="mt-1 text-slate-600">Track your glucose and review today&apos;s trends.</p>
        <div className="mt-4 flex flex-wrap gap-2">
          <Link to="/readings" className="btn-primary">
            Add reading
          </Link>
          <Link to="/reports" className="btn-secondary">
            View reports
          </Link>
        </div>
      </section>

      <section className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="font-display text-xl font-semibold text-brand-900">Summary</h2>
          <p className="text-sm text-slate-500">{report?.label || 'Select a date and report type'}</p>
        </div>
        <label className="field max-w-xs">
          Date
          <input
            type="date"
            value={date}
            max={todayLocal()}
            onChange={(event) => setDate(event.target.value)}
          />
        </label>
      </section>

      <div className="flex gap-2 overflow-x-auto pb-1">
        {TABS.map((item) => (
          <button
            key={item.id}
            type="button"
            className={tab === item.id ? 'btn-primary whitespace-nowrap' : 'btn-secondary whitespace-nowrap'}
            onClick={() => setTab(item.id)}
          >
            {item.label}
          </button>
        ))}
      </div>

      {error ? (
        <p className="alert-error" role="alert">
          {error}
        </p>
      ) : null}

      {loading ? <LoadingBlock label="Loading summary…" /> : null}

      {!loading && report ? (
        report.empty ? (
          <EmptyState
            title="No readings in this period."
            description="Add a reading to see highest, lowest and average values."
          />
        ) : (
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            <StatCard label="Highest" value={report.highest} suffix=" mg/dl" />
            <StatCard label="Lowest" value={report.lowest} suffix=" mg/dl" />
            <StatCard label="Average" value={report.average} suffix=" mg/dl" />
            <StatCard label="Total" value={report.count} />
          </div>
        )
      ) : null}

      {!loading && tab === 'daily' && report && !report.empty ? (
        <section className="card-panel">
          <h3 className="mb-3 font-display text-lg font-semibold text-brand-900">Today&apos;s readings</h3>
          <ul className="space-y-2">
            {report.readings.map((reading) => (
              <li
                key={reading.id}
                className="flex items-center justify-between rounded-xl bg-slate-50 px-3 py-2 text-sm"
              >
                <span>{reading.slotLabel || slotLabel(reading.slot)}</span>
                <strong>{reading.value} mg/dl</strong>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </div>
  );
}
