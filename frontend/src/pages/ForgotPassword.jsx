import { useState } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import PageHeader from '../components/PageHeader';
import Notice from '../components/Notice';

export default function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [note, setNote] = useState('');
  const [pending, setPending] = useState(false);

  const onSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setNote('');
    if (!email.trim()) {
      setError('Enter the email for your account.');
      return;
    }
    setPending(true);
    try {
      const res = await axios.post('/api/auth/forgot-password', { email });
      setNote(res.data.message || 'Reset link sent to your email.');
    } catch (err) {
      setError(err.response?.data?.message || 'Something went wrong');
    } finally {
      setPending(false);
    }
  };

  return (
    <div className="page">
      <div className="wrap narrow">
        <PageHeader
          kicker="Account"
          title="Forgot password"
          lede="We will email a reset link if that address is registered."
        />
        <form className="card form-card" onSubmit={onSubmit} noValidate>
          {error ? <Notice tone="error">{error}</Notice> : null}
          {note ? <Notice tone="info">{note}</Notice> : null}
          <div className="form">
            <label className="field">
              <span>Email</span>
              <input
                type="email"
                autoComplete="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
              />
            </label>
            <button className="btn btn-primary" type="submit" disabled={pending}>
              {pending ? 'Sending…' : 'Send reset link'}
            </button>
          </div>
          <p className="hint"><Link to="/login">Back to login</Link></p>
        </form>
      </div>
    </div>
  );
}
