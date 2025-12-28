import { useState } from "react";
import api from "../api";

export default function CreatePost({ onPostCreated }) {
    const [text, setText] = useState("");
    const [media, setMedia] = useState(null);
    const [mediaPreview, setMediaPreview] = useState(null);
    const [mediaType, setMediaType] = useState(null); // 'image' or 'video'
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const handleMediaChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            if (file.size > 50 * 1024 * 1024) {
                setError("Media must be less than 50MB");
                return;
            }

            setMedia(file);
            setMediaPreview(URL.createObjectURL(file));
            setMediaType(file.type.startsWith('video/') ? 'video' : 'image');
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");
        setSuccess("");

        if (!text.trim()) {
            setError("Please enter some text");
            return;
        }

        setLoading(true);

        try {
            const formData = new FormData();
            formData.append("text", text);
            if (media) {
                formData.append("media", media);
            }

            const response = await api.post("/posts", formData, {
                headers: {
                    "Content-Type": "multipart/form-data"
                }
            });

            if (response.data.status === "flagged") {
                setSuccess("Post created but flagged for review by AI moderation");
            } else {
                setSuccess("Post created successfully!");
            }

            setText("");
            setMedia(null);
            setMediaPreview(null);
            setMediaType(null);

            if (onPostCreated) {
                onPostCreated();
            }

            setTimeout(() => setSuccess(""), 3000);
        } catch (err) {
            setError(err.response?.data?.error || "Failed to create post");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="create-post glass-card">
            <h2>Create Post</h2>

            {error && <div className="error-message">{error}</div>}
            {success && <div className="success-message">{success}</div>}

            <form onSubmit={handleSubmit}>
                <textarea
                    value={text}
                    onChange={(e) => setText(e.target.value)}
                    placeholder="What's on your mind?"
                    rows="4"
                    maxLength="5000"
                />

                {mediaPreview && (
                    <div className="image-preview">
                        {mediaType === 'video' ? (
                            <video src={mediaPreview} controls style={{ maxWidth: '100%', maxHeight: '300px' }} />
                        ) : (
                            <img src={mediaPreview} alt="Preview" />
                        )}
                        <button
                            type="button"
                            onClick={() => {
                                setMedia(null);
                                setMediaPreview(null);
                                setMediaType(null);
                            }}
                            className="remove-image"
                        >
                            ✕
                        </button>
                    </div>
                )}

                <div className="post-actions">
                    <label htmlFor="media-upload" className="btn-upload">
                        📷 Add Image/Video
                    </label>
                    <input
                        id="media-upload"
                        type="file"
                        accept="image/*,video/*"
                        onChange={handleMediaChange}
                        style={{ display: "none" }}
                    />

                    <button type="submit" className="btn-primary" disabled={loading}>
                        {loading ? "Posting..." : "Post"}
                    </button>
                </div>
            </form>
        </div>
    );
}
