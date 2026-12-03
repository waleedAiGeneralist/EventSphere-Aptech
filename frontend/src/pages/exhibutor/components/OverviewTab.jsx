import React from 'react';

export default function OverviewTab({
    user,
    profile,
    expos,
    applications,
    myBooths,
    messages,
    unreadCount,
    onSwitchTab,
    onSelectExpoForFloorPlan
}) {
    const profileFields = [
        profile?.companyName,
        profile?.industry,
        profile?.description,
        profile?.contactEmail,
        profile?.contactPhone,
        profile?.logoUrl,
        profile?.productsServices?.length > 0 ? 'yes' : '',
        profile?.documents?.length > 0 ? 'yes' : ''
    ];
    const completedCount = profileFields.filter(Boolean).length;
    const profilePct = Math.round((completedCount / profileFields.length) * 100);

    const approvedApps = applications.filter(a => a.status === 'approved');
    const pendingApps = applications.filter(a => a.status === 'pending');

    return (
        <div className="ep-stack">
            <div className="ep-kpi-grid">
                <div className="ep-kpi-card">
                    <div className="ep-kpi-label">Company Profile</div>
                    <div className="ep-kpi-value">{profilePct}%</div>
                    <div className="ep-kpi-sub">
                        {profile?.companyName || 'Not configured yet'}
                    </div>
                </div>
                <div className="ep-kpi-card">
                    <div className="ep-kpi-label">Expo Applications</div>
                    <div className="ep-kpi-value">{applications.length}</div>
                    <div className="ep-kpi-sub">
                        {approvedApps.length} approved • {pendingApps.length} pending
                    </div>
                </div>
                <div className="ep-kpi-card">
                    <div className="ep-kpi-label">Reserved Booths</div>
                    <div className="ep-kpi-value">{myBooths.length}</div>
                    <div className="ep-kpi-sub">
                        {myBooths.map(b => `${b.boothNumber}`).join(', ') || 'No booth reserved yet'}
                    </div>
                </div>
                <div className="ep-kpi-card">
                    <div className="ep-kpi-label">Messages & Updates</div>
                    <div className="ep-kpi-value">{unreadCount}</div>
                    <div className="ep-kpi-sub">
                        {messages.length} total conversations
                    </div>
                </div>
            </div>

            <div className="ep-grid-2">
                <div className="ep-card">
                    <div className="ep-card-title">
                        <span>My Active Booths</span>
                        <button className="ep-btn ep-btn-outline ep-btn-sm" onClick={() => onSwitchTab('floorplan')}>
                            Open Floor Plan
                        </button>
                    </div>
                    {myBooths.length === 0 ? (
                        <div className="ep-stack">
                            <p className="ep-muted">
                                You have not reserved a booth yet. Browse approved expos to select and reserve a booth space on the floor plan.
                            </p>
                            <div>
                                <button className="ep-btn ep-btn-primary ep-btn-sm" onClick={() => onSwitchTab('floorplan')}>
                                    Select a Booth
                                </button>
                            </div>
                        </div>
                    ) : (
                        <div className="ep-stack">
                            {myBooths.map(booth => (
                                <div key={booth._id} className="ep-list-item">
                                    <div className="ep-between">
                                        <div>
                                            <strong>Booth {booth.boothNumber}</strong> • {booth.type} ({booth.size})
                                            <div className="ep-muted">{booth.expo?.title} — {booth.zone}</div>
                                        </div>
                                        <span className={`ep-badge ep-badge-${booth.status}`}>{booth.status}</span>
                                    </div>
                                    <div className="ep-row" style={{ marginTop: 8 }}>
                                        <span className="ep-chip">{booth.showcasedProducts?.length || 0} Showcased Products</span>
                                        <span className="ep-chip">{booth.staffInfo?.length || 0} Staff Assigned</span>
                                        <button
                                            className="ep-btn ep-btn-outline ep-btn-sm"
                                            onClick={() => onSelectExpoForFloorPlan(booth.expo?._id)}
                                        >
                                            Manage Booth
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                <div className="ep-card">
                    <div className="ep-card-title">
                        <span>Upcoming Expos & Action Needed</span>
                        <button className="ep-btn ep-btn-outline ep-btn-sm" onClick={() => onSwitchTab('expos')}>
                            Browse All Expos
                        </button>
                    </div>
                    <div className="ep-stack">
                        {expos.slice(0, 3).map(expo => {
                            const app = applications.find(a => a.expo?._id === expo._id);
                            return (
                                <div key={expo._id} className="ep-list-item">
                                    <div className="ep-between">
                                        <div>
                                            <strong>{expo.title}</strong>
                                            <div className="ep-muted">
                                                {new Date(expo.startDate).toLocaleDateString()} • {expo.location}
                                            </div>
                                        </div>
                                        {app ? (
                                            <span className={`ep-badge ep-badge-${app.status}`}>{app.status}</span>
                                        ) : (
                                            <span className="ep-badge ep-badge-available">
                                                {expo.boothStats?.available ?? 0} booths open
                                            </span>
                                        )}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </div>

            <div className="ep-card">
                <div className="ep-card-title">
                    <span>Recent Organizer & Neighbor Messages</span>
                    <button className="ep-btn ep-btn-outline ep-btn-sm" onClick={() => onSwitchTab('messages')}>
                        Open Messages
                    </button>
                </div>
                {messages.length === 0 ? (
                    <p className="ep-muted">No messages yet. Reach out to organizers or neighboring exhibitors from the Messages tab.</p>
                ) : (
                    <div className="ep-stack">
                        {messages.slice(0, 3).map(msg => {
                            const isIncoming = msg.recipient?._id === user?._id;
                            return (
                                <div key={msg._id} className={`ep-list-item ${isIncoming && !msg.read ? 'unread' : ''}`}>
                                    <div className="ep-between">
                                        <strong>{msg.subject}</strong>
                                        <span className="ep-badge ep-badge-info">
                                            {msg.channelType === 'organizer_support' ? 'Organizer' : 'Neighbor Collab'}
                                        </span>
                                    </div>
                                    <div className="ep-muted" style={{ marginTop: 4 }}>
                                        {isIncoming ? `From: ${msg.senderCompany || msg.sender?.name}` : `To: ${msg.recipientCompany || msg.recipient?.name}`}
                                        {' • '}
                                        {new Date(msg.createdAt).toLocaleString()}
                                    </div>
                                    <p style={{ marginTop: 6, fontSize: 14 }}>{msg.body}</p>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>
        </div>
    );
}
