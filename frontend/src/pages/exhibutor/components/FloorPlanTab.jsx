import React, { useEffect, useState } from 'react';
import { apiClient } from '../api';

export default function FloorPlanTab({
    user,
    expos,
    applications,
    selectedExpoId,
    onSelectExpoId,
    onRefreshParent,
    onGoToExpos,
    onMessageNeighbor,
    notify
}) {
    const [expoDetail, setExpoDetail] = useState(null);
    const [booths, setBooths] = useState([]);
    const [selectedBooth, setSelectedBooth] = useState(null);
    const [loading, setLoading] = useState(false);

    const [typeFilter, setTypeFilter] = useState('all');
    const [statusFilter, setStatusFilter] = useState('all');

    // Booth management form state (when selectedBooth belongs to current exhibitor)
    const [manageProducts, setManageProducts] = useState([]);
    const [manageStaff, setManageStaff] = useState([]);
    const [manageNotes, setManageNotes] = useState('');
    const [manageStatus, setManageStatus] = useState('reserved');
    const [newProd, setNewProd] = useState({ name: '', category: 'Product', description: '' });
    const [newStaff, setNewStaff] = useState({ name: '', role: 'Booth Representative', email: '', phone: '', shift: 'Full Day' });
    const [savingBooth, setSavingBooth] = useState(false);

    const activeExpoId = selectedExpoId || expos[0]?._id || '';

    const fetchExpoFloor = async (id, preserveBoothId = null) => {
        if (!id) return;
        setLoading(true);
        try {
            const res = await apiClient.get(`/expos/${id}`);
            const { expo, booths: loadedBooths } = res.data.data;
            setExpoDetail(expo);
            setBooths(loadedBooths || []);

            const targetId = preserveBoothId || selectedBooth?._id;
            const mine = loadedBooths.find(b => b.reservedBy?._id === user?._id);
            const match = loadedBooths.find(b => b._id === targetId) || mine || loadedBooths[0] || null;
            setSelectedBooth(match);
        } catch (err) {
            notify('error', err.response?.data?.message || 'Failed to load floor plan');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (activeExpoId) {
            fetchExpoFloor(activeExpoId);
        }
    }, [activeExpoId]);

    useEffect(() => {
        if (selectedBooth && selectedBooth.reservedBy?._id === user?._id) {
            setManageProducts(selectedBooth.showcasedProducts || []);
            setManageStaff(selectedBooth.staffInfo || []);
            setManageNotes(selectedBooth.boothNotes || '');
            setManageStatus(selectedBooth.status === 'occupied' ? 'occupied' : 'reserved');
        }
    }, [selectedBooth, user]);

    const currentApp = applications.find(a => a.expo?._id === activeExpoId);

    const handleReserve = async (boothId) => {
        try {
            const res = await apiClient.post(`/exhibutor/booths/${boothId}/reserve`);
            notify('success', res.data.message);
            await onRefreshParent();
            await fetchExpoFloor(activeExpoId, boothId);
        } catch (err) {
            notify('error', err.response?.data?.message || 'Failed to reserve booth');
        }
    };

    const handleRelease = async (boothId) => {
        try {
            const res = await apiClient.post(`/exhibutor/booths/${boothId}/release`);
            notify('success', res.data.message);
            await onRefreshParent();
            await fetchExpoFloor(activeExpoId, boothId);
        } catch (err) {
            notify('error', err.response?.data?.message || 'Failed to release booth');
        }
    };

    const handleSaveBoothDetails = async (e) => {
        e.preventDefault();
        if (!selectedBooth) return;
        setSavingBooth(true);
        try {
            const res = await apiClient.put(`/exhibutor/booths/${selectedBooth._id}/details`, {
                showcasedProducts: manageProducts,
                staffInfo: manageStaff,
                boothNotes: manageNotes,
                status: manageStatus
            });
            notify('success', res.data.message);
            await onRefreshParent();
            await fetchExpoFloor(activeExpoId, selectedBooth._id);
        } catch (err) {
            notify('error', err.response?.data?.message || 'Failed to update booth details');
        } finally {
            setSavingBooth(false);
        }
    };

    const addShowcasedProduct = () => {
        if (!newProd.name.trim()) return;
        setManageProducts(prev => [...prev, { ...newProd, name: newProd.name.trim() }]);
        setNewProd({ name: '', category: 'Product', description: '' });
    };

    const addStaffMember = () => {
        if (!newStaff.name.trim()) return;
        setManageStaff(prev => [...prev, { ...newStaff, name: newStaff.name.trim() }]);
        setNewStaff({ name: '', role: 'Booth Representative', email: '', phone: '', shift: 'Full Day' });
    };

    const cols = expoDetail?.floorPlan?.cols || 4;
    const isMine = (b) => b.reservedBy?._id && user?._id && b.reservedBy._id === user._id;

    return (
        <div className="ep-stack">
            <div className="ep-card">
                <div className="ep-between">
                    <div>
                        <h3>Interactive Expo Floor Plan & Booth Management</h3>
                        <p className="ep-muted">
                            Inspect available spaces, reserve or switch your booth, manage showcased products & staff, or connect with neighboring exhibitors.
                        </p>
                    </div>
                    <div className="ep-row">
                        <select
                            className="ep-select"
                            style={{ minWidth: 260 }}
                            value={activeExpoId}
                            onChange={(e) => onSelectExpoId(e.target.value)}
                        >
                            {expos.map(ex => (
                                <option key={ex._id} value={ex._id}>
                                    {ex.title} ({ex.location})
                                </option>
                            ))}
                        </select>
                    </div>
                </div>

                <div className="ep-between" style={{ marginTop: 14 }}>
                    <div className="ep-row">
                        <span className="ep-badge ep-badge-available">Available</span>
                        <span className="ep-badge ep-badge-occupied">Your Booth</span>
                        <span className="ep-badge ep-badge-reserved">Neighbor Occupied</span>
                        <span className="ep-badge ep-badge-rejected">Maintenance</span>
                        {currentApp ? (
                            <span className={`ep-badge ep-badge-${currentApp.status}`}>
                                Your Application: {currentApp.status}
                            </span>
                        ) : (
                            <span className="ep-badge ep-badge-neutral">Not Applied Yet</span>
                        )}
                    </div>
                    <div className="ep-row">
                        <select className="ep-select" style={{ width: 145 }} value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)}>
                            <option value="all">All Types</option>
                            <option value="Standard">Standard</option>
                            <option value="Corner">Corner</option>
                            <option value="Premium">Premium</option>
                            <option value="Island">Island</option>
                        </select>
                        <select className="ep-select" style={{ width: 145 }} value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
                            <option value="all">All Statuses</option>
                            <option value="available">Available Only</option>
                            <option value="reserved">Reserved</option>
                            <option value="occupied">Occupied</option>
                        </select>
                    </div>
                </div>
            </div>

            {loading ? (
                <div className="ep-card">Loading floor plan...</div>
            ) : (
                <div className="ep-floor-layout">
                    <div className="ep-card">
                        <div className="ep-card-title">
                            <span>{expoDetail?.floorPlan?.hallName || 'Exhibition Hall'}</span>
                            <span className="ep-muted">{booths.filter(b => b.status === 'available').length} / {booths.length} booths available</span>
                        </div>
                        <div
                            className="ep-floor-grid"
                            style={{ gridTemplateColumns: `repeat(${cols}, minmax(120px, 1fr))` }}
                        >
                            {booths.map(booth => {
                                const mine = isMine(booth);
                                const matchesType = typeFilter === 'all' || booth.type === typeFilter;
                                const matchesStatus = statusFilter === 'all' || booth.status === statusFilter;
                                const dimmed = !matchesType || !matchesStatus;

                                const tileClass = mine
                                    ? 'ep-booth-mine'
                                    : booth.status === 'available'
                                    ? 'ep-booth-available'
                                    : booth.status === 'maintenance'
                                    ? 'ep-booth-maintenance'
                                    : 'ep-booth-other';

                                return (
                                    <button
                                        key={booth._id}
                                        type="button"
                                        onClick={() => setSelectedBooth(booth)}
                                        className={`ep-booth-tile ${tileClass} ${selectedBooth?._id === booth._id ? 'selected' : ''}`}
                                        style={{ opacity: dimmed ? 0.35 : 1 }}
                                    >
                                        <div className="ep-between" style={{ width: '100%' }}>
                                            <span className="ep-booth-num">{booth.boothNumber}</span>
                                            <span className="ep-booth-meta">${booth.price}</span>
                                        </div>
                                        <div className="ep-booth-meta">
                                            {booth.type} • {booth.size}
                                        </div>
                                        <div className="ep-booth-owner">
                                            {mine
                                                ? 'YOUR BOOTH'
                                                : booth.status === 'available'
                                                ? 'Open Space'
                                                : booth.status === 'maintenance'
                                                ? 'Maintenance'
                                                : booth.exhibitorProfile?.companyName || booth.reservedBy?.name || 'Reserved'}
                                        </div>
                                    </button>
                                );
                            })}
                        </div>
                    </div>

                    <div className="ep-card">
                        {!selectedBooth ? (
                            <p className="ep-muted">Click any booth on the floor plan to inspect or manage it.</p>
                        ) : (
                            <div className="ep-stack">
                                <div className="ep-between">
                                    <div>
                                        <h3>Booth {selectedBooth.boothNumber}</h3>
                                        <div className="ep-muted">{selectedBooth.zone} • {selectedBooth.type} ({selectedBooth.size})</div>
                                    </div>
                                    <span className={`ep-badge ep-badge-${isMine(selectedBooth) ? 'info' : selectedBooth.status}`}>
                                        {isMine(selectedBooth) ? 'Your Booth' : selectedBooth.status}
                                    </span>
                                </div>

                                <div className="ep-row">
                                    <span className="ep-chip">Rate: ${selectedBooth.price}</span>
                                    {(selectedBooth.amenities || []).map((am, idx) => (
                                        <span key={idx} className="ep-chip">{am}</span>
                                    ))}
                                </div>

                                <div className="ep-divider" />

                                {selectedBooth.status === 'available' && (
                                    <div className="ep-stack">
                                        {!currentApp ? (
                                            <>
                                                <div className="ep-alert ep-alert-info" style={{ marginBottom: 0 }}>
                                                    Register for this expo first to select or reserve a booth.
                                                </div>
                                                <button className="ep-btn ep-btn-primary" onClick={onGoToExpos}>
                                                    Go to Expos & Register
                                                </button>
                                            </>
                                        ) : currentApp.status === 'approved' ? (
                                            <>
                                                <p className="ep-muted">
                                                    Your application for this expo is approved. You can reserve Booth {selectedBooth.boothNumber} right now (any previous booth in this expo will be automatically swapped).
                                                </p>
                                                <button className="ep-btn ep-btn-success" onClick={() => handleReserve(selectedBooth._id)}>
                                                    Reserve Booth {selectedBooth.boothNumber}
                                                </button>
                                            </>
                                        ) : (
                                            <div className="ep-alert ep-alert-info" style={{ marginBottom: 0 }}>
                                                Application status: <strong>{currentApp.status}</strong>. Once approved by the organizer, you can confirm this reservation.
                                            </div>
                                        )}
                                    </div>
                                )}

                                {selectedBooth.status === 'maintenance' && (
                                    <p className="ep-muted">This booth space is currently under maintenance and unavailable for reservation.</p>
                                )}

                                {isMine(selectedBooth) && (
                                    <form onSubmit={handleSaveBoothDetails} className="ep-stack">
                                        <div className="ep-between">
                                            <h4>Manage My Booth Details</h4>
                                            <select
                                                className="ep-select"
                                                style={{ width: 140 }}
                                                value={manageStatus}
                                                onChange={(e) => setManageStatus(e.target.value)}
                                            >
                                                <option value="reserved">Reserved</option>
                                                <option value="occupied">Occupied / Active</option>
                                            </select>
                                        </div>

                                        <div className="ep-field">
                                            <label>Showcased Products / Services ({manageProducts.length})</label>
                                            <div className="ep-row">
                                                <input
                                                    className="ep-input"
                                                    style={{ flex: 1 }}
                                                    placeholder="Product name"
                                                    value={newProd.name}
                                                    onChange={(e) => setNewProd({ ...newProd, name: e.target.value })}
                                                />
                                                <input
                                                    className="ep-input"
                                                    style={{ width: 110 }}
                                                    placeholder="Category"
                                                    value={newProd.category}
                                                    onChange={(e) => setNewProd({ ...newProd, category: e.target.value })}
                                                />
                                                <button type="button" className="ep-btn ep-btn-outline ep-btn-sm" onClick={addShowcasedProduct}>
                                                    + Add
                                                </button>
                                            </div>
                                            {manageProducts.map((p, idx) => (
                                                <div key={idx} className="ep-list-item ep-between" style={{ padding: '7px 10px' }}>
                                                    <span style={{ fontSize: 13 }}><strong>{p.name}</strong> ({p.category})</span>
                                                    <button
                                                        type="button"
                                                        className="ep-btn ep-btn-danger ep-btn-sm"
                                                        onClick={() => setManageProducts(manageProducts.filter((_, i) => i !== idx))}
                                                    >
                                                        ×
                                                    </button>
                                                </div>
                                            ))}
                                        </div>

                                        <div className="ep-field">
                                            <label>Booth Staff Information ({manageStaff.length})</label>
                                            <div className="ep-form-grid" style={{ gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                                                <input
                                                    className="ep-input"
                                                    placeholder="Staff name"
                                                    value={newStaff.name}
                                                    onChange={(e) => setNewStaff({ ...newStaff, name: e.target.value })}
                                                />
                                                <input
                                                    className="ep-input"
                                                    placeholder="Role (e.g. Demo Lead)"
                                                    value={newStaff.role}
                                                    onChange={(e) => setNewStaff({ ...newStaff, role: e.target.value })}
                                                />
                                                <input
                                                    className="ep-input"
                                                    placeholder="Email"
                                                    value={newStaff.email}
                                                    onChange={(e) => setNewStaff({ ...newStaff, email: e.target.value })}
                                                />
                                                <input
                                                    className="ep-input"
                                                    placeholder="Shift (e.g. Full Day)"
                                                    value={newStaff.shift}
                                                    onChange={(e) => setNewStaff({ ...newStaff, shift: e.target.value })}
                                                />
                                            </div>
                                            <button type="button" className="ep-btn ep-btn-outline ep-btn-sm" onClick={addStaffMember}>
                                                + Add Staff Member
                                            </button>
                                            {manageStaff.map((s, idx) => (
                                                <div key={idx} className="ep-list-item ep-between" style={{ padding: '7px 10px' }}>
                                                    <div style={{ fontSize: 13 }}>
                                                        <strong>{s.name}</strong> — {s.role}
                                                        <div className="ep-muted">{s.shift}{s.email ? ` • ${s.email}` : ''}</div>
                                                    </div>
                                                    <button
                                                        type="button"
                                                        className="ep-btn ep-btn-danger ep-btn-sm"
                                                        onClick={() => setManageStaff(manageStaff.filter((_, i) => i !== idx))}
                                                    >
                                                        ×
                                                    </button>
                                                </div>
                                            ))}
                                        </div>

                                        <div className="ep-field">
                                            <label>Booth Setup Notes</label>
                                            <textarea
                                                className="ep-textarea"
                                                value={manageNotes}
                                                onChange={(e) => setManageNotes(e.target.value)}
                                                placeholder="Setup instructions, power needs, display notes..."
                                            />
                                        </div>

                                        <div className="ep-between">
                                            <button
                                                type="button"
                                                className="ep-btn ep-btn-danger ep-btn-sm"
                                                onClick={() => handleRelease(selectedBooth._id)}
                                            >
                                                Release Booth
                                            </button>
                                            <button type="submit" className="ep-btn ep-btn-primary" disabled={savingBooth}>
                                                {savingBooth ? 'Saving...' : 'Save Booth Details'}
                                            </button>
                                        </div>
                                    </form>
                                )}

                                {!isMine(selectedBooth) && ['reserved', 'occupied'].includes(selectedBooth.status) && (
                                    <div className="ep-stack">
                                        <h4>Neighboring Exhibitor</h4>
                                        <div className="ep-list-item">
                                            <strong>{selectedBooth.exhibitorProfile?.companyName || selectedBooth.reservedBy?.name}</strong>
                                            <div className="ep-muted">{selectedBooth.exhibitorProfile?.industry || 'Exhibitor'}</div>
                                            {selectedBooth.exhibitorProfile?.tagline && (
                                                <p style={{ fontSize: 13, marginTop: 6 }}>{selectedBooth.exhibitorProfile.tagline}</p>
                                            )}
                                            {selectedBooth.exhibitorProfile?.description && (
                                                <p className="ep-muted" style={{ marginTop: 4 }}>{selectedBooth.exhibitorProfile.description}</p>
                                            )}
                                            <div className="ep-divider" />
                                            <div style={{ fontSize: 13 }}>
                                                <div><strong>Contact:</strong> {selectedBooth.exhibitorProfile?.contactPerson || selectedBooth.reservedBy?.name}</div>
                                                <div><strong>Email:</strong> {selectedBooth.exhibitorProfile?.contactEmail || selectedBooth.reservedBy?.email}</div>
                                                {selectedBooth.exhibitorProfile?.contactPhone && (
                                                    <div><strong>Phone:</strong> {selectedBooth.exhibitorProfile.contactPhone}</div>
                                                )}
                                                {selectedBooth.exhibitorProfile?.website && (
                                                    <div><strong>Website:</strong> {selectedBooth.exhibitorProfile.website}</div>
                                                )}
                                            </div>
                                            {selectedBooth.showcasedProducts?.length > 0 && (
                                                <div className="ep-row" style={{ marginTop: 8 }}>
                                                    {selectedBooth.showcasedProducts.map((p, i) => (
                                                        <span key={i} className="ep-chip">{p.name}</span>
                                                    ))}
                                                </div>
                                            )}
                                        </div>
                                        {selectedBooth.reservedBy && (
                                            <button
                                                className="ep-btn ep-btn-primary"
                                                onClick={() => onMessageNeighbor(selectedBooth.reservedBy, expoDetail, selectedBooth)}
                                            >
                                                Collaborate / Message Neighbor
                                            </button>
                                        )}
                                    </div>
                                )}
                            </div>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}
