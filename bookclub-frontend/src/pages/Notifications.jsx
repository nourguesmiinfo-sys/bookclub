
import React, { useEffect, useState } from 'react';
import api from '../services/api';
import './Notifications.css';

function Notifications() {
    const [notifications, setNotifications] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    const loadNotifications = async () => {
        try {
            setLoading(true);
            setError('');

            const response = await api.get('/notifications');
            setNotifications(response.data);
        } catch (err) {
            setError('Unable to load notifications.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadNotifications();
    }, []);

    const markAsRead = async (id) => {
        try {
            await api.put(`/notifications/${id}/read`);

            setNotifications(previous =>
                previous.map(notification =>
                    notification.id === id
                        ? { ...notification, read: true }
                        : notification
                )
            );
        } catch (err) {
            setError('Unable to update notification.');
        }
    };

    const markAllAsRead = async () => {
        try {
            await api.put('/notifications/read-all');

            setNotifications(previous =>
                previous.map(notification => ({
                    ...notification,
                    read: true
                }))
            );
        } catch (err) {
            setError('Unable to mark all notifications as read.');
        }
    };

    const unreadCount = notifications.filter(
        notification => !notification.read
    ).length;

    return (
        <div className="notifications-page">
            <div className="notifications-header">
                <div>
                    <h1>Notifications</h1>
                    <p>
                        Stay updated with what's happening in your Book Club.
                    </p>
                </div>

                {unreadCount > 0 && (
                    <button onClick={markAllAsRead}>
                        Mark all as read
                    </button>
                )}
            </div>

            <div className="notifications-count">
                {unreadCount} unread notification(s)
            </div>

            {error && <p className="notifications-error">{error}</p>}

            {loading ? (
                <p>Loading notifications...</p>
            ) : notifications.length === 0 ? (
                <div className="notifications-empty">
                    <h2>You're all caught up!</h2>
                    <p>You don't have any notifications yet.</p>
                </div>
            ) : (
                <div className="notifications-list">
                    {notifications.map(notification => (
                        <div
                            key={notification.id}
                            className={`notification-card ${
                                notification.read ? 'read' : 'unread'
                            }`}
                        >
                            <div className="notification-content">
                                <strong>{notification.actorName}</strong>
                                <p>{notification.message}</p>
                                <small>
                                    {new Date(notification.createdAt)
                                        .toLocaleString()}
                                </small>
                            </div>

                            {!notification.read && (
                                <button
                                    onClick={() =>
                                        markAsRead(notification.id)
                                    }
                                >
                                    Mark as read
                                </button>
                            )}
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}

export default Notifications;
