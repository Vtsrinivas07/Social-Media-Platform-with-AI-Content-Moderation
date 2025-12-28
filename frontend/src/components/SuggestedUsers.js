import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api';

const SuggestedUsers = () => {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();
    const currentUser = JSON.parse(localStorage.getItem('user') || '{}');

    useEffect(() => {
        const fetchSuggested = async () => {
            try {
                // For simplicity, we search for all users and filter out current
                const res = await api.get('/search?query=');
                const suggested = res.data.users
                    .filter(u => u.username !== currentUser.username)
                    .slice(0, 5);
                setUsers(suggested);
            } catch (err) {
                console.error('Failed to fetch suggested users');
            } finally {
                setLoading(false);
            }
        };
        fetchSuggested();
    }, [currentUser.username]);

    if (loading || users.length === 0) return null;

    return (
        <div className="glass-card suggested-users" style={{ padding: '24px', position: 'sticky', top: '100px' }}>
            <h3 style={{ marginBottom: '20px', fontSize: '1.1rem' }}>Suggested for you</h3>
            <div className="users-list" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                {users.map(user => (
                    <div
                        key={user._id}
                        className="suggested-user-item"
                        style={{ display: 'flex', alignItems: 'center', gap: '12px', cursor: 'pointer' }}
                        onClick={() => navigate(`/profile/${user.username}`)}
                    >
                        <img
                            src={user.profileImage || `https://ui-avatars.com/api/?name=${user.username}&background=random`}
                            onError={(e) => { e.target.onerror = null; e.target.src = `https://ui-avatars.com/api/?name=${user.username}&background=random`; }}
                            alt={user.username}
                            style={{ width: '40px', height: '40px', borderRadius: '50%', objectFit: 'cover' }}
                        />
                        <div style={{ flex: 1, overflow: 'hidden' }}>
                            <div style={{ fontWeight: '600', display: 'flex', alignItems: 'center', gap: '4px' }}>
                                @{user.username}
                                {user.isVerified && <span style={{ color: '#0095f6', fontSize: '0.8rem' }}>verified</span>}
                            </div>
                            <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                                {user.headline || 'SocialMedia Member'}
                            </div>
                        </div>
                    </div>
                ))}
            </div>
            <button
                className="btn-link"
                style={{ marginTop: '20px', padding: 0, fontSize: '0.9rem', color: 'var(--primary)', background: 'none', border: 'none', cursor: 'pointer' }}
                onClick={() => navigate('/search?query=')}
            >
                View more
            </button>
        </div>
    );
};

export default SuggestedUsers;
