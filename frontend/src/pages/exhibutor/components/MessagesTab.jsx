import React, { useEffect, useState } from 'react';
import { apiClient } from '../api';

export default function MessagesTab({
    user,
    messages,
    contacts,
    neighbors,
    prefillDraft,
    onClearPrefill,
    onRefresh,
    notify
}) {
    const [filter, setFilter] = useState('all');
    const [sending, setSending] = useState(false);
    const [form, setForm] = useState({
        recipientId: '',
        channelType: 'organizer_support',
        expoId: '',
        boothId: '',
        subject: '',
        body: ''
    });

    useEffect(() => {
        if (prefillDraft) {
            setForm({
                recipientId: prefillDraft.recipientId || '',
                channelType: prefillDraft.channelType || 'exhibitor_collab',
                expoId: prefillDraft.expoId || '',
                boothId: prefillDraft.boothId || '',
                subject: prefillDraft.subject || '',
                body: prefillDraft.body || ''
            });
        } else if (!form.recipientId && contacts?.organizers?.[0]?._id) {
            setForm(prev => ({
                ...prev,
                recipientId: contacts.organizers[0]._id,
                channelType: 'organizer_support'
            }));
        }
    }, [prefillDraft, contacts]);

    const handleRecipientChange = (recipientId) => {
        const isOrganizer = (contacts?.organizers || []).some(o => o._id === recipientId);
        setForm(prev => ({
            ...prev,
            recipientId,
            channelType: isOrganizer ? 'organizer_support' : 'exhibitor_collab'
        }));
    };

    const handleSend = async (e) => {
        e.preventDefault();
        if (!form.recipientId) {
            notify('error', 'Please select a recipient');
            return;
        }
        setSending(true);
        try {
            await apiClient.post('/messages', form);
            notify('success', 'Message sent!');
            setForm(prev => ({ ...prev, subject: '', body: '' }));
            if (prefillDraft) onClearPrefill();
            await onRefresh();
        } catch (err) {
            notify('error', err.response?.data?.message || 'Failed to send message');
        } finally {
            setSending(false);
        }
    };

    const handleMarkRead = async (msgId) => {
        try {
            await apiClient.put(`/messages/${msgId}/read`);
            await onRefresh();
        } catch (err) {
            notify('error', err.response?.data?.message || 'Could not mark message as read');
        }
    };

    const handleReply = (msg) => {
        const otherUser = msg.sender?._id === user?._id ? msg.recipient : msg.sender;
        if (!otherUser?._id) return;
        setForm({
            recipientId: otherUser._id,
            channelType: msg.channelType || 'general',
            expoId: msg.expo?._id || '',
            boothId: msg.booth?._id || '',
            subject: msg.subject.startsWith('Re:') ? msg.subject : `Re: ${msg.subject}`,
            body: ''
        });
    };

    const filteredMessages = messages.filter(m => {
        if (filter === 'inbox') return m.recipient?._id === user?._id;
        if (filter === 'sent') return m.sender?._id === user?._id;
        if (filter === 'organizer') return m.channelType === 'organizer_support';
        if (filter === 'neighbors') return m.channelType === 'exhibitor_collab';
        return true;
    });

    return (
        <div className="ep-stack">
            <div className="ep-grid-2">
                <div className="ep-card">
                    <div className="ep-card-title">Send Inquiry or Collaboration Message</div>
                    <form onSubmit={handleSend} className="ep-stack" style={{ gap: 12 }}>
                        <div className="ep-field">
                            <label>Recipient (Organizer or Exhibitor)</label>
                            <select
                                className="ep-select"
                                required
                                value={form.recipientId}
                                onChange={(e) => handleRecipientChange(e.target.value)}
                            >
                                <option value="">Select recipient...</option>
                                <optgroup label="Event Organizers / Support">
                                    {(contacts?.organizers || []).map(org => (
                                        <option key={org._id} value={org._id}>
                                            {org.name} ({org.email}) — Organizer
                                        </option>
                                    ))}
                                </optgroup>
                                <optgroup label="Neighboring & Fellow Exhibitors">
                                    {(contacts?.exhibitors || []).map(ex => (
                                        <option key={ex._id} value={ex._id}>
                                            {ex.companyName} ({ex.name}) {ex.booths?.[0] ? `• Booth ${ex.booths[0].boothNumber}` : ''}
                                        </option>
                                    ))}
                                </optgroup>
                            </select>
                        </div>

                        <div className="ep-field">
                            <label>Channel</label>
                            <select
                                className="ep-select"
                                value={form.channelType}
                                onChange={(e) => setForm({ ...form, channelType: e.target.value })}
                            >
                                <option value="organizer_support">Organizer Inquiry / Support</option>
                                <option value="exhibitor_collab">Exhibitor Collaboration</option>
                            </select>
                        </div>

                        <div className="ep-field">
                            <label>Subject *</label>
                            <input
                                className="ep-input"
                                required
                                placeholder="e.g. Booth power setup inquiry / Joint demo collaboration"
                                value={form.subject}
                                onChange={(e) => setForm({ ...form, subject: e.target.value })}
                            />
                        </div>

                        <div className="ep-field">
                            <label>Message *</label>
                            <textarea
                                className="ep-textarea"
                                required
                                placeholder="Write your message..."
                                value={form.body}
                                onChange={(e) => setForm({ ...form, body: e.target.value })}
                            />
                        </div>

                        <button type="submit" className="ep-btn ep-btn-primary" disabled={sending}>
                            {sending ? 'Sending...' : 'Send Message'}
                        </button>
                    </form>
                </div>

                <div className="ep-card">
                    <div className="ep-card-title">
                        <span>Neighboring Exhibitors & Contact Exchange</span>
                        <span className="ep-muted">{neighbors.length} active</span>
                    </div>
                    {neighbors.length === 0 ? (
                        <p className="ep-muted">No neighboring exhibitors in your expos yet. Reserve a booth to view adjacent exhibitors.</p>
                    ) : (
                        <div className="ep-stack" style={{ gap: 10, maxHeight: 390, overflowY: 'auto' }}>
                            {neighbors.map(nb => (
                                <div key={nb._id} className="ep-list-item">
                                    <div className="ep-between">
                                        <div>
                                            <strong>{nb.exhibitorProfile?.companyName || nb.reservedBy?.name}</strong>
                                            {nb.isAdjacent && (
                                                <span className="ep-badge ep-badge-approved" style={{ marginLeft: 8 }}>
                                                    Adjacent to {nb.myBoothNumber}
                                                </span>
                                            )}
                                            <div className="ep-muted">
                                                Booth {nb.boothNumber} ({nb.zone}) • {nb.expo?.title}
                                            </div>
                                        </div>
                                        <button
                                            type="button"
                                            className="ep-btn ep-btn-outline ep-btn-sm"
                                            onClick={() => setForm({
                                                recipientId: nb.reservedBy?._id,
                                                channelType: 'exhibitor_collab',
                                                expoId: nb.expo?._id || '',
                                                boothId: nb._id,
                                                subject: `Collaboration from Booth ${nb.myBoothNumber || 'Exhibitor'}`,
                                                body: ''
                                            })}
                                        >
                                            Message
                                        </button>
                                    </div>
                                    <div className="ep-muted" style={{ marginTop: 6 }}>
                                        {nb.exhibitorProfile?.industry} • {nb.exhibitorProfile?.contactEmail || nb.reservedBy?.email}
                                        {nb.exhibitorProfile?.contactPhone ? ` • ${nb.exhibitorProfile.contactPhone}` : ''}
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>

            <div className="ep-card">
                <div className="ep-between" style={{ marginBottom: 14 }}>
                    <h3>Conversation History ({filteredMessages.length})</h3>
                    <div className="ep-row">
                        {['all', 'inbox', 'sent', 'organizer', 'neighbors'].map(f => (
                            <button
                                key={f}
                                type="button"
                                className={`ep-btn ep-btn-sm ${filter === f ? 'ep-btn-primary' : 'ep-btn-outline'}`}
                                onClick={() => setFilter(f)}
                            >
                                {f.charAt(0).toUpperCase() + f.slice(1)}
                            </button>
                        ))}
                    </div>
                </div>

                {filteredMessages.length === 0 ? (
                    <p className="ep-muted">No messages match the current filter.</p>
                ) : (
                    <div className="ep-stack">
                        {filteredMessages.map(msg => {
                            const isIncoming = msg.recipient?._id === user?._id;
                            return (
                                <div key={msg._id} className={`ep-list-item ${isIncoming && !msg.read ? 'unread' : ''}`}>
                                    <div className="ep-between">
                                        <div>
                                            <strong>{msg.subject}</strong>
                                            {isIncoming && !msg.read && (
                                                <span className="ep-badge ep-badge-pending" style={{ marginLeft: 8 }}>Unread</span>
                                            )}
                                        </div>
                                        <span className="ep-badge ep-badge-info">
                                            {msg.channelType === 'organizer_support' ? 'Organizer Support' : 'Exhibitor Collab'}
                                        </span>
                                    </div>
                                    <div className="ep-muted" style={{ marginTop: 3 }}>
                                        {isIncoming
                                            ? `From: ${msg.senderCompany || msg.sender?.name} (${msg.sender?.email})`
                                            : `To: ${msg.recipientCompany || msg.recipient?.name} (${msg.recipient?.email})`}
                                        {msg.expo?.title ? ` • ${msg.expo.title}` : ''}
                                        {msg.booth?.boothNumber ? ` • Booth ${msg.booth.boothNumber}` : ''}
                                        {' • '}
                                        {new Date(msg.createdAt).toLocaleString()}
                                    </div>
                                    <p style={{ marginTop: 8, fontSize: 14 }}>{msg.body}</p>
                                    <div className="ep-row" style={{ marginTop: 10 }}>
                                        <button type="button" className="ep-btn ep-btn-outline ep-btn-sm" onClick={() => handleReply(msg)}>
                                            Reply
                                        </button>
                                        {isIncoming && !msg.read && (
                                            <button type="button" className="ep-btn ep-btn-success ep-btn-sm" onClick={() => handleMarkRead(msg._id)}>
                                                Mark as Read
                                            </button>
                                        )}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>
        </div>
    );
}
