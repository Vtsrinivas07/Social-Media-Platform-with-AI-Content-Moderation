import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api";

export default function PostCard({ post, onUpdate }) {
    const navigate = useNavigate();
    const [showComments, setShowComments] = useState(false);
    const [commentText, setCommentText] = useState("");
    const [loading, setLoading] = useState(false);
    const currentUser = JSON.parse(localStorage.getItem("user") || "{}");

    const handleLike = async () => {
        try {
            await api.post(`/posts/${post._id}/like`);
            if (onUpdate) onUpdate();
        } catch (error) {
            console.error("Failed to like post:", error);
        }
    };

    const handleComment = async (e) => {
        e.preventDefault();
        if (!commentText.trim()) return;

        setLoading(true);
        try {
            await api.post(`/posts/${post._id}/comments`, { text: commentText });
            setCommentText("");
            if (onUpdate) onUpdate();
        } catch (error) {
            console.error("Failed to add comment:", error);
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async () => {
        if (!window.confirm("Are you sure you want to delete this post?")) return;

        try {
            await api.delete(`/posts/${post._id}`);
            if (onUpdate) onUpdate();
        } catch (error) {
            console.error("Failed to delete post:", error);
        }
    };



    const isLiked = post.likes?.includes(currentUser._id || currentUser.id);
    const canDelete = post.userId?._id === (currentUser._id || currentUser.id) || currentUser.role === "admin";

    return (
        <div className="post-card glass-card">

            <div className="post-header">
                <div className="post-user" onClick={() => navigate(`/profile/${post.userId?.username}`)} style={{ cursor: 'pointer' }}>
                    <div className="avatar">
                        <img
                            src={post.userId?.profileImage || `https://ui-avatars.com/api/?name=${post.userId?.username}&background=random`}
                            onError={(e) => { e.target.onerror = null; e.target.src = `https://ui-avatars.com/api/?name=${post.userId?.username}&background=random`; }}
                            alt=""
                            style={{ width: '100%', height: '100%', borderRadius: 'inherit', objectFit: 'cover' }}
                        />
                    </div>
                    <div>
                        <div className="username" style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                            @{post.userId?.username}
                            {post.userId?.isVerified && (
                                <span title="Verified" style={{ color: '#0095f6', fontSize: '1rem' }}>verified</span>
                            )}
                        </div>
                        {post.userId?.headline && (
                            <div className="headline" style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{post.userId?.headline}</div>
                        )}
                        <div className="post-date">
                            {new Date(post.createdAt).toLocaleDateString()}
                        </div>
                    </div>
                </div>
                {canDelete && (
                    <button onClick={(e) => { e.stopPropagation(); handleDelete(); }} className="btn-delete">
                        Delete
                    </button>
                )}
            </div>

            <div className="post-content">
                <p>{post.text}</p>
                {post.videoUrl ? (
                    <video controls src={post.videoUrl} className="post-image" style={{ maxHeight: '500px' }} />
                ) : post.imageUrl ? (
                    <img src={post.imageUrl} alt="Post" className="post-image" />
                ) : null}
            </div>

            <div className="post-stats">
                <span>{post.likes?.length || 0} Likes</span>
                <span>•</span>
                <span>{post.comments?.filter(c => c.status === "approved").length || 0} Comments</span>
            </div>

            <div className="post-actions-bar">
                <button
                    onClick={handleLike}
                    className={`action-btn ${isLiked ? "liked" : ""}`}
                >
                    {isLiked ? "❤️" : "🤍"} Like
                </button>
                <button
                    onClick={() => setShowComments(!showComments)}
                    className="action-btn"
                >
                    💬 Comment
                </button>
            </div>

            {showComments && (
                <div className="comments-section">
                    <form onSubmit={handleComment} className="comment-form">
                        <input
                            type="text"
                            value={commentText}
                            onChange={(e) => setCommentText(e.target.value)}
                            placeholder="Write a comment..."
                            disabled={loading}
                        />
                        <button type="submit" disabled={loading || !commentText.trim()}>
                            {loading ? "..." : "Post"}
                        </button>
                    </form>

                    <div className="comments-list">
                        {post.comments
                            ?.filter((comment) => comment.status === "approved")
                            .map((comment, index) => (
                                <div key={index} className="comment">
                                    <div className="comment-avatar">
                                        {comment.userId?.username?.[0]?.toUpperCase()}
                                    </div>
                                    <div className="comment-content">
                                        <div className="comment-username">
                                            @{comment.userId?.username}
                                        </div>
                                        <p>{comment.text}</p>
                                    </div>
                                </div>
                            ))}
                    </div>
                </div>
            )}
        </div>
    );
}
