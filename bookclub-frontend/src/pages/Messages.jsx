
import React, { useEffect, useState } from 'react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import './Messages.css';
import readingIllustration from '../assets/reading-illustration.png';
import libraryShelf from '../assets/library-shelf.png';

export default function Messages() {
    const { user } = useAuth();

    const [conversations, setConversations] = useState([]);
    const [users, setUsers] = useState([]);
    const [selectedUser, setSelectedUser] = useState(null);
    const [messages, setMessages] = useState([]);
    const [content, setContent] = useState('');
    const [showNewMessage, setShowNewMessage] = useState(false);
    const [search, setSearch] = useState('');
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    // Load and group existing conversations
    const loadConversations = async () => {
        try {
            const response = await api.get('/messages/my-messages');

            const currentUserId = Number(user?.id);
            const grouped = new Map();

            const sortedMessages = [...response.data].sort(
                (a, b) => new Date(b.sentAt) - new Date(a.sentAt)
            );

            sortedMessages.forEach(message => {
                const isSender =
                    Number(message.senderId) === currentUserId;

                const otherId = Number(
                    isSender ? message.receiverId : message.senderId
                );

                const otherName = isSender
                    ? message.receiverName
                    : message.senderName;
                
                const otherAvatar = isSender
                    ? message.receiverAvatarUrl
                    : message.senderAvatarUrl;

                // Keep only the latest message for each reader
                if (!grouped.has(otherId)) {
                    grouped.set(otherId, {
                        id: otherId,
                        name: otherName,
                        avatarUrl: otherAvatar,
                        lastMessage: message.content,
                        sentAt: message.sentAt
                    });
                }
            });

            const updatedConversations = Array.from(grouped.values());

            setConversations(updatedConversations);

            return updatedConversations;

        } catch (err) {
            setError('Unable to load conversations.');
            return [];
        } finally {
            setLoading(false);
        }
    };

    // Load only readers without an existing conversation
    const loadUsers = async () => {
        try {
            const updatedConversations = await loadConversations();

            const response = await api.get('/users');

            const existingConversationIds = new Set(
                updatedConversations.map(conversation =>
                    Number(conversation.id)
                )
            );

            const availableReaders = response.data.filter(reader =>
                Number(reader.id) !== Number(user?.id) &&
                !existingConversationIds.has(Number(reader.id))
            );

            setUsers(availableReaders);
            setShowNewMessage(true);

        } catch (err) {
            setError('Unable to load readers.');
        }
    };

    // Open an existing conversation or prepare a new one
    const loadConversation = async reader => {
        setSelectedUser(reader);
        setMessages([]);
        setContent('');
        setError('');
        setShowNewMessage(false);

        try {
            const response = await api.get(
                `/messages/conversation/${reader.id}`
            );

            setMessages(response.data);

        } catch (err) {
            setError('Unable to load this conversation.');
        }
    };

    // Send a message
    const sendMessage = async e => {
        e.preventDefault();

        if (!content.trim() || !selectedUser) return;

        try {
            await api.post(`/messages/${selectedUser.id}`, {
                content: content.trim()
            });

            setContent('');

            await loadConversation(selectedUser);
            await loadConversations();

        } catch (err) {
            setError(
                err.response?.data?.message ||
                'Unable to send message.'
            );
        }
    };

    useEffect(() => {
        if (user?.id) {
            loadConversations();
        }
    }, [user?.id]);

    const getInitial = name =>
        (name || '?').charAt(0).toUpperCase();

    const formatDate = date => {
        if (!date) return '';

        const parsed = new Date(date);

        if (Number.isNaN(parsed.getTime())) return '';

        return parsed.toLocaleDateString('en-GB');
    };

    const formatTime = date => {
        if (!date) return '';

        const parsed = new Date(date);

        if (Number.isNaN(parsed.getTime())) return '';

        return parsed.toLocaleTimeString('en-GB', {
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    const filteredConversations = conversations.filter(
        conversation =>
            (conversation.name || '')
                .toLowerCase()
                .includes(search.toLowerCase())
    );

    if (loading) {
        return (
            <main className="messages-page">
                <p className="messages-loading">
                    Opening your conversations...
                </p>
            </main>
        );
    }

    return (
        <main className="messages-page">

            {/* Decorative bookshelf */}
            <div className="library-decoration" aria-hidden="true">
                <img src={libraryShelf} alt="" />
            </div>

            {/* Page heading */}
            <header className="messages-heading">
                <div className="messages-title-row">
                    <span className="title-book-icon" aria-hidden="true">
                        ♧
                    </span>

                    <h1>Private Messages</h1>

                    <span className="title-leaf" aria-hidden="true">
                        ❧
                    </span>
                </div>

                <p>
                    Chat with fellow readers, discuss books,
                    and share recommendations.
                </p>
            </header>

            <div className="messages-layout">

                {/* Conversations sidebar */}
                <aside className="conversations-panel">

                    <div className="conversations-heading">
                        <h2>My Conversations</h2>
                        <span className="bookmark-icon">▮</span>
                    </div>

                    <div className="conversation-search">
                        <span aria-hidden="true">⌕</span>

                        <input
                            type="search"
                            placeholder="Search conversations..."
                            aria-label="Search conversations"
                            value={search}
                            onChange={e => setSearch(e.target.value)}
                        />
                    </div>

                    <button
                        type="button"
                        className="new-message-btn"
                        onClick={() => {
                            if (showNewMessage) {
                                setShowNewMessage(false);
                            } else {
                                loadUsers();
                            }
                        }}
                    >
                        <span aria-hidden="true">✎</span>
                        New Message
                    </button>

                    {showNewMessage && (
                        <div className="new-readers-panel">
                            <h3>Choose a reader</h3>

                            <div className="new-readers-list">

                                {users.map(reader => (
                                    <button
                                        type="button"
                                        key={reader.id}
                                        className="reader-option"
                                        onClick={() =>
                                            loadConversation(reader)
                                        }
                                    >
                                        <span className="reader-avatar">
    {reader.avatarUrl ? (
        <img
            src={reader.avatarUrl}
            alt={`${reader.name}'s avatar`}
        />
    ) : (
        getInitial(reader.name)
    )}
</span>

                                        <span>{reader.name}</span>
                                    </button>
                                ))}

                                {users.length === 0 && (
                                    <p>
                                        You've already started
                                        conversations with all available readers.
                                    </p>
                                )}
                            </div>
                        </div>
                    )}

                    <div className="conversation-list">

                        {filteredConversations.map(conversation => (
                            <button
                                type="button"
                                key={conversation.id}
                                onClick={() =>
                                    loadConversation(conversation)
                                }
                                className={`conversation-item ${
                                    Number(selectedUser?.id) ===
                                    Number(conversation.id)
                                        ? 'active'
                                        : ''
                                }`}
                            >
                                <span className="conversation-avatar">
    {conversation.avatarUrl ? (
        <img
            src={conversation.avatarUrl}
            alt={`${conversation.name}'s avatar`}
        />
    ) : (
        getInitial(conversation.name)
    )}
</span>

                                <span className="conversation-info">
                                    <strong>{conversation.name}</strong>

                                    <span className="conversation-preview">
                                        {conversation.lastMessage}
                                    </span>
                                </span>

                                <span className="conversation-date">
                                    <span>
                                        {formatDate(conversation.sentAt)}
                                    </span>

                                    <span>
                                        {formatTime(conversation.sentAt)}
                                    </span>
                                </span>
                            </button>
                        ))}

                        {filteredConversations.length === 0 && (
                            <div className="no-conversations">
                                <span aria-hidden="true">♡</span>
                                <p>No conversations found.</p>
                                <small>
                                    Start a new chapter with another reader!
                                </small>
                            </div>
                        )}
                    </div>
                </aside>

                {/* Main chat area */}
                <section className="chat-panel">

                    <div className="chat-inner-border">

                        {!selectedUser && (
                            <div
                                className="chat-bookmark"
                                aria-hidden="true"
                            >
                                ♧
                            </div>
                        )}

                        {error && (
                            <p className="messages-error" role="alert">
                                {error}
                            </p>
                        )}

                        {selectedUser ? (

                            <div className="active-chat">

                                <header className="chat-header">
                                    <div className="chat-user-avatar">
    {selectedUser.avatarUrl ? (
        <img
            src={selectedUser.avatarUrl}
            alt={`${selectedUser.name}'s avatar`}
        />
    ) : (
        getInitial(selectedUser.name)
    )}
</div>

                                    <div className="chat-user-details">
                                        <h2>{selectedUser.name}</h2>
                                        <p>Your reading conversation</p>
                                    </div>

                                    <span
                                        className="chat-header-book"
                                        aria-hidden="true"
                                    >
                                        ♡
                                    </span>
                                </header>

                                <div className="chat-messages">

                                    {messages.map(message => {
                                        const isMine =
                                            Number(message.senderId) ===
                                            Number(user?.id);

                                        return (
                                            <div
                                                key={message.id}
                                                className={`message-row ${
                                                    isMine
                                                        ? 'sent'
                                                        : 'received'
                                                }`}
                                            >
                                                <div className="message-bubble">
                                                    <p>{message.content}</p>

                                                    <small>
                                                        {formatTime(
                                                            message.sentAt
                                                        )}
                                                    </small>
                                                </div>
                                            </div>
                                        );
                                    })}

                                    {messages.length === 0 && (
                                        <div className="first-message">
                                            <span aria-hidden="true">✧</span>

                                            <h3>A new chapter begins...</h3>

                                            <p>
                                                Send your first message
                                                to {selectedUser.name}.
                                            </p>
                                        </div>
                                    )}
                                </div>

                                <form
                                    className="chat-input-area"
                                    onSubmit={sendMessage}
                                >
                                    <input
                                        type="text"
                                        value={content}
                                        onChange={e =>
                                            setContent(e.target.value)
                                        }
                                        placeholder="Write your message..."
                                        maxLength={2000}
                                        required
                                    />

                                    <button
                                        type="submit"
                                        className="send-message-btn"
                                        disabled={!content.trim()}
                                    >
                                        Send
                                        <span aria-hidden="true">➤</span>
                                    </button>
                                </form>
                            </div>

                        ) : (

                            <div className="chat-empty-state">

                                <div className="empty-illustration">
                                    <img
                                        src={readingIllustration}
                                        alt="Vintage books, an open book, flowers and a cup of coffee"
                                    />
                                </div>

                                <h2>
                                    Every great story starts with
                                    a conversation.
                                </h2>

                                <div
                                    className="empty-divider"
                                    aria-hidden="true"
                                >
                                    <span></span>
                                    <span className="divider-book">♧</span>
                                    <span></span>
                                </div>

                                <p>
                                    Choose a reader and let your
                                    next chapter begin.
                                </p>

                            </div>

                        )}
                    </div>
                </section>
            </div>
        </main>
    );
}
