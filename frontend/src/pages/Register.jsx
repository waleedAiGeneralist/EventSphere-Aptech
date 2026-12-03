import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import PageHeader from '../components/PageHeader';
import Notice from '../components/Notice';

const ROLES = [
  { label: 'Attendee', value: 'attendee' },
  { label: 'Exhibitor', value: 'exhibutor' },
];

export default function Register() {
  const [fields, setFields] = useState({ name: '', email: '', role: 'attendee', password: '', confirm: '' });
  const [error, setError] = useState('');
  const [note, setNote] = useState('');
  const [pending, setPending] = useState(false);
  const navigate = useNavigate();

  const update = (key) => (event) => setFields((current) => ({ ...current, [key]: event.target.value }));

  const onSubmit = async (event) => {
    event.preventDefault();
    setNote('');
    if (!fields.name.trim() || !fields.email.trim()) {
      setError('Enter your name and email.');
      return;
    }
    if (fields.password.length < 8) {
      setError('Use at least 8 characters for the password.');
      return;
    }
    if (fields.password !== fields.confirm) {
      setError('Those passwords do not match.');
      return;
    }
    setError('');
    setPending(true);
    try {
      await axios.post('/api/auth/register', {
        name: fields.name,
        email: fields.email,
        password: fields.password,
        role: fields.role,
      });
      setNote('Account created. You can log in now.');
      navigate('/login');
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed');
    } finally {
      setPending(false);
    }
  };

  return (
    <div className="page">
      <div className="wrap narrow">
        <PageHeader
          kicker="Account"
          title="Register"
          lede="Tell us the role you are coming as. Organizer accounts are created by an administrator."
        />
        <form className="card form-card" onSubmit={onSubmit} noValidate>
          {error ? <Notice tone="error">{error}</Notice> : null}
          {note ? <Notice tone="info">{note}</Notice> : null}
          <div className="form">
            <label className="field">
              <span>Name</span>
              <input autoComplete="name" value={fields.name} onChange={update('name')} />
            </label>
            <label className="field">
              <span>Email</span>
              <input type="email" autoComplete="email" value={fields.email} onChange={update('email')} />
            </label>
            <label className="field">
              <span>Role</span>
              <select value={fields.role} onChange={update('role')}>
                {ROLES.map((role) => (
                  <option key={role.value} value={role.value}>{role.label}</option>
                ))}
              </select>
            </label>
            <label className="field">
              <span>Password</span>
              <input type="password" autoComplete="new-password" value={fields.password} onChange={update('password')} />
            </label>
            <label className="field">
              <span>Confirm password</span>
              <input type="password" autoComplete="new-password" value={fields.confirm} onChange={update('confirm')} />
            </label>
            <button className="btn btn-primary" type="submit" disabled={pending}>
              {pending ? 'Creating account…' : 'Create account'}
            </button>
          </div>
          <p className="hint">Already registered? <Link to="/login">Login</Link></p>
        </form>
      </div>
    </div>
  );
}
