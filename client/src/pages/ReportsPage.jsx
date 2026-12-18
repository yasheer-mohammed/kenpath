import { useEffect, useState } from 'react';
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import StatCard from '../components/StatCard';
import EmptyState from '../components/EmptyState';
import LoadingBlock from '../components/LoadingBlock';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { todayLocal } from '../utils/validation';

function ReportSection({ title, report, loading }) {
  if (loading || !report) {
    return (
      <article className="card-panel">
        <h2 className="font-display text-lg font-semibold text-brand-900">{title}</h2>
        <LoadingBlock label="Loading report…" />
      </article>
    );
  }

  return (
    <article className="card-panel space-y-3">
      <div>
        <h2 className="font-display text-lg font-semibold text-brand-900">{title}</h2>
        <p className="text-sm text-slate-500">{report.label}</p>
      </div>
      {report.empty ? (
        <EmptyState
          title="No readings in this period."
          description="Add a reading to see highest, lowest and average values."
        />
      ) : (
        <div className="grid grid-cols-2 gap-3">
          <StatCard label="Highest" value={report.highest} suffix=" mg/dl" />
          <StatCard label="Lowest" value={report.lowest} suffix=" mg/dl" />
          <StatCard label="Average" value={report.average} suffix=" mg/dl" />
          <StatCard label="Readings" value={report.count} />
        </div>
      )}
    </article>
  );
}

export default function ReportsPage() {
  const { token } = useAuth();
  const [date, setDate] = useState(todayLocal());
  const [daily, setDaily] = useState(null);
  const [monthToDate, setMonthToDate] = useState(null);
  const [monthly, setMonthly] = useState(null);
  const [series, setSeries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;

    async function loadReports() {
      setLoading(true);
      setError('');
      try {
        const [dailyResult, monthToDateResult, monthlyResult, seriesResult] = await Promise.all([
          api.dailyReport(token, date),
          api.monthToDateReport(token, date),
          api.monthlyReport(token, date),
          api.monthSeries(token, date),
        ]);
        if (!cancelled) {
          setDaily(dailyResult.data);
          setMonthToDate(monthToDateResult.data);
          setMonthly(monthlyResult.data);
          setSeries(seriesResult.data.series);
        }
      } catch (err) {
        if (!cancelled) {
          setError(err.message);
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    loadReports();
    return () => {
      cancelled = true;
    };
  }, [date, token]);

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-3xl font-semibold text-brand-900">Reports</h1>
          <p className="text-slate-600">Daily, month-to-date and previous-month summaries.</p>
        </div>
        <label className="field max-w-xs">
          Selected date
          <input
            type="date"
            value={date}
            max={todayLocal()}
            onChange={(event) => setDate(event.target.value)}
          />
        </label>
      </div>

      {error ? (
        <p className="alert-error" role="alert">
          {error}
        </p>
      ) : null}

      <div className="grid gap-4 lg:grid-cols-3">
        <ReportSection title="Daily" report={daily} loading={loading} />
        <ReportSection title="Month-to-date" report={monthToDate} loading={loading} />
        <ReportSection title="Monthly (previous month)" report={monthly} loading={loading} />
      </div>

      <section className="card-panel">
        <h2 className="mb-3 font-display text-lg font-semibold text-brand-900">
          Daily averages this month
        </h2>
        {loading ? <LoadingBlock /> : null}
        {!loading && series.length === 0 ? (
          <EmptyState
            title="No readings to chart yet."
            description="Once you add readings, a line chart of daily averages will appear here."
          />
        ) : null}
        {!loading && series.length > 0 ? (
          <div className="h-64 w-full min-w-0 sm:h-80">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={series} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="label" interval="preserveStartEnd" minTickGap={24} tick={{ fontSize: 11 }} />
                <YAxis domain={[40, 600]} width={36} tick={{ fontSize: 11 }} />
                <Tooltip />
                <Line type="monotone" dataKey="average" stroke="#0f766e" strokeWidth={2} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        ) : null}
      </section>

      <section className="card-panel">
        <h2 className="mb-3 font-display text-lg font-semibold text-brand-900">Daily readings</h2>
        {loading ? <LoadingBlock /> : null}
        {!loading && (!daily || daily.empty) ? (
          <EmptyState title="No readings on this date." />
        ) : null}
        {!loading && daily && !daily.empty ? (
          <ul className="space-y-2">
            {daily.readings.map((reading) => (
              <li
                key={reading.id}
                className="flex items-center justify-between rounded-xl bg-slate-50 px-3 py-2 text-sm"
              >
                <span>{reading.slotLabel}</span>
                <strong>{reading.value} mg/dl</strong>
              </li>
            ))}
          </ul>
        ) : null}
      </section>
    </div>
  );
}
