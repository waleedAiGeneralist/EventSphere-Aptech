import React, { useState } from 'react';
import { apiClient } from '../api';

export default function ExposTab({
    expos,
    applications,
    profile,
    user,
    onRefresh,
    onGoToFloorPlan,
    notify
}) {
    const [search, setSearch] = useState('');
    const [statusFilter, setStatusFilter] = useState('all');
    const [applyModalExpo, setApplyModalExpo] = useState(null);
    const [availableBooths, setAvailableBooths] = useState([]);
    const [scheduleModalExpo, setScheduleModalExpo] = useState(null);
    const [submitting, setSubmitting] = useState(false);

    const [applyForm, setApplyForm] = useState({
        companyName: '',
        industry: 'Technology',
        contactPerson: '',
        contactEmail: '',
        contactPhone: '',
        productsText: '',
        preferredBoothType: 'Standard',
        preferredBooth: '',
        notes: '',
        docName: '',
        docUrl: ''
    });

    const openApplyModal = async (expo) => {
        setApplyModalExpo(expo);
        setApplyForm({
            companyName: profile?.companyName || '',
            industry: profile?.industry || 'Technology',
            contactPerson: profile?.contactPerson || user?.name || '',
            contactEmail: profile?.contactEmail || user?.email || '',
            contactPhone: profile?.contactPhone || '',
            productsText: (profile?.productsServices || []).map(p => p.name).join(', '),
            preferredBoothType: 'Standard',
            preferredBooth: '',
            notes: '',
            docName: profile?.documents?.[0]?.name || 'Business Registration Certificate',
            docUrl: profile?.documents?.[0]?.fileUrl || 'https://example.com/registration.pdf'
        });

        try {
            const res = await apiClient.get(`/expos/${expo._id}`);
            const booths = (res.data.data?.booths || []).filter(b => b.status === 'available');
            setAvailableBooths(booths);
        } catch {
            setAvailableBooths([]);
        }
    };

    const handleApplySubmit = async (e) => {
        e.preventDefault();
        if (!applyModalExpo) return;
        setSubmitting(true);
        try {
            const productsServices = applyForm.productsText
                .split(',')
                .map(s => s.trim())
                .filter(Boolean);

            const docs = [
                ...(profile?.documents || []),
                ...(applyForm.docName && applyForm.docUrl && !(profile?.documents || []).some(d => d.name === applyForm.docName)
                    ? [{ name: applyForm.docName, docType: 'Registration Document', fileUrl: applyForm.docUrl }]
                    : [])
            ];

            await apiClient.post('/exhibutor/applications', {
                expoId: applyModalExpo._id,
                companyName: applyForm.companyName,
                industry: applyForm.industry,
                contactPerson: applyForm.contactPerson,
                contactEmail: applyForm.contactEmail,
                contactPhone: applyForm.contactPhone,
                productsServices,
                documents: docs,
                preferredBoothType: applyForm.preferredBoothType,
                preferredBooth: applyForm.preferredBooth || null,
                notes: applyForm.notes
            });

            notify('success', `Application submitted for ${applyModalExpo.title}!`);
            setApplyModalExpo(null);
            await onRefresh();
        } catch (err) {
            notify('error', err.response?.data?.message || 'Failed to submit application');
        } finally {
            setSubmitting(false);
        }
    };

    const handleWithdraw = async (appId) => {
        try {
            await apiClient.delete(`/exhibutor/applications/${appId}`);
            notify('success', 'Application withdrawn');
            await onRefresh();
        } catch (err) {
            notify('error', err.response?.data?.message || 'Could not withdraw application');
        }
    };

    const filteredExpos = expos.filter(expo => {
        const matchesStatus = statusFilter === 'all' || expo.status === statusFilter;
        const q = search.toLowerCase();
        const matchesSearch = !q ||
            expo.title.toLowerCase().includes(q) ||
            expo.location.toLowerCase().includes(q) ||
            (expo.theme || '').toLowerCase().includes(q);
        return matchesStatus && matchesSearch;
    });

    return (
        <div className="ep-stack">
            <div className="ep-card">
                <div className="ep-between">
                    <div>
                        <h3>Available Expos & Trade Shows</h3>
                        <p className="ep-muted">Browse upcoming events, review required documents, and submit your exhibitor registration.</p>
                    </div>
                    <div className="ep-row">
                        <input
                            className="ep-input"
                            style={{ width: 220 }}
                            placeholder="Search title, city, theme..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                        />
                        <select
                            className="ep-select"
                            style={{ width: 150 }}
                            value={statusFilter}
                            onChange={(e) => setStatusFilter(e.target.value)}
                        >
                            <option value="all">All Statuses</option>
                            <option value="upcoming">Upcoming</option>
                            <option value="ongoing">Ongoing</option>
                            <option value="completed">Completed</option>
                        </select>
                    </div>
                </div>
            </div>

            <div className="ep-grid-2">
                {filteredExpos.map(expo => {
                    const existingApp = applications.find(a => a.expo?._id === expo._id);
                    return (
                        <div key={expo._id} className="ep-card ep-stack" style={{ gap: 10 }}>
                            <div className="ep-between">
                                <span className="ep-chip">{expo.category || 'Expo'}</span>
                                <span className={`ep-badge ep-badge-${expo.status === 'upcoming' ? 'info' : 'approved'}`}>
                                    {expo.status}
                                </span>
                            </div>
                            <div>
                                <h3 style={{ fontSize: 18 }}>{expo.title}</h3>
                                {expo.theme && <p className="ep-muted" style={{ marginTop: 2 }}>{expo.theme}</p>}
                            </div>
                            <p style={{ fontSize: 14, color: '#334155' }}>{expo.description}</p>
                            <div className="ep-stack" style={{ gap: 4, fontSize: 13, color: '#475569' }}>
                                <div><strong>Dates:</strong> {new Date(expo.startDate).toLocaleDateString()} – {new Date(expo.endDate).toLocaleDateString()}</div>
                                <div><strong>Venue:</strong> {expo.venue || expo.location} ({expo.location})</div>
                                <div><strong>Booths:</strong> {expo.boothStats?.available ?? 0} available of {expo.boothStats?.total ?? 0}</div>
                                {expo.requiredDocuments?.length > 0 && (
                                    <div><strong>Required Docs:</strong> {expo.requiredDocuments.join(', ')}</div>
                                )}
                            </div>
                            <div className="ep-row" style={{ marginTop: 4 }}>
                                {existingApp ? (
                                    <>
                                        <span className={`ep-badge ep-badge-${existingApp.status}`}>
                                            Application: {existingApp.status}
                                        </span>
                                        <button
                                            className="ep-btn ep-btn-primary ep-btn-sm"
                                            onClick={() => onGoToFloorPlan(expo._id)}
                                        >
                                            {existingApp.assignedBooth ? `View Booth ${existingApp.assignedBooth.boothNumber}` : 'View Floor Plan'}
                                        </button>
                                    </>
                                ) : (
                                    <>
                                        <button className="ep-btn ep-btn-primary ep-btn-sm" onClick={() => openApplyModal(expo)}>
                                            Register / Apply for Expo
                                        </button>
                                        <button className="ep-btn ep-btn-outline ep-btn-sm" onClick={() => onGoToFloorPlan(expo._id)}>
                                            Preview Floor Plan
                                        </button>
                                    </>
                                )}
                                {expo.schedule?.length > 0 && (
                                    <button className="ep-btn ep-btn-outline ep-btn-sm" onClick={() => setScheduleModalExpo(expo)}>
                                        Schedule ({expo.schedule.length})
                                    </button>
                                )}
                            </div>
                        </div>
                    );
                })}
            </div>

            <div className="ep-card">
                <div className="ep-card-title">My Expo Applications ({applications.length})</div>
                {applications.length === 0 ? (
                    <p className="ep-muted">You haven't applied to any expos yet.</p>
                ) : (
                    <div className="ep-stack">
                        {applications.map(app => (
                            <div key={app._id} className="ep-list-item">
                                <div className="ep-between">
                                    <div>
                                        <strong>{app.expo?.title}</strong>
                                        <div className="ep-muted">
                                            Applied as <strong>{app.companyName}</strong> • Preferred: {app.preferredBoothType}
                                            {app.preferredBooth ? ` (${app.preferredBooth.boothNumber})` : ''}
                                        </div>
                                    </div>
                                    <span className={`ep-badge ep-badge-${app.status}`}>{app.status}</span>
                                </div>
                                {app.adminRemarks && (
                                    <div className="ep-muted" style={{ marginTop: 6 }}>
                                        <strong>Organizer Remarks:</strong> {app.adminRemarks}
                                    </div>
                                )}
                                <div className="ep-row" style={{ marginTop: 10 }}>
                                    {app.assignedBooth ? (
                                        <>
                                            <span className="ep-chip">Assigned Booth: {app.assignedBooth.boothNumber} ({app.assignedBooth.zone})</span>
                                            <button className="ep-btn ep-btn-outline ep-btn-sm" onClick={() => onGoToFloorPlan(app.expo?._id)}>
                                                Manage Booth
                                            </button>
                                        </>
                                    ) : app.status === 'approved' ? (
                                        <button className="ep-btn ep-btn-success ep-btn-sm" onClick={() => onGoToFloorPlan(app.expo?._id)}>
                                            Select & Reserve Booth on Floor Plan
                                        </button>
                                    ) : null}
                                    {app.status === 'pending' && (
                                        <button className="ep-btn ep-btn-danger ep-btn-sm" onClick={() => handleWithdraw(app._id)}>
                                            Withdraw Application
                                        </button>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {applyModalExpo && (
                <div className="ep-modal-backdrop" onClick={() => setApplyModalExpo(null)}>
                    <div className="ep-modal" onClick={(e) => e.stopPropagation()}>
                        <div className="ep-between" style={{ marginBottom: 14 }}>
                            <h3>Register for {applyModalExpo.title}</h3>
                            <button className="ep-btn ep-btn-outline ep-btn-sm" onClick={() => setApplyModalExpo(null)}>Close</button>
                        </div>
                        <form onSubmit={handleApplySubmit} className="ep-stack">
                            <div className="ep-form-grid">
                                <div className="ep-field">
                                    <label>Company Name *</label>
                                    <input
                                        className="ep-input"
                                        required
                                        value={applyForm.companyName}
                                        onChange={(e) => setApplyForm({ ...applyForm, companyName: e.target.value })}
                                    />
                                </div>
                                <div className="ep-field">
                                    <label>Industry</label>
                                    <input
                                        className="ep-input"
                                        value={applyForm.industry}
                                        onChange={(e) => setApplyForm({ ...applyForm, industry: e.target.value })}
                                    />
                                </div>
                                <div className="ep-field">
                                    <label>Contact Person</label>
                                    <input
                                        className="ep-input"
                                        value={applyForm.contactPerson}
                                        onChange={(e) => setApplyForm({ ...applyForm, contactPerson: e.target.value })}
                                    />
                                </div>
                                <div className="ep-field">
                                    <label>Contact Email *</label>
                                    <input
                                        type="email"
                                        className="ep-input"
                                        required
                                        value={applyForm.contactEmail}
                                        onChange={(e) => setApplyForm({ ...applyForm, contactEmail: e.target.value })}
                                    />
                                </div>
                                <div className="ep-field">
                                    <label>Contact Phone</label>
                                    <input
                                        className="ep-input"
                                        value={applyForm.contactPhone}
                                        onChange={(e) => setApplyForm({ ...applyForm, contactPhone: e.target.value })}
                                    />
                                </div>
                                <div className="ep-field">
                                    <label>Preferred Booth Type</label>
                                    <select
                                        className="ep-select"
                                        value={applyForm.preferredBoothType}
                                        onChange={(e) => setApplyForm({ ...applyForm, preferredBoothType: e.target.value })}
                                    >
                                        <option value="Standard">Standard (3x3m)</option>
                                        <option value="Corner">Corner (3x3m)</option>
                                        <option value="Premium">Premium (6x3m)</option>
                                        <option value="Island">Island (6x6m)</option>
                                    </select>
                                </div>
                            </div>

                            <div className="ep-field">
                                <label>Preferred Available Booth (Optional)</label>
                                <select
                                    className="ep-select"
                                    value={applyForm.preferredBooth}
                                    onChange={(e) => setApplyForm({ ...applyForm, preferredBooth: e.target.value })}
                                >
                                    <option value="">No specific booth preference</option>
                                    {availableBooths.map(b => (
                                        <option key={b._id} value={b._id}>
                                            {b.boothNumber} — {b.type} ({b.size}) • {b.zone} • ${b.price}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div className="ep-field">
                                <label>Products / Services to Showcase (comma-separated)</label>
                                <input
                                    className="ep-input"
                                    value={applyForm.productsText}
                                    onChange={(e) => setApplyForm({ ...applyForm, productsText: e.target.value })}
                                    placeholder="e.g. Cloud Analytics, AI Chatbot, POS Hardware"
                                />
                            </div>

                            <div className="ep-form-grid">
                                <div className="ep-field">
                                    <label>Supporting Document Name</label>
                                    <input
                                        className="ep-input"
                                        value={applyForm.docName}
                                        onChange={(e) => setApplyForm({ ...applyForm, docName: e.target.value })}
                                    />
                                </div>
                                <div className="ep-field">
                                    <label>Document Link / Reference</label>
                                    <input
                                        className="ep-input"
                                        value={applyForm.docUrl?.startsWith('data:') ? 'Profile file attached' : applyForm.docUrl}
                                        onChange={(e) => setApplyForm({ ...applyForm, docUrl: e.target.value })}
                                    />
                                </div>
                            </div>

                            <div className="ep-field">
                                <label>Additional Notes for Organizer</label>
                                <textarea
                                    className="ep-textarea"
                                    value={applyForm.notes}
                                    onChange={(e) => setApplyForm({ ...applyForm, notes: e.target.value })}
                                    placeholder="Power requirements, demo setup notes, etc."
                                />
                            </div>

                            <div className="ep-row" style={{ justifyContent: 'flex-end' }}>
                                <button type="button" className="ep-btn ep-btn-outline" onClick={() => setApplyModalExpo(null)}>
                                    Cancel
                                </button>
                                <button type="submit" className="ep-btn ep-btn-primary" disabled={submitting}>
                                    {submitting ? 'Submitting...' : 'Submit Expo Application'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {scheduleModalExpo && (
                <div className="ep-modal-backdrop" onClick={() => setScheduleModalExpo(null)}>
                    <div className="ep-modal" onClick={(e) => e.stopPropagation()}>
                        <div className="ep-between" style={{ marginBottom: 14 }}>
                            <h3>Event Schedule — {scheduleModalExpo.title}</h3>
                            <button className="ep-btn ep-btn-outline ep-btn-sm" onClick={() => setScheduleModalExpo(null)}>Close</button>
                        </div>
                        <div className="ep-stack">
                            {(scheduleModalExpo.schedule || []).map((s, i) => (
                                <div key={i} className="ep-list-item">
                                    <strong>{s.title}</strong>
                                    <div className="ep-muted" style={{ marginTop: 3 }}>
                                        {s.timeSlot} • {s.location}
                                    </div>
                                    <div style={{ fontSize: 13, marginTop: 4 }}>
                                        Speaker: {s.speaker} • Topic: {s.topic}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
