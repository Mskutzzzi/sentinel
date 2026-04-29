import { useState, useEffect } from 'react';
import { getReports, getReport, updateReport } from '../../api/reports';
import { StatusBadge } from '../../components/StatusBadge';

function formatDate(d) {
  return new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

function AdminDrawer({ id, onClose, onUpdated }) {
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({ status: '', admin_note: '' });
  const [success, setSuccess] = useState('');

  useEffect(() => {
    getReport(id).then((r) => {
      setReport(r);
      setForm({ status: r.status, admin_note: r.admin_note || '' });
    }).finally(() => setLoading(false));
  }, [id]);

  async function handleSave() {
    setSaving(true);
    setSuccess('');
    try {
      const updated = await updateReport(id, form);
      setReport(updated);
      setSuccess('Report updated successfully.');
      onUpdated(updated);
    } catch (err) {
      alert('Update failed: ' + (err.response?.data?.error || 'Server error'));
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      <div className="drawer-overlay" onClick={onClose} />
      <div className="drawer">
        <div className="drawer-header">
          <span className="drawer-title">Manage Report</span>
          <button className="drawer-close" onClick={onClose}>✕</button>
        </div>

        {loading ? <p>Loading…</p> : !report ? <p>Not found.</p> : (
          <>
            <div style={{ fontSize: '0.85rem', display: 'flex', flexDirection: 'column', gap: '0.5rem', background: 'var(--gray-50)', borderRadius: 'var(--radius)', padding: '0.9rem' }}>
              <div><strong>Submitted by:</strong> {report.submitted_by_name} ({report.submitted_by_email})</div>
              <div><strong>Category:</strong> {report.category?.replace('_', ' ')}</div>
              <div><strong>Location:</strong> {report.location}</div>
              <div><strong>Description:</strong> {report.description}</div>
              <div><strong>Submitted:</strong> {formatDate(report.created_at)}</div>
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

            <div style={{ borderTop: '1px solid var(--gray-200)', paddingTop: '1rem' }}>
              <p style={{ fontWeight: 600, marginBottom: '0.75rem', fontSize: '0.9rem' }}>Update Report</p>

              {success && <div className="alert alert-success" style={{ marginBottom: '0.75rem' }}>{success}</div>}

              <div className="form-group">
                <label className="form-label">Status</label>
                <select className="form-control" value={form.status}
                  onChange={(e) => setForm({ ...form, status: e.target.value })}>
                  <option value="submitted">Submitted</option>
                  <option value="in_review">In Review</option>
                  <option value="resolved">Resolved</option>
                  <option value="dismissed">Dismissed</option>
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Admin note <span style={{ color: 'var(--gray-400)', fontWeight: 400 }}>(visible to reporter)</span></label>
                <textarea className="form-control" rows={3} value={form.admin_note}
                  onChange={(e) => setForm({ ...form, admin_note: e.target.value })}
                  placeholder="Add an update for the reporter…" style={{ resize: 'vertical' }} />
              </div>

              <button className="btn btn-primary btn-full" onClick={handleSave} disabled={saving}>
                {saving ? <><span className="spinner" /> Saving…</> : 'Save Changes'}
              </button>
            </div>

            {report.audit_log?.length > 0 && (
              <div>
                <p style={{ fontSize: '0.85rem', fontWeight: 600, marginBottom: 10 }}>Activity log</p>
                <ul className="audit-list">
                  {report.audit_log.map((e) => (
                    <li key={e.id} className="audit-item">
                      <span>Status → <strong>{e.new_status?.replace('_', ' ')}</strong></span>
                      {e.note && <div style={{ color: 'var(--gray-600)', marginTop: 2, fontSize: '0.82rem' }}>{e.note}</div>}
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

export default function AdminDashboard() {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedId, setSelectedId] = useState(null);
  const [statusFilter, setStatusFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [search, setSearch] = useState('');

  useEffect(() => {
    getReports().then(setReports).finally(() => setLoading(false));
  }, []);

  function handleUpdated(updated) {
    setReports(prev => prev.map(r => r.id === updated.id ? { ...r, ...updated } : r));
  }

  const filtered = reports
    .filter(r => statusFilter === 'all' || r.status === statusFilter)
    .filter(r => categoryFilter === 'all' || r.category === categoryFilter)
    .filter(r => !search || r.location?.toLowerCase().includes(search.toLowerCase()) || r.description?.toLowerCase().includes(search.toLowerCase()) || r.submitted_by_name?.toLowerCase().includes(search.toLowerCase()));

  const counts = { all: reports.length, submitted: 0, in_review: 0, resolved: 0, dismissed: 0 };
  reports.forEach(r => { if (counts[r.status] !== undefined) counts[r.status]++; });

  return (
    <div className="main">
      <div className="container">
        <div className="page-header">
          <h1 className="page-title">Admin Dashboard</h1>
          <span style={{ color: 'var(--gray-400)', fontSize: '0.85rem' }}>{reports.length} total reports</span>
        </div>

        <div className="stats-grid">
          {[['Total', 'all'], ['Submitted', 'submitted'], ['In Review', 'in_review'], ['Resolved', 'resolved']].map(([label, key]) => (
            <div key={key} className="stat-card" style={{ cursor: 'pointer', borderColor: statusFilter === key ? 'var(--blue)' : undefined }}
              onClick={() => setStatusFilter(key)}>
              <div className="stat-label">{label}</div>
              <div className="stat-value">{counts[key]}</div>
            </div>
          ))}
        </div>

        <div className="filter-row">
          <input className="form-control" style={{ maxWidth: 240, padding: '0.4rem 0.75rem', fontSize: '0.875rem' }}
            placeholder="Search reports…" value={search} onChange={e => setSearch(e.target.value)} />
          <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)}>
            <option value="all">All statuses</option>
            <option value="submitted">Submitted</option>
            <option value="in_review">In Review</option>
            <option value="resolved">Resolved</option>
            <option value="dismissed">Dismissed</option>
          </select>
          <select value={categoryFilter} onChange={e => setCategoryFilter(e.target.value)}>
            <option value="all">All categories</option>
            <option value="lighting">Lighting</option>
            <option value="hazard">Hazard</option>
            <option value="suspicious_activity">Suspicious Activity</option>
            <option value="maintenance">Maintenance</option>
            <option value="other">Other</option>
          </select>
        </div>

        {loading ? (
          <div className="empty"><p>Loading…</p></div>
        ) : filtered.length === 0 ? (
          <div className="empty"><div className="empty-icon">🔍</div><p>No reports match your filters.</p></div>
        ) : (
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Reporter</th>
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
                    <td style={{ fontSize: '0.85rem' }}>
                      <div style={{ fontWeight: 500 }}>{r.submitted_by_name}</div>
                      <div style={{ color: 'var(--gray-400)', fontSize: '0.78rem' }}>{r.submitted_by_email}</div>
                    </td>
                    <td style={{ textTransform: 'capitalize', fontSize: '0.875rem' }}>{r.category?.replace('_', ' ')}</td>
                    <td style={{ color: 'var(--gray-600)', maxWidth: 180, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', fontSize: '0.875rem' }}>{r.location}</td>
                    <td><StatusBadge status={r.status} /></td>
                    <td style={{ color: 'var(--gray-400)', fontSize: '0.82rem' }}>{formatDate(r.created_at)}</td>
                    <td>
                      <button className="btn btn-outline btn-sm" onClick={() => setSelectedId(r.id)}>Manage</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {selectedId && (
        <AdminDrawer id={selectedId} onClose={() => setSelectedId(null)} onUpdated={handleUpdated} />
      )}
    </div>
  );
}
