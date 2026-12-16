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
import { api } from '../api';
import { useAuth } from '../auth';
import { todayLocal } from '../validation';

function Stat({ label, value, suffix }) {
  return (
    <div>
      <p className="muted">{label}</p>
      <p className="stat">{value == null ? '—' : `${value}${suffix || ''}`}</p>
    </div>
  );
}

function ReportCard({ title, report }) {
  if (!report) {
    return (
      <article className="card">
        <h2>{title}</h2>
        <p className="muted">Loading…</p>
      </article>
    );
  }

  return (
    <article className="card">
      <h2>{title}</h2>
      <p className="muted">{report.label}</p>
      {report.empty ? (
        <div className="empty">
          <p>No readings in this period.</p>
          <p className="muted">Add a reading to see highest, lowest and average values.</p>
        </div>
      ) : (
        <div className="stats-grid">
          <Stat label="Highest" value={report.highest} suffix=" mg/dl" />
          <Stat label="Lowest" value={report.lowest} suffix=" mg/dl" />
          <Stat label="Average" value={report.average} suffix=" mg/dl" />
          <Stat label="Readings" value={report.count} />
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
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;

    async function loadReports() {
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
      }
    }

    loadReports();
    return () => {
      cancelled = true;
    };
  }, [date, token]);

  return (
    <div className="reports">
      <div className="list-header">
        <div>
          <h1>Reports</h1>
          <p className="muted">Daily, month-to-date and previous-month summaries.</p>
        </div>
        <label className="inline-filter">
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
        <p className="alert" role="alert">
          {error}
        </p>
      ) : null}

      <div className="report-grid">
        <ReportCard title="Daily" report={daily} />
        <ReportCard title="Month-to-date" report={monthToDate} />
        <ReportCard title="Monthly" report={monthly} />
      </div>

      <section className="card">
        <h2>Readings this month</h2>
        {series.length === 0 ? (
          <div className="empty">
            <p>No readings to chart yet.</p>
            <p className="muted">Once you add readings, a line chart of daily averages will appear here.</p>
          </div>
        ) : (
          <div className="chart-wrap">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={series} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="label" interval="preserveStartEnd" minTickGap={24} tick={{ fontSize: 11 }} />
                <YAxis domain={[40, 600]} width={36} tick={{ fontSize: 11 }} />
                <Tooltip />
                <Line type="monotone" dataKey="average" stroke="#0f766e" strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        )}
      </section>

      <section className="card">
        <h2>Daily readings</h2>
        {!daily || daily.empty ? (
          <div className="empty">
            <p>No readings on this date.</p>
          </div>
        ) : (
          <>
            <div className="table-wrap desktop-only">
              <table>
                <thead>
                  <tr>
                    <th>Slot</th>
                    <th>Value</th>
                  </tr>
                </thead>
                <tbody>
                  {daily.readings.map((reading) => (
                    <tr key={reading.id}>
                      <td>{reading.slotLabel}</td>
                      <td>{reading.value} mg/dl</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <ul className="report-reading-list">
              {daily.readings.map((reading) => (
                <li className="report-reading-card" key={reading.id}>
                  <span>{reading.slotLabel}</span>
                  <strong>{reading.value} mg/dl</strong>
                </li>
              ))}
            </ul>
          </>
        )}
      </section>
    </div>
  );
}
