import React, { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { apiClient } from './api';
import './ExhibutorDashboard.css';
import OverviewTab from './components/OverviewTab';
import ProfileTab from './components/ProfileTab';
import ExposTab from './components/ExposTab';
import FloorPlanTab from './components/FloorPlanTab';
import MessagesTab from './components/MessagesTab';
import FeedbackTab from './components/FeedbackTab';

export default function ExhibutorDashboard() {
    const navigate = useNavigate();

    const [activeTab, setActiveTab] = useState('overview');
    const [loading, setLoading] = useState(true);
    const [lastSynced, setLastSynced] = useState(null);
    const [banner, setBanner] = useState(null);

    const [user, setUser] = useState(null);
    const [profile, setProfile] = useState(null);
    const [expos, setExpos] = useState([]);
    const [applications, setApplications] = useState([]);
    const [myBooths, setMyBooths] = useState([]);
    const [neighbors, setNeighbors] = useState([]);
    const [messages, setMessages] = useState([]);
    const [unreadCount, setUnreadCount] = useState(0);
    const [contacts, setContacts] = useState({ organizers: [], exhibitors: [] });
    const [feedbackList, setFeedbackList] = useState([]);

    const [selectedExpoId, setSelectedExpoId] = useState('');
    const [messagePrefill, setMessagePrefill] = useState(null);

    const notify = useCallback((type, text) => {
        setBanner({ type, text });
    }, []);

    const handleLogout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('role');
        navigate('/login');
    };

    const loadAllData = useCallback(async (silent = false) => {
        if (!silent) setLoading(true);
        try {
            const [
                profileRes,
                exposRes,
                appsRes,
                boothsRes,
                neighborsRes,
                messagesRes,
                contactsRes,
                feedbackRes
            ] = await Promise.all([
                apiClient.get('/exhibutor/profile'),
                apiClient.get('/expos'),
                apiClient.get('/exhibutor/applications'),
                apiClient.get('/exhibutor/booths'),
                apiClient.get('/exhibutor/neighbors'),
                apiClient.get('/messages'),
                apiClient.get('/messages/contacts'),
                apiClient.get('/feedback')
            ]);

            setUser(profileRes.data.data?.user || null);
            setProfile(profileRes.data.data?.profile || null);

            const loadedExpos = exposRes.data.data || [];
            setExpos(loadedExpos);
            setSelectedExpoId(prev => prev || loadedExpos[0]?._id || '');

            setApplications(appsRes.data.data || []);
            setMyBooths(boothsRes.data.data || []);
            setNeighbors(neighborsRes.data.data || []);
            setMessages(messagesRes.data.data || []);
            setUnreadCount(messagesRes.data.unreadCount || 0);
            setContacts(contactsRes.data.data || { organizers: [], exhibitors: [] });
            setFeedbackList(feedbackRes.data.data || []);
            setLastSynced(new Date());
        } catch (err) {
            if (err.response?.status === 401 || err.response?.status === 403) {
                localStorage.removeItem('token');
                localStorage.removeItem('role');
                navigate('/login');
                return;
            }
            if (!silent) {
                notify('error', err.response?.data?.message || 'Failed to load exhibitor portal data');
            }
        } finally {
            if (!silent) setLoading(false);
        }
    }, [navigate, notify]);

    useEffect(() => {
        loadAllData(false);
        const timer = setInterval(() => {
            loadAllData(true);
        }, 15000);
        return () => clearInterval(timer);
    }, [loadAllData]);

    const handleGoToFloorPlan = (expoId) => {
        if (expoId) setSelectedExpoId(expoId);
        setActiveTab('floorplan');
    };

    const handleMessageNeighbor = (neighborUser, expo, booth) => {
        setMessagePrefill({
            recipientId: neighborUser._id,
            channelType: 'exhibitor_collab',
            expoId: expo?._id || '',
            boothId: booth?._id || '',
            subject: `Collaboration Inquiry — ${expo?.title || 'Expo'} (Booth ${booth?.boothNumber || ''})`,
            body: ''
        });
        setActiveTab('messages');
    };

    const tabs = [
        { id: 'overview', label: 'Overview' },
        { id: 'profile', label: 'Company Profile' },
        { id: 'expos', label: 'Expos & Applications' },
        { id: 'floorplan', label: 'Floor Plan & Booths' },
        { id: 'messages', label: 'Messages & Neighbors', badge: unreadCount },
        { id: 'feedback', label: 'Feedback & Support' }
    ];

    return (
        <div className="exhibitor-portal">
            <header className="ep-header">
                <div className="ep-brand">
                    <div className="ep-brand-logo">
                        {profile?.logoUrl ? (
                            <img src={profile.logoUrl} alt="Logo" />
                        ) : (
                            (profile?.companyName || user?.name || 'ES').slice(0, 2).toUpperCase()
                        )}
                    </div>
                    <div>
                        <h1>EventSphere • Exhibitor Portal</h1>
                        <div className="ep-brand-sub">
                            {profile?.companyName || 'Complete your company profile'}
                            {user?.email ? ` • ${user.name} (${user.email})` : ''}
                        </div>
                    </div>
                </div>

                <div className="ep-header-actions">
                    {lastSynced && (
                        <span className="ep-sync-pill">
                            Live Sync • {lastSynced.toLocaleTimeString()}
                        </span>
                    )}
                    <button
                        type="button"
                        className="ep-btn ep-btn-ghost ep-btn-sm"
                        onClick={() => loadAllData(false)}
                    >
                        Refresh
                    </button>
                    <button
                        type="button"
                        className="ep-btn ep-btn-danger ep-btn-sm"
                        onClick={handleLogout}
                    >
                        Logout
                    </button>
                </div>
            </header>

            <nav className="ep-tabs">
                {tabs.map(tab => (
                    <button
                        key={tab.id}
                        type="button"
                        className={`ep-tab-btn ${activeTab === tab.id ? 'active' : ''}`}
                        onClick={() => setActiveTab(tab.id)}
                    >
                        <span>{tab.label}</span>
                        {tab.badge > 0 && <span className="ep-tab-badge">{tab.badge}</span>}
                    </button>
                ))}
            </nav>

            <main className="ep-main">
                {banner && (
                    <div className={`ep-alert ep-alert-${banner.type}`}>
                        <span>{banner.text}</span>
                        <button
                            type="button"
                            className="ep-btn ep-btn-outline ep-btn-sm"
                            onClick={() => setBanner(null)}
                        >
                            Dismiss
                        </button>
                    </div>
                )}

                {loading ? (
                    <div className="ep-card">Loading Exhibitor Portal...</div>
                ) : (
                    <>
                        {activeTab === 'overview' && (
                            <OverviewTab
                                user={user}
                                profile={profile}
                                expos={expos}
                                applications={applications}
                                myBooths={myBooths}
                                messages={messages}
                                unreadCount={unreadCount}
                                onSwitchTab={setActiveTab}
                                onSelectExpoForFloorPlan={handleGoToFloorPlan}
                            />
                        )}

                        {activeTab === 'profile' && (
                            <ProfileTab
                                user={user}
                                profile={profile}
                                onProfileSaved={(updated) => {
                                    setProfile(updated);
                                    loadAllData(true);
                                }}
                                notify={notify}
                            />
                        )}

                        {activeTab === 'expos' && (
                            <ExposTab
                                expos={expos}
                                applications={applications}
                                profile={profile}
                                user={user}
                                onRefresh={() => loadAllData(true)}
                                onGoToFloorPlan={handleGoToFloorPlan}
                                notify={notify}
                            />
                        )}

                        {activeTab === 'floorplan' && (
                            <FloorPlanTab
                                user={user}
                                expos={expos}
                                applications={applications}
                                selectedExpoId={selectedExpoId}
                                onSelectExpoId={setSelectedExpoId}
                                onRefreshParent={() => loadAllData(true)}
                                onGoToExpos={() => setActiveTab('expos')}
                                onMessageNeighbor={handleMessageNeighbor}
                                notify={notify}
                            />
                        )}

                        {activeTab === 'messages' && (
                            <MessagesTab
                                user={user}
                                messages={messages}
                                contacts={contacts}
                                neighbors={neighbors}
                                prefillDraft={messagePrefill}
                                onClearPrefill={() => setMessagePrefill(null)}
                                onRefresh={() => loadAllData(true)}
                                notify={notify}
                            />
                        )}

                        {activeTab === 'feedback' && (
                            <FeedbackTab
                                feedbackList={feedbackList}
                                onRefresh={() => loadAllData(true)}
                                notify={notify}
                            />
                        )}
                    </>
                )}
            </main>
        </div>
    );
}
