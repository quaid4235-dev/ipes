import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';

export default function Login() {
  const { loggedIn, login } = useAuth();
  const navigate = useNavigate();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  if (loggedIn) return <Navigate to="/admin" replace />;

  async function onSubmit(e) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      await login(username, password);
      navigate('/admin');
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <>
      <a className="skip" href="#main">Skip to main content</a>
      <main id="main" className="section">
        <div className="container" style={{ maxWidth: 420 }}>
          <h1>IPES Admin login</h1>
          {error && <p className="alert alert-error" role="alert">{error}</p>}
          <form className="form" onSubmit={onSubmit} noValidate>
            <div className="field">
              <label htmlFor="username">Username</label>
              <input type="text" id="username" required autoComplete="username" value={username} onChange={(e) => setUsername(e.target.value)} />
            </div>
            <div className="field">
              <label htmlFor="password">Password</label>
              <input type="password" id="password" required autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} />
            </div>
            <button className="btn btn-teal" type="submit" disabled={submitting}>{submitting ? 'Signing in…' : 'Log in'}</button>
          </form>
        </div>
      </main>
    </>
  );
}
