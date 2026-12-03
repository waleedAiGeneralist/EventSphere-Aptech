import { useState } from 'react';
import { Link } from 'react-router-dom';
import PageHeader from '../components/PageHeader';
import Notice from '../components/Notice';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [note, setNote] = useState('');

  const onSubmit = (event) => {
    event.preventDefault();
    setNote('');
    if (!email.trim() || !password) {
      setError('Enter the email and password for your account.');
      return;
    }
    setError('');
    setNote('Sign-in is not connected on this public preview. You can still browse expos, bookmark sessions, and write to the desk.');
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
          {note ? <Notice tone="info">{note}</Notice> : null}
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
            <button className="btn btn-primary" type="submit">Login</button>
          </div>
          <p className="hint">No account yet? <Link to="/register">Register</Link></p>
        </form>
      </div>
    </div>
  );
}
