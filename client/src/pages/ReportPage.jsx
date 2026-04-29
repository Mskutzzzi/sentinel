import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { createReport } from '../api/reports';

const CATEGORIES = [
  { value: 'lighting',            label: '💡 Poor Lighting',       desc: 'Broken, missing, or insufficient lighting' },
  { value: 'hazard',              label: '⚠️ Physical Hazard',      desc: 'Wet floors, broken equipment, unsafe areas' },
  { value: 'suspicious_activity', label: '👁️ Suspicious Activity',  desc: 'Unusual or concerning behavior' },
  { value: 'maintenance',         label: '🔧 Maintenance Issue',    desc: 'Broken fixtures, leaks, structural issues' },
  { value: 'other',               label: '📋 Other',                desc: 'Any other safety concern' },
];

export default function ReportPage() {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [form, setForm] = useState({ category: '', description: '', location: '' });
  const [photos, setPhotos] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  function handlePhotoChange(e) {
    const files = Array.from(e.target.files).slice(0, 5);
    setPhotos(files);
  }

  async function handleSubmit() {
    setError('');
    setLoading(true);
    try {
      const fd = new FormData();
      fd.append('category', form.category);
      fd.append('description', form.description);
      fd.append('location', form.location);
      photos.forEach((f) => fd.append('photos', f));
      await createReport(fd);
      navigate('/dashboard?submitted=1');
    } catch (err) {
      setError(err.response?.data?.errors?.[0]?.msg || err.response?.data?.error || 'Submission failed.');
      setStep(2);
    } finally {
      setLoading(false);
    }
  }

  const Steps = () => (
    <div className="steps">
      {['Category', 'Details', 'Review'].map((label, i) => {
        const n = i + 1;
        const cls = n < step ? 'step done' : n === step ? 'step active' : 'step';
        return (
          <>
            <div key={label} className={cls}>
              <div className="step-num">{n < step ? '✓' : n}</div>
              {label}
            </div>
            {i < 2 && <div className="step-sep" />}
          </>
        );
      })}
    </div>
  );

  return (
    <div className="main">
      <div className="container" style={{ maxWidth: 620 }}>
        <div className="page-header">
          <h1 className="page-title">New Safety Report</h1>
        </div>

        <div className="card">
          <Steps />

          {/* Step 1 — Category */}
          {step === 1 && (
            <div>
              <p style={{ marginBottom: '1rem', color: 'var(--gray-600)', fontSize: '0.9rem' }}>
                What type of safety concern are you reporting?
              </p>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
                {CATEGORIES.map((cat) => (
                  <label key={cat.value} style={{
                    display: 'flex', alignItems: 'center', gap: '0.75rem',
                    padding: '0.85rem 1rem', border: `2px solid ${form.category === cat.value ? 'var(--blue)' : 'var(--gray-200)'}`,
                    borderRadius: 'var(--radius)', cursor: 'pointer', background: form.category === cat.value ? 'var(--blue-lt)' : 'var(--white)',
                    transition: 'border-color 0.15s, background 0.15s',
                  }}>
                    <input type="radio" name="category" value={cat.value}
                      checked={form.category === cat.value}
                      onChange={(e) => setForm({ ...form, category: e.target.value })}
                      style={{ accentColor: 'var(--blue)' }} />
                    <div>
                      <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>{cat.label}</div>
                      <div style={{ fontSize: '0.8rem', color: 'var(--gray-600)' }}>{cat.desc}</div>
                    </div>
                  </label>
                ))}
              </div>
              <div style={{ marginTop: '1.25rem', display: 'flex', justifyContent: 'flex-end' }}>
                <button className="btn btn-primary" onClick={() => setStep(2)} disabled={!form.category}>
                  Next →
                </button>
              </div>
            </div>
          )}

          {/* Step 2 — Details */}
          {step === 2 && (
            <div>
              {error && <div className="alert alert-error">{error}</div>}
              <div className="form-group">
                <label className="form-label">Location *</label>
                <input type="text" className="form-control" placeholder="e.g. Building A, Parking Lot 3, Near Main Entrance"
                  value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} required />
              </div>
              <div className="form-group">
                <label className="form-label">Description *</label>
                <textarea className="form-control" rows={5}
                  placeholder="Describe the safety concern in as much detail as possible…"
                  value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })}
                  style={{ resize: 'vertical' }} required />
                <div style={{ fontSize: '0.78rem', color: 'var(--gray-400)', marginTop: 3 }}>
                  {form.description.length} / 2000 characters (min 10)
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Photos <span style={{ color: 'var(--gray-400)', fontWeight: 400 }}>(optional, up to 5)</span></label>
                <input type="file" accept="image/*" multiple onChange={handlePhotoChange}
                  style={{ fontSize: '0.875rem' }} />
                {photos.length > 0 && (
                  <div className="photo-grid" style={{ marginTop: 8 }}>
                    {photos.map((f, i) => (
                      <img key={i} src={URL.createObjectURL(f)} alt={f.name} />
                    ))}
                  </div>
                )}
              </div>
              <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'space-between', marginTop: '1rem' }}>
                <button className="btn btn-outline" onClick={() => setStep(1)}>← Back</button>
                <button className="btn btn-primary"
                  onClick={() => setStep(3)}
                  disabled={!form.location || form.description.length < 10}>
                  Review →
                </button>
              </div>
            </div>
          )}

          {/* Step 3 — Review */}
          {step === 3 && (
            <div>
              <p style={{ marginBottom: '1rem', color: 'var(--gray-600)', fontSize: '0.9rem' }}>
                Please review your report before submitting.
              </p>
              <div style={{ background: 'var(--gray-50)', borderRadius: 'var(--radius)', padding: '1rem', display: 'flex', flexDirection: 'column', gap: '0.6rem', fontSize: '0.9rem', marginBottom: '1.25rem' }}>
                <div><strong>Category:</strong> {CATEGORIES.find(c => c.value === form.category)?.label}</div>
                <div><strong>Location:</strong> {form.location}</div>
                <div><strong>Description:</strong> {form.description}</div>
                {photos.length > 0 && <div><strong>Photos:</strong> {photos.length} attached</div>}
              </div>
              <div className="alert alert-info" style={{ fontSize: '0.85rem' }}>
                This system is for <strong>non-emergency</strong> safety concerns only. If you are in immediate danger, call 911.
              </div>
              <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'space-between', marginTop: '1rem' }}>
                <button className="btn btn-outline" onClick={() => setStep(2)}>← Edit</button>
                <button className="btn btn-primary" onClick={handleSubmit} disabled={loading}>
                  {loading ? <><span className="spinner" /> Submitting…</> : 'Submit Report'}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
