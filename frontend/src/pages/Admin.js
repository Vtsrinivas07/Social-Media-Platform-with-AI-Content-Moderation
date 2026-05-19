import { useEffect, useState, useCallback } from "react";
import { Link } from "react-router-dom";
import api from "../api";

export default function Admin({ theme, toggleTheme }) {
    const [activeTab, setActiveTab] = useState("logs");
    const [logs, setLogs] = useState([]);
    const [flaggedContent, setFlaggedContent] = useState([]);
    const [selectedIds, setSelectedIds] = useState([]);
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);

    const fetchData = useCallback(async () => {
        setLoading(true);
        try {
            if (activeTab === "logs") {
                const response = await api.get("/admin/logs");
                setLogs(response.data);
            } else if (activeTab === "flagged") {
                const response = await api.get("/admin/flagged");
                setFlaggedContent(response.data);
            } else if (activeTab === "stats") {
                const response = await api.get("/admin/stats");
                setStats(response.data);
            }
        } catch (error) {
            console.error("Failed to fetch admin data:", error);
        } finally {
            setLoading(false);
        }
    }, [activeTab]);

    useEffect(() => {
        fetchData();
    }, [fetchData]);

    const handleStatusUpdate = async (postId, newStatus) => {
        try {
            await api.patch(`/admin/content/${postId}/status`, { status: newStatus });
            fetchData();
        } catch (error) {
            console.error("Failed to update status:", error);
        }
    };

    const toggleSelect = (id) => {
        setSelectedIds((prev) => {
            if (prev.includes(id)) return prev.filter(x => x !== id);
            return [...prev, id];
        });
    };

    const selectAll = () => {
        if (selectedIds.length === flaggedContent.length) {
            setSelectedIds([]);
        } else {
            setSelectedIds(flaggedContent.map(p => p._id));
        }
    };

    const bulkUpdate = async (newStatus) => {
        if (selectedIds.length === 0) return;
        try {
            await api.patch(`/admin/content/bulk-status`, { ids: selectedIds, status: newStatus });
            setSelectedIds([]);
            fetchData();
        } catch (error) {
            console.error('Bulk update failed', error);
        }
    };

    

    return (
        <div className="app-container">
            <nav className="navbar">
                <div className="nav-content">
                    <h1 className="logo">SocialMedia Admin</h1>
                    <div className="nav-actions">
                        <Link to="/" className="btn-secondary" style={{ marginRight: '8px' }}>
                            Back to Feed
                        </Link>
                        {(() => {
                            const user = JSON.parse(localStorage.getItem('user'));
                            return user ? (
                                <Link to={`/profile/${user.username}`} className="username" style={{ cursor: 'pointer', textDecoration: 'none', color: 'var(--text-primary)', fontWeight: 'bold', marginRight: '16px' }}>
                                    @{user.username}
                                </Link>
                            ) : null;
                        })()}
                        <button onClick={toggleTheme} className="btn-theme" title="Toggle Theme">
                            {theme === "dark" ? "☀️" : "🌙"}
                        </button>
                    </div>
                </div>
            </nav>

            <div className="admin-container glass-card" style={{ marginTop: '32px' }}>
                <div className="admin-tabs">
                    <button
                        className={`tab ${activeTab === "stats" ? "active" : ""}`}
                        onClick={() => setActiveTab("stats")}
                    >
                        Statistics
                    </button>
                    <button
                        className={`tab ${activeTab === "flagged" ? "active" : ""}`}
                        onClick={() => setActiveTab("flagged")}
                    >
                        Flagged Content
                    </button>
                    <button
                        className={`tab ${activeTab === "logs" ? "active" : ""}`}
                        onClick={() => setActiveTab("logs")}
                    >
                        Moderation Logs
                    </button>
                </div>

                {loading ? (
                    <div className="loading">Loading...</div>
                ) : (
                    <div className="admin-content">
                        {activeTab === "stats" && stats && (
                            <div className="stats-grid">
                                <div className="stat-card">
                                    <h3>Total Posts</h3>
                                    <p className="stat-number">{stats.posts.total}</p>
                                </div>
                                <div className="stat-card">
                                    <h3>Approved</h3>
                                    <p className="stat-number green">{stats.posts.approved}</p>
                                </div>
                                <div className="stat-card">
                                    <h3>Flagged</h3>
                                    <p className="stat-number orange">{stats.posts.flagged}</p>
                                </div>
                                <div className="stat-card">
                                    <h3>Rejected</h3>
                                    <p className="stat-number red">{stats.posts.rejected}</p>
                                </div>
                                <div className="stat-card">
                                    <h3>Total Moderation Checks</h3>
                                    <p className="stat-number">{stats.moderation.totalChecks}</p>
                                </div>
                                <div className="stat-card">
                                    <h3>Flag Rate</h3>
                                    <p className="stat-number">{stats.moderation.flagRate}%</p>
                                </div>
                            </div>
                        )}

                        {activeTab === "flagged" && (
                            <div className="flagged-list">
                                {flaggedContent.length === 0 ? (
                                    <p>No flagged content</p>
                                ) : (
                                    <div>
                                        <div style={{ display: 'flex', gap: 8, marginBottom: 12, alignItems: 'center' }}>
                                            <label style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                                <input type="checkbox" onChange={selectAll} checked={selectedIds.length === flaggedContent.length && flaggedContent.length > 0} />
                                                Select all
                                            </label>
                                            <button className="btn-approve" onClick={() => bulkUpdate('approved')} disabled={selectedIds.length === 0}>Approve selected</button>
                                            <button className="btn-reject" onClick={() => bulkUpdate('rejected')} disabled={selectedIds.length === 0}>Reject selected</button>
                                        </div>
                                        {flaggedContent.map((post) => (
                                            <div key={post._id} className="flagged-item">
                                                <div className="flagged-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                                    <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
                                                        <input type="checkbox" checked={selectedIds.includes(post._id)} onChange={() => toggleSelect(post._id)} />
                                                        <span className="username">@{post.userId?.username}</span>
                                                    </div>
                                                    <span className="date">
                                                        {new Date(post.createdAt).toLocaleDateString()}
                                                    </span>
                                                </div>
                                                <p className="flagged-text">{post.text}</p>
                                                {post.imageUrl && (
                                                    <img src={post.imageUrl} alt="Post" className="flagged-image" />
                                                )}
                                                <div className="flagged-actions">
                                                    <button
                                                        onClick={() => handleStatusUpdate(post._id, "approved")}
                                                        className="btn-approve"
                                                    >
                                                        Approve
                                                    </button>
                                                    <button
                                                        onClick={() => handleStatusUpdate(post._id, "rejected")}
                                                        className="btn-reject"
                                                    >
                                                        Reject
                                                    </button>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        )}

                        {activeTab === "logs" && (
                            <div className="logs-list">
                                {logs.length === 0 ? (
                                    <p>No moderation logs</p>
                                ) : (
                                    <table className="logs-table">
                                        <thead>
                                            <tr>
                                                <th>Date</th>
                                                <th>User</th>
                                                <th>Type</th>
                                                <th>Decision</th>
                                                <th>Flagged</th>
                                                <th>Content Preview</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {logs.map((log) => (
                                                <tr key={log._id}>
                                                    <td>{new Date(log.createdAt).toLocaleString()}</td>
                                                    <td>@{log.userId?.username}</td>
                                                    <td>{log.contentType}</td>
                                                    <td>
                                                        <span className={`badge badge-${log.decision}`}>
                                                            {log.decision}
                                                        </span>
                                                        {log.isError && (
                                                            <span className="error-indicator" title="API error - Fail-safe flagged">
                                                                ⚠️
                                                            </span>
                                                        )}
                                                    </td>
                                                    <td>{log.flagged ? "Yes" : "No"}</td>
                                                    <td className="text-preview">
                                                        {log.text.substring(0, 50)}...
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                )}
                            </div>
                        )}
                    
                    </div>
                )}
            </div>
        </div>

    );
}
