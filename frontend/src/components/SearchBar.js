import React, { useState } from 'react';
import api from '../api';
import { useNavigate } from 'react-router-dom';

const SearchBar = () => {
    const [query, setQuery] = useState('');
    const [results, setResults] = useState(null);
    const [showResults, setShowResults] = useState(false);
    const navigate = useNavigate();

    const handleSearch = async (e) => {
        const value = e.target.value;
        setQuery(value);
        if (value.length > 2) {
            try {
                const res = await api.get(`/search?query=${value}`);
                setResults(res.data);
                setShowResults(true);
            } catch (err) {
                console.error('Search failed');
            }
        } else {
            setResults(null);
            setShowResults(false);
        }
    };

    return (
        <div className="search-container" style={{ position: 'relative', flex: '1', maxWidth: '400px', margin: '0 20px' }}>
            <input
                type="text"
                placeholder="Search users or #hashtags..."
                value={query}
                onChange={handleSearch}
                onFocus={() => query.length > 2 && setShowResults(true)}
                style={{
                    width: '100%',
                    padding: '10px 16px',
                    borderRadius: '12px',
                    background: 'var(--input-bg)',
                    border: '1px solid var(--border-color)',
                    color: 'var(--text-primary)',
                    outline: 'none'
                }}
            />

            {showResults && results && (
                <div className="glass-card search-results" style={{
                    position: 'absolute',
                    top: '100%',
                    left: '0',
                    right: '0',
                    marginTop: '8px',
                    padding: '12px',
                    zIndex: 1001,
                    maxHeight: '400px',
                    overflowY: 'auto'
                }}>
                    {results.users.length > 0 && (
                        <div style={{ marginBottom: '16px' }}>
                            <p style={{ fontSize: '0.8rem', fontWeight: '700', textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: '8px', paddingLeft: '8px' }}>Users</p>
                            {results.users.map(user => (
                                <div
                                    key={user._id}
                                    onClick={() => { navigate(`/profile/${user.username}`); setShowResults(false); setQuery(''); }}
                                    style={{
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: '12px',
                                        padding: '10px',
                                        borderRadius: '10px',
                                        cursor: 'pointer',
                                        transition: 'background 0.2s'
                                    }}
                                    className="search-item-hover"
                                >
                                    <img
                                        src={user.profileImage || `https://ui-avatars.com/api/?name=${user.username}`}
                                        onError={(e) => { e.target.onerror = null; e.target.src = `https://ui-avatars.com/api/?name=${user.username}`; }}
                                        alt=""
                                        style={{ width: '32px', height: '32px', borderRadius: '8px', objectFit: 'cover' }}
                                    />
                                    <div>
                                        <div style={{ fontWeight: '600', fontSize: '0.9rem' }}>{user.username}</div>
                                        {user.headline && <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{user.headline}</div>}
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}

                    {results.posts.length > 0 && (
                        <div>
                            <p style={{ fontSize: '0.8rem', fontWeight: '700', textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: '8px', paddingLeft: '8px' }}>Hashtags</p>
                            {/* Simple list of hashtags that matched */}
                            {Array.from(new Set(results.posts.flatMap(p => p.hashtags).filter(h => h.includes(query.replace('#', '').toLowerCase())))).map(tag => (
                                <div
                                    key={tag}
                                    style={{ padding: '10px', borderRadius: '10px', cursor: 'pointer', fontWeight: '600', color: 'var(--primary)' }}
                                    onClick={() => { /* Could navigate to a hashtag specific feed if implemented */ setShowResults(false); }}
                                >
                                    #{tag}
                                </div>
                            ))}
                        </div>
                    )}

                    {results.users.length === 0 && results.posts.length === 0 && (
                        <div style={{ padding: '20px', textAlign: 'center', color: 'var(--text-secondary)' }}>No results found</div>
                    )}
                </div>
            )}
        </div>
    );
};

export default SearchBar;
