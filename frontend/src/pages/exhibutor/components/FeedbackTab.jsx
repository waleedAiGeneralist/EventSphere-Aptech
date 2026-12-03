import React, { useState } from 'react';
import { apiClient } from '../api';

export default function FeedbackTab({ feedbackList, onRefresh, notify }) {
    const [form, setForm] = useState({
        category: 'support',
        rating: 5,
        subject: '',
        message: ''
    });
    const [submitting, setSubmitting] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSubmitting(true);
        try {
            await apiClient.post('/feedback', form);
            notify('success', 'Thank you! Your feedback/support request has been submitted.');
            setForm({ category: 'support', rating: 5, subject: '', message: '' });
            await onRefresh();
        } catch (err) {
            notify('error', err.response?.data?.message || 'Failed to submit feedback');
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="ep-grid-2">
            <div className="ep-card">
                <div className="ep-card-title">Submit Feedback or Support Ticket</div>
                <form onSubmit={handleSubmit} className="ep-stack">
                    <div className="ep-form-grid">
                        <div className="ep-field">
                            <label>Category</label>
                            <select
                                className="ep-select"
                                value={form.category}
                                onChange={(e) => setForm({ ...form, category: e.target.value })}
                            >
                                <option value="support">Booth / Event Support</option>
                                <option value="feature">Feature Suggestion</option>
                                <option value="bug">Report an Issue</option>
                                <option value="general">General Feedback</option>
                            </select>
                        </div>
                        <div className="ep-field">
                            <label>Portal Experience Rating</label>
                            <select
                                className="ep-select"
                                value={form.rating}
                                onChange={(e) => setForm({ ...form, rating: Number(e.target.value) })}
                            >
                                <option value={5}>5 — Excellent</option>
                                <option value={4}>4 — Good</option>
                                <option value={3}>3 — Average</option>
                                <option value={2}>2 — Needs Work</option>
                                <option value={1}>1 — Poor</option>
                            </select>
                        </div>
                    </div>

                    <div className="ep-field">
                        <label>Subject *</label>
                        <input
                            className="ep-input"
                            required
                            placeholder="Brief summary of your feedback or issue"
                            value={form.subject}
                            onChange={(e) => setForm({ ...form, subject: e.target.value })}
                        />
                    </div>

                    <div className="ep-field">
                        <label>Details *</label>
                        <textarea
                            className="ep-textarea"
                            required
                            placeholder="Share details so the EventSphere team can help..."
                            value={form.message}
                            onChange={(e) => setForm({ ...form, message: e.target.value })}
                        />
                    </div>

                    <button type="submit" className="ep-btn ep-btn-primary" disabled={submitting}>
                        {submitting ? 'Submitting...' : 'Submit Feedback'}
                    </button>
                </form>
            </div>

            <div className="ep-card">
                <div className="ep-card-title">My Submitted Feedback ({feedbackList.length})</div>
                {feedbackList.length === 0 ? (
                    <p className="ep-muted">You haven't submitted any feedback or support tickets yet.</p>
                ) : (
                    <div className="ep-stack">
                        {feedbackList.map(item => (
                            <div key={item._id} className="ep-list-item">
                                <div className="ep-between">
                                    <strong>{item.subject}</strong>
                                    <span className={`ep-badge ep-badge-${item.status}`}>{item.status}</span>
                                </div>
                                <div className="ep-muted" style={{ marginTop: 3 }}>
                                    {item.category} • Rating: {item.rating}/5 • {new Date(item.createdAt).toLocaleString()}
                                </div>
                                <p style={{ marginTop: 6, fontSize: 14 }}>{item.message}</p>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}
