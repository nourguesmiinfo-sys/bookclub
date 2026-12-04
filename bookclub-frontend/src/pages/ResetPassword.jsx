import React, { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { LockKeyhole, ArrowRight, CheckCircle, X } from 'lucide-react';

import api from '../services/api';

export default function ResetPassword() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token');

  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [notice, setNotice] = useState('');
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  async function handleReset(e) {
    e.preventDefault();
    setNotice('');

    if (!token) {
      setNotice('This password reset link is invalid.');
      return;
    }

    if (newPassword.length < 8) {
      setNotice('Your password must contain at least 8 characters.');
      return;
    }

    if (newPassword !== confirmPassword) {
      setNotice('The passwords do not match.');
      return;
    }

    setLoading(true);

    try {
      const response = await api.post('/auth/reset-password', {
        token,
        newPassword
      });

      setNotice(response.data.message);
      setSuccess(true);
    } catch (err) {
      setNotice(
        err.response?.data?.message ||
        'Unable to reset your password. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="reset-page">
      <div className="reset-card">

        <div className="reset-icon">
          {success ? <CheckCircle size={30} /> : <LockKeyhole size={30} />}
        </div>

        <div className="eyebrow">BOOK CLUB ACCOUNT</div>

        <h1>
          {success ? 'Password updated!' : 'Create a new password.'}
        </h1>

        <p>
          {success
            ? 'Your password has been changed successfully. You can now log in with your new password.'
            : 'Choose a new password to get back to your reading community.'}
        </p>

        {!success && (
          <form onSubmit={handleReset}>
            <label>New password</label>
            <input
              type="password"
              required
              minLength="8"
              value={newPassword}
              onChange={e => setNewPassword(e.target.value)}
              placeholder="At least 8 characters"
            />

            <label>Confirm new password</label>
            <input
              type="password"
              required
              minLength="8"
              value={confirmPassword}
              onChange={e => setConfirmPassword(e.target.value)}
              placeholder="Enter your password again"
            />

            {notice && (
              <div className="reset-notice">
                <X size={16} />
                {notice}
              </div>
            )}

            <button
              type="submit"
              className="primary-btn full"
              disabled={loading}
            >
              {loading ? 'Updating...' : 'Reset my password'}
              <ArrowRight size={17} />
            </button>
          </form>
        )}

        {success && (
          <div className="reset-success">
            <Link to="/" className="primary-btn full">
              Back to Book Club <ArrowRight size={17} />
            </Link>
          </div>
        )}

        {!token && !success && (
          <div className="reset-notice">
            This link is missing its security token. Please request a new password reset email.
          </div>
        )}

      </div>
    </main>
  );
}