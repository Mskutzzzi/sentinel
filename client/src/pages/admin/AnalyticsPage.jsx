import { useState, useEffect } from 'react';
import { getAnalytics } from '../../api/reports';
import {
  Chart as ChartJS,
  CategoryScale, LinearScale, BarElement, LineElement,
  PointElement, ArcElement, Title, Tooltip, Legend,
} from 'chart.js';
import { Bar, Line, Doughnut } from 'react-chartjs-2';

ChartJS.register(CategoryScale, LinearScale, BarElement, LineElement, PointElement, ArcElement, Title, Tooltip, Legend);

const COLORS = ['#1a56db', '#0e9f6e', '#c27803', '#e02424', '#7e3af2'];

function formatWeek(isoString) {
  const d = new Date(isoString);
  return `${d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}`;
}

export default function AnalyticsPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    getAnalytics().then(setData).catch(() => setError('Failed to load analytics.')).finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="main"><div className="container"><div className="empty"><p>Loading analytics…</p></div></div></div>;
  if (error)   return <div className="main"><div className="container"><div className="alert alert-error">{error}</div></div></div>;

  const { byCategory, byStatus, weekly, totals } = data;

  const categoryChart = {
    labels: byCategory.map(r => r.category.replace('_', ' ')),
    datasets: [{
      label: 'Reports',
      data: byCategory.map(r => Number(r.count)),
      backgroundColor: COLORS,
      borderRadius: 6,
    }],
  };

  const weeklyChart = {
    labels: weekly.map(r => formatWeek(r.week)),
    datasets: [{
      label: 'Submissions',
      data: weekly.map(r => Number(r.count)),
      borderColor: '#1a56db',
      backgroundColor: 'rgba(26,86,219,0.08)',
      tension: 0.4,
      fill: true,
      pointRadius: 4,
      pointBackgroundColor: '#1a56db',
    }],
  };

  const statusChart = {
    labels: byStatus.map(r => r.status.replace('_', ' ')),
    datasets: [{
      data: byStatus.map(r => Number(r.count)),
      backgroundColor: ['#1a56db', '#c27803', '#0e9f6e', '#9ca3af'],
      borderWidth: 0,
    }],
  };

  const chartOpts = {
    responsive: true,
    plugins: { legend: { display: false } },
    scales: { x: { grid: { display: false } }, y: { beginAtZero: true, ticks: { precision: 0 } } },
  };

  return (
    <div className="main">
      <div className="container">
        <div className="page-header">
          <h1 className="page-title">Analytics</h1>
          <span style={{ fontSize: '0.85rem', color: 'var(--gray-400)' }}>Last updated: {new Date().toLocaleDateString()}</span>
        </div>

        <div className="stats-grid">
          {[
            ['Total Reports',    totals.total],
            ['Last 7 Days',      totals.last_7_days],
            ['In Review',        totals.in_review],
            ['Resolved',         totals.resolved],
          ].map(([label, val]) => (
            <div key={label} className="stat-card">
              <div className="stat-label">{label}</div>
              <div className="stat-value">{val}</div>
            </div>
          ))}
        </div>

        <div className="charts-grid">
          <div className="card">
            <h3 style={{ fontSize: '0.9rem', fontWeight: 600, marginBottom: '1rem', color: 'var(--gray-600)' }}>
              Reports by Category
            </h3>
            {byCategory.length === 0
              ? <div className="empty"><p>No data yet.</p></div>
              : <Bar data={categoryChart} options={chartOpts} />
            }
          </div>

          <div className="card">
            <h3 style={{ fontSize: '0.9rem', fontWeight: 600, marginBottom: '1rem', color: 'var(--gray-600)' }}>
              Status Breakdown
            </h3>
            {byStatus.length === 0
              ? <div className="empty"><p>No data yet.</p></div>
              : (
                <div style={{ maxWidth: 240, margin: '0 auto' }}>
                  <Doughnut data={statusChart} options={{ responsive: true, plugins: { legend: { position: 'bottom' } } }} />
                </div>
              )
            }
          </div>
        </div>

        <div className="card" style={{ marginTop: '1rem' }}>
          <h3 style={{ fontSize: '0.9rem', fontWeight: 600, marginBottom: '1rem', color: 'var(--gray-600)' }}>
            Weekly Submissions (last 8 weeks)
          </h3>
          {weekly.length === 0
            ? <div className="empty"><p>No data yet.</p></div>
            : <Line data={weeklyChart} options={{ ...chartOpts, plugins: { legend: { display: false } } }} />
          }
        </div>
      </div>
    </div>
  );
}
