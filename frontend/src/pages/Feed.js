import { useEffect, useState, useCallback } from "react";
import { useNavigate, Link } from "react-router-dom";
import api from "../api";
import CreatePost from "../components/CreatePost";
import PostCard from "../components/PostCard";
import SearchBar from "../components/SearchBar";
import SuggestedUsers from "../components/SuggestedUsers";

export default function Feed({ theme, toggleTheme }) {
    const [posts, setPosts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [user, setUser] = useState(null);
    const [feedType, setFeedType] = useState("global");
    const navigate = useNavigate();

    const fetchPosts = useCallback(async () => {
        setLoading(true);
        try {
            const response = await api.get(`/posts?feedType=${feedType}`);
            setPosts(response.data);
        } catch (error) {
            console.error("Failed to fetch posts:", error);
        } finally {
            setLoading(false);
        }
    }, [feedType]);

    useEffect(() => {
        const userData = localStorage.getItem("user");
        if (userData) {
            setUser(JSON.parse(userData));
        }
        fetchPosts();
    }, [fetchPosts]);

    const handleLogout = () => {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        navigate("/login");
    };

    const handlePostCreated = () => {
        fetchPosts();
    };

    return (
        <div className="app-container">
            <nav className="navbar">
                <div className="nav-content">
                    <h1 className="logo" onClick={() => navigate('/feed')} style={{ cursor: 'pointer' }}>SocialMedia</h1>

                    <SearchBar />

                    <div className="nav-actions">
                        {user?.role === "admin" && (
                            <Link to="/admin" className="btn-secondary">
                                Admin Panel
                            </Link>
                        )}
                        <Link to="/chat" className="btn-secondary" style={{ marginRight: '8px' }}>Chat</Link>
                        <Link to={`/profile/${user?.username}`} className="username" style={{ cursor: 'pointer', textDecoration: 'none', color: 'var(--text-primary)', fontWeight: 'bold' }}>
                            @{user?.username}
                        </Link>
                        <button onClick={toggleTheme} className="btn-theme" title="Toggle Theme">
                            {theme === "dark" ? "☀️" : "🌙"}
                        </button>
                        <button onClick={handleLogout} className="btn-logout">
                            Logout
                        </button>
                    </div>
                </div>
            </nav>

            <div className="layout-container">
                <main className="main-column">
                    <div className="feed-tabs" style={{ display: 'flex', gap: '20px', marginBottom: '24px', borderBottom: '1px solid var(--glass-border)' }}>
                        <button
                            onClick={() => setFeedType('global')}
                            className={`tab ${feedType === 'global' ? 'active' : ''}`}
                            style={{ background: 'none', border: 'none', padding: '12px', cursor: 'pointer', borderBottom: feedType === 'global' ? '2px solid var(--primary)' : 'none', color: feedType === 'global' ? 'var(--primary)' : 'var(--text-secondary)', fontWeight: '600' }}
                        >
                            Global
                        </button>
                        <button
                            onClick={() => setFeedType('following')}
                            className={`tab ${feedType === 'following' ? 'active' : ''}`}
                            style={{ background: 'none', border: 'none', padding: '12px', cursor: 'pointer', borderBottom: feedType === 'following' ? '2px solid var(--primary)' : 'none', color: feedType === 'following' ? 'var(--primary)' : 'var(--text-secondary)', fontWeight: '600' }}
                        >
                            Following
                        </button>
                    </div>

                    <div className="feed-container">
                        <CreatePost onPostCreated={handlePostCreated} />

                        {loading ? (
                            <div className="glass-card" style={{ padding: '20px', textAlign: 'center' }}>Loading posts...</div>
                        ) : posts.length === 0 ? (
                            <div className="empty-state glass-card" style={{ padding: '40px', textAlign: 'center' }}>
                                <p style={{ color: 'var(--text-secondary)' }}>No posts yet. Be the first to share something!</p>
                            </div>
                        ) : (
                            <div className="posts-list">
                                {posts.map((post) => (
                                    <PostCard key={post._id} post={post} onUpdate={fetchPosts} />
                                ))}
                            </div>
                        )}
                    </div>
                </main>

                <aside className="sidebar-column">
                    <SuggestedUsers />
                </aside>
            </div>
        </div>
    );
}
