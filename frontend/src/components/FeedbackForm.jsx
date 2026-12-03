import { useState } from 'react';
import { Send } from 'lucide-react';
import Icon from './Icon';
import Notice from './Notice';
import { sendFeedback } from '../api/client';

const ROLES = ['Attendee', 'Exhibitor', 'Organizer', 'Visitor'];
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const EMPTY = {
  name: '',
  email: '',
  role: 'Attendee',
  subject: '',
  message: '',
};

export default function FeedbackForm({
  id = 'feedback',
  kind = 'support',
  title = 'Feedback and support',
  intro = 'Questions about a stand, a session, or getting onto the floor.',
  expoId = '',
  exhibitorId = '',
  subjectDefault = '',
}) {
  const [fields, setFields] = useState({ ...EMPTY, subject: subjectDefault });
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState(null);
  const [sending, setSending] = useState(false);

  const update = (key) => (event) => {
    setFields((current) => ({ ...current, [key]: event.target.value }));
    setErrors((current) => ({ ...current, [key]: undefined }));
  };

  const validate = () => {
    const next = {};
    if (!fields.name.trim()) next.name = 'Enter your name.';
    if (!EMAIL.test(fields.email.trim())) next.email = 'Enter a valid email so the desk can reply.';
    if (!fields.subject.trim()) next.subject = 'Add a subject.';
    if (fields.message.trim().length < 10) next.message = 'Write at least a short paragraph (10 characters).';
    return next;
  };

  const onSubmit = async (event) => {
    event.preventDefault();
    const next = validate();
    setErrors(next);
    setStatus(null);
    if (Object.keys(next).length) return;

    setSending(true);
    try {
      await sendFeedback({
        name: fields.name.trim(),
        email: fields.email.trim(),
        role: fields.role,
        subject: fields.subject.trim(),
        message: fields.message.trim(),
        kind,
        expoId: expoId || null,
        exhibitorId: exhibitorId || null,
        page: window.location.pathname,
      });
      setStatus({ tone: 'success', text: 'Sent. The desk has your message and will use the email you entered.' });
      setFields((current) => ({ ...current, subject: '', message: '' }));
    } catch {
      setStatus({
        tone: 'error',
        text: "We couldn't reach the feedback desk. Your message is still in the form — try again in a moment.",
      });
    } finally {
      setSending(false);
    }
  };

  return (
    <form id={id} className="card form-card" onSubmit={onSubmit} noValidate>
      <h2>{title}</h2>
      <p className="lede">{intro}</p>
      {status ? <Notice tone={status.tone}>{status.text}</Notice> : null}
      <div className="form">
        <div className="form-row">
          <label className="field">
            <span>Name</span>
            <input
              name="name"
              autoComplete="name"
              value={fields.name}
              onChange={update('name')}
              aria-invalid={Boolean(errors.name)}
            />
            {errors.name ? <small className="field-error">{errors.name}</small> : null}
          </label>
          <label className="field">
            <span>Email</span>
            <input
              name="email"
              type="email"
              autoComplete="email"
              value={fields.email}
              onChange={update('email')}
              aria-invalid={Boolean(errors.email)}
            />
            {errors.email ? <small className="field-error">{errors.email}</small> : null}
          </label>
        </div>
        <div className="form-row">
          <label className="field">
            <span>Role</span>
            <select name="role" value={fields.role} onChange={update('role')}>
              {ROLES.map((role) => (
                <option key={role} value={role}>{role}</option>
              ))}
            </select>
          </label>
          <label className="field">
            <span>Subject</span>
            <input
              name="subject"
              value={fields.subject}
              onChange={update('subject')}
              aria-invalid={Boolean(errors.subject)}
            />
            {errors.subject ? <small className="field-error">{errors.subject}</small> : null}
          </label>
        </div>
        <label className="field">
          <span>Message</span>
          <textarea
            name="message"
            rows={6}
            value={fields.message}
            onChange={update('message')}
            aria-invalid={Boolean(errors.message)}
          />
          {errors.message ? <small className="field-error">{errors.message}</small> : null}
        </label>
        <button className="btn btn-primary" type="submit" disabled={sending}>
          <Icon icon={Send} />
          {sending ? 'Sending…' : 'Send message'}
        </button>
      </div>
    </form>
  );
}
