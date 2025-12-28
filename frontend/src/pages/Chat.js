import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import api from '../api';

export default function Chat() {
    const { userId: urlUserId } = useParams(); // If we navigate to /chat/:userId
    const navigate = useNavigate();
    const [conversations, setConversations] = useState([]);
    const [activeChat, setActiveChat] = useState(null);
    const [messages, setMessages] = useState([]);
    const [newMessage, setNewMessage] = useState("");
    const scrollRef = useRef();
    const currentUser = JSON.parse(localStorage.getItem('user'));



    // Auto-scroll to bottom of chat
    useEffect(() => {
        scrollRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [messages]);

    const fetchConversations = useCallback(async () => {
        try {
            const res = await api.get('/messages/conversations');
            setConversations(res.data);
        } catch (error) {
            console.error("Failed to load conversations", error);
        }
    }, []);

    const loadChat = useCallback(async (userId) => {
        try {
            // Find user details if strictly navigating from URL and not in conversation list
            // For simplicity, we just fetch messages. The UI needs the user object.
            // If it's from the list, we have the user object. 
            // If from URL, we might need to fetch profile or relies on messages to populate header. 

            // Let's fetch the messages first
            const res = await api.get(`/messages/${userId}`);
            setMessages(res.data);

            // Set active chat user details. 
            // If we have it in conversations, grab it. If not, fetch it (or infer from first message if exists, but safer to fetch profile).
            const existingConv = conversations.find(c => c.user._id === userId);
            if (existingConv) {
                setActiveChat(existingConv.user);
            } else {
                // Fetch user profile if strictly new chat
                // const profileRes = await api.get(`/api/profiles/${userId}`); // This endpoint expects username usually... wait.
                // My profile endpoint is /api/profiles/:username in code above. I need an ID based lookup or keep it simple.
                // A workaround: the "Message" button on profile page can pass state or we just use what we have.
                // Let's stick to simple: if not in list, maybe it's a new chat.
                // For now, if we don't have the user object, we might fail to show the header name nicely until a message is sent or we fetch it.
                // Let's assume for now we can get it from the message history if it exists.
                if (res.data.length > 0) {
                    const other = res.data[0].senderId._id === userId ? res.data[0].senderId : res.data[0].receiverId;
                    setActiveChat(other);
                }
            }
        } catch (error) {
            console.error("Failed to load chat", error);
        }
    }, [conversations]);

    // Fetch conversations list on mount
    useEffect(() => {
        fetchConversations();
    }, [fetchConversations]);

    // If URL has userId, load that chat immediately
    useEffect(() => {
        if (urlUserId) {
            loadChat(urlUserId);
        }
    }, [urlUserId, loadChat]);

    const handleSendMessage = async (e) => {
        e.preventDefault();
        if (!newMessage.trim() || !urlUserId) return;

        try {
            const res = await api.post('/messages', {
                receiverId: urlUserId,
                text: newMessage
            });
            setMessages([...messages, res.data]);
            setNewMessage("");

            // Refresh conversation list to show latest message snippet
            fetchConversations();
        } catch (error) {
            console.error("Failed to send message", error);
        }
    };

    // Selecting a conversation from the sidebar
    const selectConversation = (userId) => {
        navigate(`/chat/${userId}`);
    };

    return (
        <div className="app-container" style={{ height: '100vh', overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
            <nav className="navbar">
                <div className="nav-content">
                    <h1 className="logo" onClick={() => navigate('/feed')} style={{ cursor: 'pointer' }}>SocialMedia Chat</h1>
                    <div className="nav-actions">
                        <Link to={`/profile/${currentUser?.username}`} className="username" style={{ cursor: 'pointer', textDecoration: 'none', color: 'var(--text-primary)', fontWeight: 'bold' }}>
                            @{currentUser?.username}
                        </Link>
                        <button onClick={() => navigate('/feed')} className="btn-secondary">Back to Feed</button>
                    </div>
                </div>
            </nav>

            <div className="chat-container layout-container" style={{ flex: 1, padding: '20px', height: 'calc(100vh - 80px)', display: 'grid', gridTemplateColumns: '300px 1fr', gap: '20px' }}>

                {/* Sidebar: Conversation List */}
                <div className="glass-card conversations-list" style={{ overflowY: 'auto' }}>
                    <h3 style={{ padding: '16px', borderBottom: '1px solid var(--glass-border)' }}>Messages</h3>
                    {conversations.length === 0 ? (
                        <div style={{ padding: '20px', textAlign: 'center', color: 'var(--text-secondary)' }}>No conversations</div>
                    ) : (
                        conversations.map(c => (
                            <div
                                key={c.user._id}
                                onClick={() => selectConversation(c.user._id)}
                                style={{
                                    padding: '12px 16px',
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '12px',
                                    cursor: 'pointer',
                                    background: urlUserId === c.user._id ? 'var(--glass-hover)' : 'transparent',
                                    borderBottom: '1px solid var(--glass-border)'
                                }}
                            >
                                <img
                                    src={c.user.profileImage || `https://ui-avatars.com/api/?name=${c.user.username}`}
                                    onError={(e) => { e.target.onerror = null; e.target.src = `https://ui-avatars.com/api/?name=${c.user.username}`; }}
                                    style={{ width: '40px', height: '40px', borderRadius: '50%', objectFit: 'cover' }}
                                    alt=""
                                />
                                <div style={{ overflow: 'hidden' }}>
                                    <div style={{ fontWeight: '600' }}>{c.user.username}</div>
                                    <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                                        {c.lastMessage.senderId === currentUser.id ? 'You: ' : ''}{c.lastMessage.text}
                                    </div>
                                </div>
                            </div>
                        ))
                    )}
                </div>

                {/* Main Chat Window */}
                <div className="glass-card chat-window" style={{ display: 'flex', flexDirection: 'column' }}>
                    {urlUserId ? (
                        <>
                            {/* Chat Header */}
                            <div style={{ padding: '16px', borderBottom: '1px solid var(--glass-border)', display: 'flex', alignItems: 'center', gap: '12px' }}>
                                {activeChat && (
                                    <>
                                        <img
                                            src={activeChat.profileImage || `https://ui-avatars.com/api/?name=${activeChat.username}`}
                                            onError={(e) => { e.target.onerror = null; e.target.src = `https://ui-avatars.com/api/?name=${activeChat.username}`; }}
                                            style={{ width: '36px', height: '36px', borderRadius: '50%', objectFit: 'cover' }}
                                            alt=""
                                        />
                                        <span style={{ fontWeight: '700', fontSize: '1.1rem' }}>{activeChat.username}</span>
                                    </>
                                )}
                                {!activeChat && <span>Loading user...</span>}
                            </div>

                            {/* Messages Area */}
                            <div style={{ flex: 1, overflowY: 'auto', padding: '20px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
                                {messages.map((msg, index) => {
                                    const isMe = msg.senderId._id === currentUser.id;
                                    return (
                                        <div key={index} style={{
                                            alignSelf: isMe ? 'flex-end' : 'flex-start',
                                            maxWidth: '70%',
                                            display: 'flex',
                                            flexDirection: 'column',
                                            alignItems: isMe ? 'flex-end' : 'flex-start'
                                        }}>
                                            <div style={{
                                                padding: '10px 16px',
                                                background: isMe ? 'var(--primary)' : 'var(--glass-hover)',
                                                color: isMe ? '#fff' : 'var(--text-primary)',
                                                borderRadius: '16px',
                                                borderBottomRightRadius: isMe ? '4px' : '16px',
                                                borderBottomLeftRadius: isMe ? '16px' : '4px'
                                            }}>
                                                {msg.text}
                                            </div>
                                            <span style={{ fontSize: '0.7rem', color: 'var(--text-secondary)', marginTop: '4px' }}>
                                                {new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                            </span>
                                        </div>
                                    )
                                })}
                                <div ref={scrollRef} />
                            </div>

                            {/* Input Area */}
                            <form onSubmit={handleSendMessage} style={{ padding: '16px', borderTop: '1px solid var(--glass-border)', display: 'flex', gap: '12px' }}>
                                <input
                                    type="text"
                                    value={newMessage}
                                    onChange={(e) => setNewMessage(e.target.value)}
                                    placeholder="Type a message..."
                                    style={{
                                        flex: 1,
                                        padding: '12px 20px',
                                        borderRadius: '24px',
                                        border: '1px solid var(--glass-border)',
                                        background: 'var(--input-bg)',
                                        color: 'var(--text-primary)',
                                        outline: 'none'
                                    }}
                                />
                                <button type="submit" className="btn-primary" disabled={!newMessage.trim()}>
                                    Send
                                </button>
                            </form>
                        </>
                    ) : (
                        <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-secondary)' }}>
                            Select a conversation to start chatting
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
