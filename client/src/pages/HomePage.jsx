import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function HomePage() {
  const { user } = useAuth();

  return (
    <div className="main">
      <div className="container" style={{ maxWidth: 700, textAlign: 'center', paddingTop: '3rem' }}>
        <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>🛡️</div>
        <h1 style={{ fontSize: '2rem', fontWeight: 800, marginBottom: '0.75rem', color: 'var(--gray-800)' }}>
          Sentinel Campus Safety
        </h1>
        <p style={{ fontSize: '1.05rem', color: 'var(--gray-600)', marginBottom: '2rem', lineHeight: 1.7 }}>
          A centralized system for reporting non-emergency safety concerns — broken lighting, hazards,
          suspicious activity, and maintenance issues — so they get resolved faster.
        </p>
        <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'center', flexWrap: 'wrap' }}>
          {user ? (
            <>
              <Link to="/report/new" className="btn btn-primary">Submit a Report</Link>
              <Link to="/dashboard" className="btn btn-outline">My Reports</Link>
            </>
          ) : (
            <>
              <Link to="/register" className="btn btn-primary">Get Started</Link>
              <Link to="/login" className="btn btn-outline">Sign In</Link>
            </>
          )}
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '1rem', marginTop: '3rem', textAlign: 'left' }}>
          {[
            { icon: '📋', title: 'Easy reporting', desc: 'Submit concerns in under 2 minutes with our guided form.' },
            { icon: '🔔', title: 'Email updates', desc: 'Get notified as your report is reviewed and resolved.' },
            { icon: '📊', title: 'Trend insights', desc: 'Admins track patterns to prioritize safety improvements.' },
            { icon: '🔒', title: 'Secure & private', desc: 'Role-based access ensures your data stays protected.' },
          ].map(f => (
            <div key={f.title} className="card" style={{ textAlign: 'left' }}>
              <div style={{ fontSize: '1.5rem', marginBottom: '0.5rem' }}>{f.icon}</div>
              <div style={{ fontWeight: 600, marginBottom: '0.3rem' }}>{f.title}</div>
              <div style={{ fontSize: '0.85rem', color: 'var(--gray-600)' }}>{f.desc}</div>
            </div>
          ))}
        </div>

        <p style={{ marginTop: '2.5rem', fontSize: '0.8rem', color: 'var(--gray-400)' }}>
          For emergencies, always call <strong>911</strong>. This system is for non-emergency reports only.
        </p>
      </div>
    </div>
  );
}
