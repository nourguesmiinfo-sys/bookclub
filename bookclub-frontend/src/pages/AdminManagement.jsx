
import React, { useEffect, useState } from 'react';
import api from '../services/api';
import './AdminManagement.css';

function AdminManagement() {
    const [admins, setAdmins] = useState([]);
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [message, setMessage] = useState('');

    const fetchAdmins = async () => {
    try {
        const [adminResponse, userResponse] = await Promise.all([
            api.get('/admin/management'),
            api.get('/users')
        ]);

        setAdmins(adminResponse.data);
        setUsers(userResponse.data);
    } catch (err) {
        setError('Unable to load administration data.');
    } finally {
        setLoading(false);
    }
};

    useEffect(() => {
        fetchAdmins();
    }, []);

    const handleRevoke = async (id) => {
        if (!window.confirm('Revoke administrator access?')) return;

        try {
            await api.put(`/admin/management/${id}/revoke`);
            setMessage('Administrator access revoked successfully.');
            setError('');
            fetchAdmins();
        } catch (err) {
            setError(
                err.response?.data?.message ||
                'Unable to revoke administrator access.'
            );
            setMessage('');
        }
    };


const handlePromote = async (id) => {
    if (!window.confirm('Promote this user to administrator?')) return;

    try {
        await api.put(`/admin/management/${id}/promote`);

        setMessage('User promoted to administrator successfully.');
        setError('');

        fetchAdmins();
    } catch (err) {
        setError(
            err.response?.data?.message ||
            'Unable to promote user.'
        );
        setMessage('');
    }
};




    if (loading) {
        return <div>Loading administrators...</div>;
    }

    return (
        <div className="admin-management">
            <div className="management-header">
                <h1>Administration</h1>
                <p>Manage administrative access and permissions.</p>
            </div>

            {message && <div className="management-success">{message}</div>}
            {error && <div className="management-error">{error}</div>}

            <div className="management-stats">
                <div className="management-stat-card">
                    <h3>Total Administrators</h3>
                    <strong>{admins.length}</strong>
                </div>
            </div>

            <div className="management-table-container">
                <h2>Administrator Accounts</h2>

                {admins.length === 0 ? (
                    <p>No administrator accounts found.</p>
                ) : (
                    <table className="management-table">
                        <thead>
                            <tr>
                                <th>Name</th>
                                <th>Email</th>
                                <th>Account Status</th>
                                <th>Action</th>
                            </tr>
                        </thead>

                        <tbody>
                            {admins.map(admin => (
                                <tr key={admin.id}>
                                    <td>{admin.name}</td>
                                    <td>{admin.email}</td>
                                    <td>
                                        {admin.blocked
                                            ? 'Blocked'
                                            : admin.active
                                                ? 'Active'
                                                : 'Inactive'}
                                    </td>
                                    <td>
                                        <button
                                            className="revoke-btn"
                                            onClick={() => handleRevoke(admin.id)}
                                        >
                                            Revoke Access
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )}
            </div>

<div className="management-table-container">
    <h2>Users Eligible for Administrator Access</h2>

    <table className="management-table">
        <thead>
            <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Current Role</th>
                <th>Action</th>
            </tr>
        </thead>

        <tbody>
            {users
                .filter(user =>
                    user.role !== 'ADMIN' &&
                    user.active &&
                    !user.blocked
                )
                .map(user => (
                    <tr key={user.id}>
                        <td>{user.name}</td>
                        <td>{user.email}</td>
                        <td>{user.role}</td>
                        <td>
                            <button
                                className="promote-btn"
                                onClick={() =>
                                    handlePromote(user.id)
                                }
                            >
                                Promote to Admin
                            </button>
                        </td>
                    </tr>
                ))}
        </tbody>
    </table>
</div>

        </div>
    );
}

export default AdminManagement;
