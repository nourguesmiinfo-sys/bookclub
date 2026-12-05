
import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import './AuthorProfile.css';

function AuthorProfile() {
  const { id } = useParams();
  const { user } = useAuth();

  const [author, setAuthor] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [isEditing, setIsEditing] = useState(false);
  const [biography, setBiography] = useState('');
  const [photoUrl, setPhotoUrl] = useState('');
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [saveError, setSaveError] = useState('');

  const isOwner =
    user?.role === 'AUTHOR' &&
    user?.name?.toLowerCase() === author?.name?.toLowerCase();

  useEffect(() => {
    const fetchAuthor = async () => {
      try {
        const response = await api.get(`/authors/${id}`);
        setAuthor(response.data);
      } catch (err) {
        setError('Unable to load this author profile.');
      } finally {
        setLoading(false);
      }
    };

    fetchAuthor();
  }, [id]);

  function openEditForm() {
    setBiography(author.biography || '');
    setPhotoUrl(author.photoUrl || '');
    setMessage('');
    setSaveError('');
    setIsEditing(true);
  }

  async function handleSave(e) {
    e.preventDefault();

    setSaving(true);
    setMessage('');
    setSaveError('');

    try {
      const response = await api.put(`/authors/${id}`, {
        biography,
        photoUrl
      });

      setAuthor(response.data);
      setIsEditing(false);
      setMessage('Your profile has been updated successfully!');
    } catch (err) {
      setSaveError(
        err.response?.data?.message || 'Unable to update your profile.'
      );
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return <div className="author-loading">Loading author profile...</div>;
  }

  if (error || !author) {
    return (
      <div className="author-error">
        {error || 'Author not found.'}
      </div>
    );
  }

  return (
    <div className="author-profile-page">

      <Link to="/" className="author-back-link">
        ← Back to books
      </Link>

      <section className="author-hero">

        <div className="author-photo-container">
          {author.photoUrl ? (
            <img
              src={author.photoUrl}
              alt={author.name}
              className="author-photo"
            />
          ) : (
            <div className="author-photo-placeholder">
              {author.name.charAt(0)}
            </div>
          )}
        </div>

        <div className="author-information">

          <span className="author-label">MEET THE AUTHOR</span>

          <h1>{author.name}</h1>

          <p className="author-biography">
            {author.biography || 'Biography coming soon.'}
          </p>

          <span className="author-book-count">
            {author.books.length}{' '}
            {author.books.length === 1 ? 'Book' : 'Books'}
          </span>

          {isOwner && (
            <button
              className="author-edit-button"
              onClick={openEditForm}
            >
              ✎ Edit My Profile
            </button>
          )}

          {message && (
            <p className="author-success-message">{message}</p>
          )}

        </div>
      </section>

      {isEditing && (
        <section className="author-edit-section">

          <h2>Edit Your Profile</h2>

          <form onSubmit={handleSave}>

            <label htmlFor="authorBiography">
              Biography
            </label>

            <textarea
              id="authorBiography"
              value={biography}
              onChange={(e) => setBiography(e.target.value)}
              placeholder="Tell readers about yourself..."
              rows="5"
              maxLength="3000"
            />

            <label htmlFor="authorPhoto">
              Profile Photo URL
            </label>

            <input
              id="authorPhoto"
              type="url"
              value={photoUrl}
              onChange={(e) => setPhotoUrl(e.target.value)}
              placeholder="https://example.com/photo.jpg"
            />

            {saveError && (
              <p className="author-save-error">{saveError}</p>
            )}

            <div className="author-edit-actions">

              <button
                type="submit"
                className="author-save-button"
                disabled={saving}
              >
                {saving ? 'Saving...' : 'Save Changes'}
              </button>

              <button
                type="button"
                className="author-cancel-button"
                onClick={() => setIsEditing(false)}
                disabled={saving}
              >
                Cancel
              </button>

            </div>

          </form>
        </section>
      )}

      <section className="author-books-section">

        <h2>Books by {author.name}</h2>

        <div className="author-books-grid">

          {author.books.map(book => (
            <Link
              to={`/books/${book.id}`}
              className="author-book-card"
              key={book.id}
            >
              <img
                src={book.coverUrl}
                alt={book.title}
                className="author-book-cover"
              />

              <div className="author-book-info">
                <h3>{book.title}</h3>
                <p>{book.genre}</p>
                <span>{book.readingTime}</span>
              </div>
            </Link>
          ))}

        </div>

        {author.books.length === 0 && (
          <p>No books available for this author yet.</p>
        )}

      </section>

    </div>
  );
}

export default AuthorProfile;
