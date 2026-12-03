import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import PageHeader from '../components/PageHeader';
import Notice from '../components/Notice';

function dashboardForRole(role) {
  if (role === 'admin') return '/admin';
  if (role === 'exhibutor' || role === 'exhibitor') return '/exhibutor';
  return '/attendee';
}

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [pending, setPending] = useState(false);
  const navigate = useNavigate();

  const onSubmit = async (event) => {
    event.preventDefault();
    if (!email.trim() || !password) {
      setError('Enter the email and password for your account.');
      return;
    }
    setError('');
    setPending(true);
    try {
      const res = await axios.post('/api/auth/login', { email, password });
      const role = res.data.data.role;
      localStorage.setItem('token', res.data.token);
      localStorage.setItem('role', role);
      navigate(dashboardForRole(role));
    } catch (err) {
      setError(err.response?.data?.message || 'Invalid credentials');
    } finally {
      setPending(false);
    }
  };

  return (
    <div className="page">
      <div className="wrap narrow">
        <PageHeader
          kicker="Account"
          title="Login"
          lede="Organizers, exhibitors, and attendees use the same door. Guest browsing stays open."
        />
        <form className="card form-card" onSubmit={onSubmit} noValidate>
          {error ? <Notice tone="error">{error}</Notice> : null}
          <div className="form">
            <label className="field">
              <span>Email</span>
              <input
                type="email"
                autoComplete="username"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
              />
            </label>
            <label className="field">
              <span>Password</span>
              <input
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
              />
            </label>
            <button className="btn btn-primary" type="submit" disabled={pending}>
              {pending ? 'Signing in…' : 'Login'}
            </button>
          </div>
          <p className="hint"><Link to="/forgot-password">Forgot password?</Link></p>
          <p className="hint">No account yet? <Link to="/register">Register</Link></p>
        </form>
      </div>
    </div>
  );
}
