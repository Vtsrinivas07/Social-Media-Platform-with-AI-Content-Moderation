import React, { useState, useEffect, useCallback } from 'react';
import { useParams } from 'react-router-dom';
import api from '../api';
import PostCard from '../components/PostCard';
import SuggestedUsers from '../components/SuggestedUsers';

const Profile = ({ theme }) => {
    const { username } = useParams();
    const [profileData, setProfileData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [isFollowing, setIsFollowing] = useState(false);
    const currentUser = JSON.parse(localStorage.getItem('user'));

    // Edit Profile State
    const [isEditing, setIsEditing] = useState(false);
    const [editBio, setEditBio] = useState("");
    const [editHeadline, setEditHeadline] = useState("");
    const [editImage, setEditImage] = useState(null);
    const [imagePreview, setImagePreview] = useState(null);
    const [removeImage, setRemoveImage] = useState(false);
    const [updateLoading, setUpdateLoading] = useState(false);

    const fetchProfile = useCallback(async (resetEditState = false) => {
        try {
            const res = await api.get(`/profiles/${username}`);
            setProfileData(res.data);
            setIsFollowing(res.data.user.followers.some(f => f._id === (currentUser?.id || currentUser?._id)));

            // Only initialize edit state on first load or when explicitly requested
            if (resetEditState) {
                setEditBio(res.data.user.bio || "");
                setEditHeadline(res.data.user.headline || "");
                setImagePreview(res.data.user.profileImage || null);
                setEditImage(null);
                setRemoveImage(false);
            }

            setLoading(false);
        } catch (err) {
            setError('Failed to load profile');
            setLoading(false);
        }
    }, [username, currentUser]);

    useEffect(() => {
        fetchProfile(true); // Reset edit state on initial load
    }, [fetchProfile]);

    const handleFollow = async () => {
        try {
            const url = `/profiles/${isFollowing ? 'unfollow' : 'follow'}/${profileData.user._id}`;
            await api.post(url);
            setIsFollowing(!isFollowing);
            fetchProfile(false); // Refresh to update counts, don't reset edit state
        } catch (err) {
            console.error('Follow operation failed', err);
        }
    };

    const handleImageChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            if (file.size > 2 * 1024 * 1024) {
                alert("Image must be less than 2MB");
                return;
            }
            setEditImage(file);
            setImagePreview(URL.createObjectURL(file));
            setRemoveImage(false);
        }
    };

    const handleRemoveImage = () => {
        setEditImage(null);
        setImagePreview(null);
        setRemoveImage(true);
    };

    const handleUpdateProfile = async (e) => {
        e.preventDefault();
        setUpdateLoading(true);
        try {
            const formData = new FormData();
            formData.append("bio", editBio);
            formData.append("headline", editHeadline);
            if (editImage) {
                formData.append("profileImage", editImage);
            }
            if (removeImage) {
                formData.append("removeImage", "true");
            }

            // Remove manual Content-Type header to let browser set boundary
            const res = await api.put('/profiles/update', formData);

            // Update local storage user if it's the current user (to reflect new avatar in navbar immediately if we were using context, but here we might need reload or just state update)
            if (currentUser) {
                const updated = { ...currentUser, ...res.data };
                localStorage.setItem("user", JSON.stringify(updated));
            }

            setIsEditing(false);
            fetchProfile(true); // Refresh data and reset edit state
        } catch (err) {
            alert(err.response?.data?.error || "Failed to update profile");
        } finally {
            setUpdateLoading(false);
        }
    };

    if (loading) return <div className="layout-container"><div className="glass-card" style={{ padding: '40px', textAlign: 'center' }}>Loading profile...</div></div>;
    if (error) return <div className="layout-container"><div className="glass-card" style={{ padding: '40px', textAlign: 'center', color: '#ef4444' }}>{error}</div></div>;

    const { user, posts } = profileData;
    const isOwner = currentUser && (currentUser.username === username);

    return (
        <div className="layout-container">
            <main className="main-column">
                <div className="glass-card profile-header" style={{ padding: '40px', marginBottom: '32px', textAlign: 'center', position: 'relative' }}>
                    <img
                        src={user.profileImage || `https://ui-avatars.com/api/?name=${user.username}&background=random`}
                        onError={(e) => { e.target.onerror = null; e.target.src = `https://ui-avatars.com/api/?name=${user.username}&background=random`; }}
                        alt={user.username}
                        className="avatar"
                        style={{ width: '120px', height: '120px', marginBottom: '20px', objectFit: 'cover', borderRadius: '50%' }}
                    />
                    <h1 style={{ marginBottom: '4px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
                        {user.username}
                        {user.isVerified && (
                            <span title="Verified" style={{ color: '#0095f6', fontSize: '1.5rem' }}>verified</span>
                        )}
                    </h1>
                    {user.headline && <p className="headline" style={{ color: 'var(--text-secondary)', marginBottom: '16px', fontWeight: '500', fontSize: '1.1rem' }}>{user.headline}</p>}

                    <div className="stats" style={{ display: 'flex', justifyContent: 'center', gap: '32px', marginBottom: '24px' }}>
                        <div className="stat-item">
                            <span className="stat-value">{user.followers.length}</span>
                            <span className="stat-label">Followers</span>
                        </div>
                        <div className="stat-item">
                            <span className="stat-value">{user.following.length}</span>
                            <span className="stat-label">Following</span>
                        </div>
                        <div className="stat-item">
                            <span className="stat-value">{posts.length}</span>
                            <span className="stat-label">Posts</span>
                        </div>
                    </div>

                    {user.bio && <p style={{ maxWidth: '500px', margin: '0 auto 24px', lineHeight: '1.6', whiteSpace: 'pre-wrap' }}>{user.bio}</p>}

                    {!isOwner && currentUser && (
                        <div style={{ display: 'flex', gap: '12px', justifyContent: 'center' }}>
                            <button
                                onClick={handleFollow}
                                className={isFollowing ? "btn-secondary" : "btn-primary"}
                                style={{ width: 'auto', padding: '10px 32px' }}
                            >
                                {isFollowing ? 'Unfollow' : 'Follow'}
                            </button>
                            <button
                                onClick={() => window.location.href = `/chat/${user._id}`}
                                className="btn-secondary"
                                style={{ width: 'auto', padding: '10px 24px' }}
                            >
                                Message
                            </button>
                        </div>
                    )}

                    {isOwner && (
                        <button
                            onClick={() => {
                                // Populate edit fields when opening modal
                                setEditBio(user.bio || "");
                                setEditHeadline(user.headline || "");
                                setImagePreview(user.profileImage || null);
                                setEditImage(null);
                                setRemoveImage(false);
                                setIsEditing(true);
                            }}
                            className="btn-secondary"
                            style={{ width: 'auto', padding: '10px 24px' }}
                        >
                            Edit Profile
                        </button>
                    )}
                </div>

                {/* Edit Profile Modal */}
                {isEditing && (
                    <div className="modal-overlay" style={{
                        position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
                        background: 'rgba(0,0,0,0.7)', zIndex: 2000,
                        display: 'flex', alignItems: 'center', justifyContent: 'center'
                    }}>
                        <div className="glass-card" style={{ width: '90%', maxWidth: '500px', padding: '32px' }}>
                            <h2 style={{ marginBottom: '24px' }}>Edit Profile</h2>
                            <form onSubmit={handleUpdateProfile}>
                                <div className="form-group" style={{ textAlign: 'center', marginBottom: '20px' }}>

                                    <div style={{ position: 'relative', width: '100px', height: '100px', margin: '0 auto 12px' }}>
                                        <img
                                            src={imagePreview || `https://ui-avatars.com/api/?name=${user.username}`}
                                            onError={(e) => { e.target.onerror = null; e.target.src = `https://ui-avatars.com/api/?name=${user.username}`; }}
                                            alt="Preview"
                                            style={{ width: '100%', height: '100%', borderRadius: '50%', objectFit: 'cover' }}
                                        />
                                        <label htmlFor="profile-upload" style={{
                                            position: 'absolute', bottom: '0', right: '0',
                                            background: 'var(--primary)', color: 'white',
                                            width: '32px', height: '32px', borderRadius: '50%',
                                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                                            cursor: 'pointer', border: '2px solid black'
                                        }}>
                                            📷
                                        </label>
                                        <input
                                            id="profile-upload"
                                            type="file"
                                            accept="image/*"
                                            onChange={handleImageChange}
                                            style={{ display: 'none' }}
                                        />
                                    </div>
                                    <div style={{ display: 'flex', gap: '8px', justifyContent: 'center' }}>
                                        <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Click icon to change</p>
                                        {(imagePreview && !imagePreview.includes('ui-avatars.com')) && (
                                            <button
                                                type="button"
                                                onClick={handleRemoveImage}
                                                style={{ border: 'none', background: 'none', color: '#ef4444', fontSize: '0.8rem', cursor: 'pointer', textDecoration: 'underline' }}
                                            >
                                                Remove Photo
                                            </button>
                                        )}
                                    </div>
                                </div>

                                <div className="form-group">
                                    <label>Headline</label>
                                    <input
                                        type="text"
                                        value={editHeadline}
                                        onChange={(e) => setEditHeadline(e.target.value)}
                                        placeholder="Software Engineer | AI Enthusiast"
                                        maxLength="100"
                                    />
                                </div>
                                <div className="form-group">
                                    <label>Bio</label>
                                    <textarea
                                        value={editBio}
                                        onChange={(e) => setEditBio(e.target.value)}
                                        placeholder="Tell us about yourself..."
                                        rows="4"
                                        maxLength="300"
                                        style={{
                                            width: '100%', padding: '12px', borderRadius: '8px',
                                            background: 'var(--input-bg)', border: '1px solid var(--glass-border)',
                                            color: 'var(--text-primary)', resize: 'none'
                                        }}
                                    />
                                </div>
                                <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end', marginTop: '24px' }}>
                                    <button
                                        type="button"
                                        onClick={() => setIsEditing(false)}
                                        className="btn-secondary"
                                        disabled={updateLoading}
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        type="submit"
                                        className="btn-primary"
                                        disabled={updateLoading}
                                    >
                                        {updateLoading ? 'Saving...' : 'Save Changes'}
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                )}

                <div className="feed-container">
                    <h2 style={{ marginBottom: '24px', opacity: '0.8' }}>Posts</h2>
                    {posts.length === 0 ? (
                        <div className="glass-card" style={{ padding: '40px', textAlign: 'center', color: 'var(--text-secondary)' }}>No posts yet.</div>
                    ) : (
                        posts.map(post => <PostCard key={post._id} post={post} />)
                    )}
                </div>
            </main>

            <aside className="sidebar-column">
                <SuggestedUsers />
            </aside>
        </div>
    );
};

export default Profile;
