import React, { useEffect, useMemo, useState } from 'react';
import { Navigate } from 'react-router-dom';
import {
    Search,
    Ban,
    CheckCircle,
    UserX,
    UserCheck,
    Trash2,
    RefreshCw
} from 'lucide-react';

import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import './AdminUsers.css';

function AdminUsers() {
    const { user } = useAuth();

    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [actionLoading, setActionLoading] = useState(null);
    const [search, setSearch] = useState('');
    const [roleFilter, setRoleFilter] = useState('ALL');

    const fetchUsers = async () => {
        try {
            setError('');
            const response = await api.get('/users');
            setUsers(response.data);
        } catch (err) {
            setError('Unable to load users. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (user?.role === 'ADMIN') {
            fetchUsers();
        }
    }, [user]);

    const filteredUsers = useMemo(() => {
        return users.filter(member => {
            const matchesSearch =
                member.name.toLowerCase().includes(search.toLowerCase()) ||
                member.email.toLowerCase().includes(search.toLowerCase());

            const matchesRole =
                roleFilter === 'ALL' || member.role === roleFilter;

            return matchesSearch && matchesRole;
        });
    }, [users, search, roleFilter]);

    if (!user || user.role !== 'ADMIN') {
        return <Navigate to="/" replace />;
    }

    const isProtected = member =>
        member.role === 'ADMIN' || member.email === user.email;

    const performAction = async (member, action, method = 'put') => {
        const actionNames = {
            block: 'block',
            unblock: 'unblock',
            deactivate: 'deactivate',
            activate: 'activate',
            delete: 'permanently delete'
        };

        if (action === 'delete') {
            const confirmed = window.confirm(
                `Are you sure you want to permanently delete ${member.name}'s account? This action cannot be undone.`
            );

            if (!confirmed) return;
        }

        setActionLoading(`${member.id}-${action}`);
        setError('');

        try {
            if (method === 'delete') {
                await api.delete(`/users/${member.id}`);
            } else {
                await api.put(`/users/${member.id}/${action}`);
            }

            await fetchUsers();
        } catch (err) {
            setError(
                err.response?.data?.message ||
                `Unable to ${actionNames[action]} this account.`
            );
        } finally {
            setActionLoading(null);
        }
    };

    return (
        <div className="admin-users-page">

            <div className="admin-users-header">
                <span className="admin-users-label">ADMINISTRATION</span>
                <h1>User Management</h1>
                <p>
                    Manage, monitor and control all members of your
                    Book Club community.
                </p>
            </div>

            <div className="admin-users-summary">
                <div>
                    <span>Total Members</span>
                    <strong>{users.length}</strong>
                </div>

                <div>
                    <span>Readers</span>
                    <strong>
                        {users.filter(u => u.role === 'READER').length}
                    </strong>
                </div>

                <div>
                    <span>Authors</span>
                    <strong>
                        {users.filter(u => u.role === 'AUTHOR').length}
                    </strong>
                </div>

                <div>
                    <span>Administrators</span>
                    <strong>
                        {users.filter(u => u.role === 'ADMIN').length}
                    </strong>
                </div>
            </div>

            <div className="admin-users-content">

                <div className="admin-users-toolbar">
                    <div>
                        <h2>Registered Members</h2>
                        <p>Manage your community accounts.</p>
                    </div>

                    <button
                        className="admin-refresh-btn"
                        onClick={fetchUsers}
                        disabled={loading}
                    >
                        <RefreshCw size={16} />
                        Refresh
                    </button>
                </div>

                <div className="admin-users-filters">

                    <div className="admin-search-box">
                        <Search size={18} />

                        <input
                            type="text"
                            placeholder="Search by name or email..."
                            value={search}
                            onChange={e => setSearch(e.target.value)}
                        />
                    </div>

                    <select
                        value={roleFilter}
                        onChange={e => setRoleFilter(e.target.value)}
                        className="admin-role-filter"
                    >
                        <option value="ALL">All roles</option>
                        <option value="READER">Readers</option>
                        <option value="AUTHOR">Authors</option>
                        <option value="ADMIN">Administrators</option>
                    </select>

                </div>

                {loading && <p>Loading users...</p>}

                {error && (
                    <p className="admin-users-error">{error}</p>
                )}

                {!loading && !error && filteredUsers.length === 0 && (
                    <p className="admin-users-empty">
                        No users match your search.
                    </p>
                )}

                {!loading && filteredUsers.length > 0 && (
                    <div className="admin-users-table-wrapper">

                        <table className="admin-users-table">

                            <thead>
                                <tr>
                                    <th>ID</th>
                                    <th>Member</th>
                                    <th>Role</th>
                                    <th>Account Status</th>
                                    <th>Registration Date</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>

                            <tbody>
                                {filteredUsers.map(member => {
                                    const protectedAccount = isProtected(member);
                                    const status = member.blocked
                                        ? 'BLOCKED'
                                        : !member.active
                                            ? 'INACTIVE'
                                            : 'ACTIVE';

                                    return (
                                        <tr key={member.id}>

                                            <td>#{member.id}</td>

                                            <td>
                                                <strong>{member.name}</strong>
                                                <small className="admin-member-email">
                                                    {member.email}
                                                </small>
                                            </td>

                                            <td>
                                                <span className={`user-role ${member.role.toLowerCase()}`}>
                                                    {member.role}
                                                </span>
                                            </td>

                                            <td>
                                                <span className={`account-status ${status.toLowerCase()}`}>
                                                    {status}
                                                </span>
                                            </td>

                                            <td>
                                                {new Date(member.createdAt).toLocaleDateString()}
                                            </td>

                                            <td>
                                                {protectedAccount ? (
                                                    <span className="protected-account">
                                                        Protected
                                                    </span>
                                                ) : (
                                                    <div className="admin-user-actions">

                                                        {member.blocked ? (
                                                            <button
                                                                className="action-btn unblock-btn"
                                                                title="Unblock account"
                                                                disabled={actionLoading !== null}
                                                                onClick={() => performAction(member, 'unblock')}
                                                            >
                                                                <CheckCircle size={16} />
                                                                Unblock
                                                            </button>
                                                        ) : (
                                                            <button
                                                                className="action-btn block-btn"
                                                                title="Block account"
                                                                disabled={actionLoading !== null}
                                                                onClick={() => performAction(member, 'block')}
                                                            >
                                                                <Ban size={16} />
                                                                Block
                                                            </button>
                                                        )}

                                                        {member.active ? (
                                                            <button
                                                                className="action-btn deactivate-btn"
                                                                title="Deactivate account"
                                                                disabled={actionLoading !== null}
                                                                onClick={() => performAction(member, 'deactivate')}
                                                            >
                                                                <UserX size={16} />
                                                                Deactivate
                                                            </button>
                                                        ) : (
                                                            <button
                                                                className="action-btn activate-btn"
                                                                title="Activate account"
                                                                disabled={actionLoading !== null}
                                                                onClick={() => performAction(member, 'activate')}
                                                            >
                                                                <UserCheck size={16} />
                                                                Activate
                                                            </button>
                                                        )}

                                                        <button
                                                            className="action-btn delete-btn"
                                                            title="Delete account"
                                                            disabled={actionLoading !== null}
                                                            onClick={() => performAction(member, 'delete', 'delete')}
                                                        >
                                                            <Trash2 size={16} />
                                                            Delete
                                                        </button>

                                                    </div>
                                                )}
                                            </td>

                                        </tr>
                                    );
                                })}
                            </tbody>

                        </table>
                    </div>
                )}

                {!loading && (
                    <p className="admin-users-count">
                        Showing {filteredUsers.length} of {users.length} members
                    </p>
                )}

            </div>
        </div>
    );
}

export default AdminUsers;