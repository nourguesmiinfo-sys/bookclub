
import React from 'react';
import { ArrowRight, X, Check } from 'lucide-react';

const avatars = [
  {
    name: 'Anime',
    style: 'Anime 1',
    url: 'https://api.dicebear.com/9.x/adventurer/svg?seed=Akira&backgroundColor=fce4ec'
  },
  {
    name: 'Anime',
    style: 'Anime 2',
    url: 'https://api.dicebear.com/9.x/adventurer/svg?seed=Sakura&backgroundColor=fce4ec'
  },
  {
    name: 'Anime',
    style: 'Anime 3',
    url: 'https://api.dicebear.com/9.x/adventurer/svg?seed=Yuki&backgroundColor=dbeafe'
  },
  {
    name: 'Cartoon',
    style: 'Cartoon 1',
    url: 'https://api.dicebear.com/9.x/lorelei/svg?seed=Oliver&backgroundColor=d1fae5'
  },
  {
    name: 'Cartoon',
    style: 'Cartoon 2',
    url: 'https://api.dicebear.com/9.x/lorelei/svg?seed=Emma&backgroundColor=fef3c7'
  },
  {
    name: 'Cartoon',
    style: 'Cartoon 3',
    url: 'https://api.dicebear.com/9.x/lorelei/svg?seed=Noah&backgroundColor=e9d5ff'
  },
  {
    name: 'Portrait',
    style: 'Portrait 1',
    url: 'https://api.dicebear.com/9.x/personas/svg?seed=Reader1&backgroundColor=fce7f3'
  },
  {
    name: 'Portrait',
    style: 'Portrait 2',
    url: 'https://api.dicebear.com/9.x/personas/svg?seed=Writer2&backgroundColor=dbeafe'
  },
  {
    name: 'Portrait',
    style: 'Portrait 3',
    url: 'https://api.dicebear.com/9.x/personas/svg?seed=Reader3&backgroundColor=dcfce7'
  }
];

export default function LoginModal({
  modal,
  setModal,
  form,
  setForm,
  notice,
  setNotice,
  auth,
  requestPasswordReset
}) {
  if (!modal) return null;

  return (
    <div className="modal-backdrop" onClick={() => setModal('')}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        <button className="modal-close" onClick={() => setModal('')}>
          <X />
        </button>

        <div className="eyebrow">A WORLD OF STORIES AWAITS</div>

        <h2>
          {modal === 'register'
            ? 'Join the club.'
            : modal === 'forgot'
              ? 'Forgot your password?'
              : 'Welcome back.'}
        </h2>

        <p>
          {modal === 'register'
            ? 'Create your little corner in our reading community.'
            : modal === 'forgot'
              ? 'Enter your email and we will send you a reset link.'
              : 'Your bookshelf missed you.'}
        </p>

        <form onSubmit={modal === 'forgot' ? requestPasswordReset : auth}>
          {modal === 'register' && (
            <>
              <label>Your name
                <input
                  required
                  value={form.name}
                  onChange={e => setForm({ ...form, name: e.target.value })}
                  placeholder="Alex Reader"
                />
              </label>

              <label>
                I want to join as
                <select
                  value={form.role}
                  onChange={e => setForm({ ...form, role: e.target.value })}
                  required
                >
                  <option value="READER">Reader — Discover and save books</option>
                  <option value="AUTHOR">Author — Publish my stories</option>
                </select>
              </label>

              <div className="avatar-selector">
                <div className="avatar-selector-heading">
                  <strong>Choose your profile avatar</strong>
                  <span>Pick the one that represents you!</span>
                </div>

                <div className="avatar-grid">
                  {avatars.map(avatar => (
                    <button
                      key={avatar.style}
                      type="button"
                      className={
                        form.avatarUrl === avatar.url
                          ? 'avatar-option selected'
                          : 'avatar-option'
                      }
                      onClick={() =>
                        setForm({ ...form, avatarUrl: avatar.url })
                      }
                      title={avatar.style}
                      aria-label={`Choose ${avatar.style} avatar`}
                      aria-pressed={form.avatarUrl === avatar.url}
                    >
                      <img src={avatar.url} alt={avatar.style} />
                      {form.avatarUrl === avatar.url && (
                        <span className="avatar-check">
                          <Check size={14} />
                        </span>
                      )}
                    </button>
                  ))}
                </div>

                <p className="avatar-hint">
                  {form.avatarUrl
                    ? 'Your avatar is selected!'
                    : 'Please select an avatar to continue.'}
                </p>
              </div>
            </>
          )}

          <label>Email address
            <input
              required
              type="email"
              value={form.email}
              onChange={e => setForm({ ...form, email: e.target.value })}
              placeholder="you@example.com"
            />
          </label>

          {modal !== 'forgot' && (
            <label>Password
              <input
                required
                minLength="8"
                type="password"
                value={form.password}
                onChange={e => setForm({ ...form, password: e.target.value })}
                placeholder="At least 8 characters"
              />
            </label>
          )}

          {modal === 'login' && (
            <button
              type="button"
              className="text-btn"
              onClick={() => {
                setModal('forgot');
                setNotice('');
              }}
            >
              Forgot your password?
            </button>
          )}

          <button
            className="primary-btn full"
            disabled={modal === 'register' && !form.avatarUrl}
          >
            {modal === 'register'
              ? 'Create my account'
              : modal === 'forgot'
                ? 'Send reset link'
                : 'Log in'}
            <ArrowRight size={17} />
          </button>
        </form>

        {modal !== 'forgot' && (
          <div className="switch-auth">
            {modal === 'register' ? 'Already a member?' : 'New around here?'}

            <button
              onClick={() => {
                setModal(modal === 'register' ? 'login' : 'register');
                setNotice('');
              }}
            >
              {modal === 'register' ? 'Log in' : 'Join the club'}
            </button>
          </div>
        )}

        {modal === 'forgot' && (
          <div className="switch-auth">
            Remembered your password?

            <button
              onClick={() => {
                setModal('login');
                setNotice('');
              }}
            >
              Back to login
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
