import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import axios from 'axios';
import PageHeader from '../components/PageHeader';
import Notice from '../components/Notice';

export default function ResetPassword() {
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [pending, setPending] = useState(false);
  const { token } = useParams();
  const navigate = useNavigate();

  const onSubmit = async (event) => {
    event.preventDefault();
    if (password.length < 8) {
      setError('Use at least 8 characters for the password.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Those passwords do not match.');
      return;
    }
    setError('');
    setPending(true);
    try {
      const res = await axios.post(`/api/auth/reset-password/${token}`, { password });
      setPending(false);
      navigate('/login', { state: { note: res.data.message || 'Password reset successfully' } });
    } catch (err) {
      setError(err.response?.data?.message || 'Reset failed');
      setPending(false);
    }
  };

  return (
    <div className="page">
      <div className="wrap narrow">
        <PageHeader
          kicker="Account"
          title="Reset password"
          lede="Choose a new password for your EventSphere account."
        />
        <form className="card form-card" onSubmit={onSubmit} noValidate>
          {error ? <Notice tone="error">{error}</Notice> : null}
          <div className="form">
            <label className="field">
              <span>New password</span>
              <input
                type="password"
                autoComplete="new-password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
              />
            </label>
            <label className="field">
              <span>Confirm password</span>
              <input
                type="password"
                autoComplete="new-password"
                value={confirmPassword}
                onChange={(event) => setConfirmPassword(event.target.value)}
              />
            </label>
            <button className="btn btn-primary" type="submit" disabled={pending}>
              {pending ? 'Saving…' : 'Reset password'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
