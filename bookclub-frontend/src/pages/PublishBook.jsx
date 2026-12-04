
import React, { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { BookOpen, Upload } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import './PublishBook.css';

export default function PublishBook() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    title: '',
    description: '',
    genre: '',
    coverUrl: '',
    readingTime: ''
  });

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState(false);

  if (!user || user.role !== 'AUTHOR') {
    return <Navigate to="/" replace />;
  }

  function handleChange(e) {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    });
  }

  async function handleSubmit(e) {
    e.preventDefault();

    setLoading(true);
    setMessage('');
    setError(false);

    try {
      const response = await api.post('/books', form);

      setMessage('Your book has been published successfully!');

      setTimeout(() => {
        navigate(`/books/${response.data.id}`);
      }, 1200);

    } catch (err) {
      setError(true);
      setMessage(
        err.response?.data?.message ||
        'Something went wrong. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="publish-page">

      <div className="publish-heading">
        <div className="eyebrow">SHARE YOUR IMAGINATION</div>

        <h1>Publish your story.</h1>

        <p>
          Every great story deserves to be discovered.
          Share yours with the Book Club community.
        </p>
      </div>

      <div className="publish-container">

        <form className="publish-form" onSubmit={handleSubmit}>

          <label>
            Book title *
            <input
              type="text"
              name="title"
              value={form.title}
              onChange={handleChange}
              placeholder="Enter your book title"
              required
            />
          </label>

          <label>
            Description
            <textarea
              name="description"
              value={form.description}
              onChange={handleChange}
              placeholder="Tell readers what your story is about..."
            />
          </label>

          <label>
            Genre
            <select
              name="genre"
              value={form.genre}
              onChange={handleChange}
            >
              <option value="">Select a genre</option>
              <option value="Fantasy">Fantasy</option>
              <option value="Romance">Romance</option>
              <option value="Mystery">Mystery</option>
              <option value="Thriller">Thriller</option>
              <option value="Science Fiction">Science Fiction</option>
              <option value="Adventure">Adventure</option>
              <option value="Drama">Drama</option>
              <option value="Other">Other</option>
            </select>
          </label>

          <label>
            Book cover URL
            <input
              type="url"
              name="coverUrl"
              value={form.coverUrl}
              onChange={handleChange}
              placeholder="https://example.com/book-cover.jpg"
            />
          </label>

          <label>
            Reading time
            <input
              type="text"
              name="readingTime"
              value={form.readingTime}
              onChange={handleChange}
              placeholder="Example: 5 hours"
            />
          </label>

          {message && (
            <div className="publish-message">
              {message}
            </div>
          )}

          <button
            type="submit"
            className="primary-btn full"
            disabled={loading}
          >
            <Upload size={17} />
            {loading ? 'Publishing...' : 'Publish my book'}
          </button>

        </form>

        <aside className="publish-preview">

          <div className="eyebrow">YOUR BOOK PREVIEW</div>

          <h2>{form.title || 'Your story title'}</h2>

          {form.coverUrl ? (
            <img
              src={form.coverUrl}
              alt="Book cover preview"
              onError={e => {
                e.currentTarget.style.visibility = 'hidden';
              }}
            />
          ) : (
            <div className="preview-placeholder">
              <BookOpen size={55} />
              <span>Your cover will appear here</span>
            </div>
          )}

          <p>
            {form.description ||
              'Your book description will appear here.'}
          </p>

          {form.genre && <span>{form.genre}</span>}

        </aside>

      </div>

    </main>
  );
}
