
import React, { useEffect, useState } from 'react';
import api from '../services/api';
import './AdminSettings.css';

function AdminSettings() {
    const [settings, setSettings] = useState({
        platformName: '',
        description: '',
        allowRegistrations: true
    });

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [message, setMessage] = useState('');
    const [error, setError] = useState('');

    useEffect(() => {
        const fetchSettings = async () => {
            try {
                const response = await api.get('/admin/settings');
                setSettings(response.data);
            } catch (err) {
                setError('Unable to load platform settings.');
            } finally {
                setLoading(false);
            }
        };

        fetchSettings();
    }, []);

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;

        setSettings(prev => ({
            ...prev,
            [name]: type === 'checkbox' ? checked : value
        }));
    };

    const handleSave = async (e) => {
        e.preventDefault();
        setSaving(true);
        setMessage('');
        setError('');

        try {
            const response = await api.put('/admin/settings', settings);
            setSettings(response.data);
            setMessage('Platform settings saved successfully!');
        } catch (err) {
            setError(
                err.response?.data?.message ||
                'Unable to save platform settings.'
            );
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return <div className="admin-settings">Loading settings...</div>;
    }

    return (
        <div className="admin-settings">
            <div className="settings-header">
                <h1>Platform Settings</h1>
                <p>Manage your Book Club platform configuration.</p>
            </div>

            <form className="settings-form" onSubmit={handleSave}>
                <div className="settings-section">
                    <h2>General Information</h2>

                    <div className="settings-field">
                        <label>Platform Name</label>
                        <input
                            type="text"
                            name="platformName"
                            value={settings.platformName}
                            onChange={handleChange}
                            required
                        />
                    </div>

                    <div className="settings-field">
                        <label>Description</label>
                        <textarea
                            name="description"
                            value={settings.description || ''}
                            onChange={handleChange}
                            rows="4"
                        />
                    </div>
                </div>

                <div className="settings-section">
                    <h2>Registration Settings</h2>

                    <label className="settings-toggle">
                        <input
                            type="checkbox"
                            name="allowRegistrations"
                            checked={settings.allowRegistrations}
                            onChange={handleChange}
                        />

                        <span>Allow new user registrations</span>
                    </label>

                    <p className="settings-hint">
                        When disabled, new users cannot create accounts.
                    </p>
                </div>

                {message && (
                    <div className="settings-success">{message}</div>
                )}

                {error && (
                    <div className="settings-error">{error}</div>
                )}

                <button
                    type="submit"
                    className="settings-save-btn"
                    disabled={saving}
                >
                    {saving ? 'Saving...' : 'Save Settings'}
                </button>
            </form>
        </div>
    );
}

export default AdminSettings;
