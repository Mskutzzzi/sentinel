import { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { getReports, getReport } from '../../api/reports';
import { StatusBadge } from '../../components/StatusBadge';
import { useAuth } from '../../context/AuthContext';

function formatDate(d) {
  return new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

function ReportDrawer({ id, onClose }) {
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getReport(id).then(setReport).finally(() => setLoading(false));
  }, [id]);

  return (
    <>
      <div className="drawer-overlay" onClick={onClose} />
      <div className="drawer">
        <div className="drawer-header">
          <span className="drawer-title">Report Details</span>
          <button className="drawer-close" onClick={onClose}>✕</button>
        </div>

        {loading ? <p>Loading…</p> : !report ? <p>Not found.</p> : (
          <>
            <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
              <StatusBadge status={report.status} />
              <span style={{ fontSize: '0.8rem', color: 'var(--gray-400)' }}>
                {formatDate(report.created_at)}
              </span>
            </div>

            <div style={{ fontSize: '0.85rem', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              <div><strong>Category:</strong> {report.category?.replace('_', ' ')}</div>
              <div><strong>Location:</strong> {report.location}</div>
              <div><strong>Description:</strong> {report.description}</div>
              {report.admin_note && (
                <div className="alert alert-info" style={{ marginBottom: 0 }}>
                  <strong>Admin note:</strong> {report.admin_note}
                </div>
              )}
            </div>

            {report.photos?.length > 0 && (
              <div>
                <p style={{ fontSize: '0.85rem', fontWeight: 600, marginBottom: 6 }}>Photos</p>
                <div className="photo-grid">
                  {report.photos.map((p) => (
                    <img key={p.id} src={p.s3_url} alt="report" onClick={() => window.open(p.s3_url, '_blank')} />
                  ))}
                </div>
              </div>
            )}

            {report.audit_log?.length > 0 && (
              <div>
                <p style={{ fontSize: '0.85rem', fontWeight: 600, marginBottom: 10 }}>Activity</p>
                <ul className="audit-list">
                  {report.audit_log.map((e) => (
                    <li key={e.id} className="audit-item">
                      <span>Status changed to <strong>{e.new_status?.replace('_', ' ')}</strong></span>
                      {e.note && <div style={{ color: 'var(--gray-600)', marginTop: 2 }}>{e.note}</div>}
                      <div className="audit-meta">{e.changed_by_name} · {formatDate(e.changed_at)}</div>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </>
        )}
      </div>
    </>
  );
}

export default function DashboardPage() {
  const { user } = useAuth();
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedId, setSelectedId] = useState(null);
  const [filter, setFilter] = useState('all');
  const [searchParams] = useSearchParams();
  const justSubmitted = searchParams.get('submitted') === '1';

  useEffect(() => {
    getReports().then(setReports).finally(() => setLoading(false));
  }, []);

  const filtered = filter === 'all' ? reports : reports.filter(r => r.status === filter);

  return (
    <div className="main">
      <div className="container">
        <div className="page-header">
          <h1 className="page-title">My Reports</h1>
          <Link to="/report/new" className="btn btn-primary">+ New Report</Link>
        </div>

        {justSubmitted && (
          <div className="alert alert-success">
            ✅ Your report was submitted successfully. You'll receive a confirmation email shortly.
          </div>
        )}

        <div className="stats-grid" style={{ marginBottom: '1.25rem' }}>
          {['all', 'submitted', 'in_review', 'resolved'].map(s => (
            <div key={s} className="stat-card" style={{ cursor: 'pointer', borderColor: filter === s ? 'var(--blue)' : undefined }}
              onClick={() => setFilter(s)}>
              <div className="stat-label">{s === 'all' ? 'Total' : s.replace('_', ' ')}</div>
              <div className="stat-value">
                {s === 'all' ? reports.length : reports.filter(r => r.status === s).length}
              </div>
            </div>
          ))}
        </div>

        {loading ? (
          <div className="empty"><p>Loading reports…</p></div>
        ) : filtered.length === 0 ? (
          <div className="empty">
            <div className="empty-icon">📋</div>
            <p>{filter === 'all' ? "You haven't submitted any reports yet." : `No ${filter.replace('_', ' ')} reports.`}</p>
            {filter === 'all' && <Link to="/report/new" className="btn btn-primary" style={{ marginTop: '1rem' }}>Submit your first report</Link>}
          </div>
        ) : (
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Category</th>
                  <th>Location</th>
                  <th>Status</th>
                  <th>Date</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {filtered.map(r => (
                  <tr key={r.id}>
                    <td style={{ textTransform: 'capitalize' }}>{r.category?.replace('_', ' ')}</td>
                    <td style={{ color: 'var(--gray-600)', maxWidth: 200, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{r.location}</td>
                    <td><StatusBadge status={r.status} /></td>
                    <td style={{ color: 'var(--gray-400)', fontSize: '0.85rem' }}>{formatDate(r.created_at)}</td>
                    <td>
                      <button className="btn btn-outline btn-sm" onClick={() => setSelectedId(r.id)}>View</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {selectedId && <ReportDrawer id={selectedId} onClose={() => setSelectedId(null)} />}
    </div>
  );
}
