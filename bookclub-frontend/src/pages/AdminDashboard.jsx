import React from 'react';
import { Link, Navigate } from 'react-router-dom';
import {
    Users,
    Flag,
    BookOpen,
    BarChart3,
    Settings,
    ShieldCheck,
    ArrowRight
} from 'lucide-react';

import { useAuth } from '../context/AuthContext';
import './AdminDashboard.css';

function AdminDashboard() {
    const { user } = useAuth();

    if (!user || user.role !== 'ADMIN') {
        return <Navigate to="/" replace />;
    }

    const sections = [
        {
            title: 'User Management',
            description: 'View and manage all registered members.',
            icon: Users,
            link: '/admin/users',
            status: 'Available'
        },
        {
            title: 'Reports',
            description: 'Review reports submitted by community members.',
            icon: Flag,
            link: '/admin/reports',
            status: 'Available'
        },
        {
            title: 'Book Management',
            description: 'Manage published books and platform content.',
            icon: BookOpen,
            status: 'Coming later'
        },
        {
            title: 'Statistics',
            description: 'Explore platform activity and community insights.',
            icon: BarChart3,
            status: 'Coming later'
        },
        {
            title: 'Platform Settings',
            description: 'Configure the Book Club platform.',
            icon: Settings,
            status: 'Coming later'
        },
        {
            title: 'Administration',
            description: 'Manage administrative access and permissions.',
            icon: ShieldCheck,
            status: 'Coming later'
        }
    ];

    return (
        <div className="admin-dashboard">
            <div className="admin-dashboard-header">
                <div>
                    <span className="admin-dashboard-label">
                        BOOK CLUB · CONTROL CENTER
                    </span>

                    <h1>Admin Dashboard</h1>

                    <p>
                        Welcome back, {user.name}. Here's your platform
                        administration center.
                    </p>
                </div>

                <div className="admin-dashboard-welcome-icon">
                    <ShieldCheck size={35} />
                </div>
            </div>

            <div className="admin-dashboard-section">
                <div className="admin-dashboard-section-heading">
                    <h2>Platform Management</h2>
                    <p>Choose a section to manage your community.</p>
                </div>

                <div className="admin-dashboard-grid">
                    {sections.map((section) => {
                        const Icon = section.icon;

                        return (
                            <div
                                className={`admin-dashboard-card ${
                                    section.link ? 'active-card' : 'disabled-card'
                                }`}
                                key={section.title}
                            >
                                <div className="admin-card-top">
                                    <div className="admin-card-icon">
                                        <Icon size={23} />
                                    </div>

                                    <span className={
                                        section.link
                                            ? 'admin-status available'
                                            : 'admin-status coming'
                                    }>
                                        {section.status}
                                    </span>
                                </div>

                                <h3>{section.title}</h3>
                                <p>{section.description}</p>

                                {section.link ? (
                                    <Link
                                        to={section.link}
                                        className="admin-card-link"
                                    >
                                        Open section <ArrowRight size={16} />
                                    </Link>
                                ) : (
                                    <span className="admin-card-coming">
                                        Feature planned
                                    </span>
                                )}
                            </div>
                        );
                    })}
                </div>
            </div>
        </div>
    );
}

export default AdminDashboard;