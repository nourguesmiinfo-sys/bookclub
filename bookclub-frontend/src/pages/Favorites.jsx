import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Heart,
  BookOpen,
  ArrowRight,
  Trash2,
  CheckCircle
} from 'lucide-react';

import api from '../services/api';
import { useAuth } from '../context/AuthContext';

export default function Favorites() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [books, setBooks] = useState([]);
  const [progress, setProgress] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    async function loadFavorites() {
      if (!user) {
        setBooks([]);
        setProgress({});
        setLoading(false);
        return;
      }

      setLoading(true);

      try {
        const [favoritesResponse, progressResponse] = await Promise.all([
          api.get('/favorites'),
          api.get('/reading-progress')
        ]);

        if (!active) return;

        setBooks(favoritesResponse.data);

        const progressMap = {};

        progressResponse.data.forEach(item => {
          progressMap[String(item.bookId)] = item.status;
        });

        setProgress(progressMap);
      } catch (error) {
        console.error('Could not load your library:', error);
      } finally {
        if (active) setLoading(false);
      }
    }

    loadFavorites();

    return () => {
      active = false;
    };
  }, [user]);

  async function removeFavorite(bookId) {
    try {
      await api.delete(`/favorites/${bookId}`);

      setBooks(current =>
        current.filter(book => String(book.id) !== String(bookId))
      );
    } catch (error) {
      console.error('Could not remove favorite:', error);
      alert('Could not remove this book from favorites.');
    }
  }

  function getStatus(status) {
    switch (status) {
      case 'READING':
        return 'Currently reading';
      case 'COMPLETED':
        return 'Completed';
      default:
        return 'Not started';
    }
  }

  if (loading) {
    return <main className="favorites-page">Loading your favorites...</main>;
  }

  if (!user) {
    return (
      <main className="favorites-page">
        <Heart size={45} />
        <h1>Your favorite books</h1>
        <p>Please log in to see your favorite books.</p>
        <Link to="/" className="primary-btn">Back to library</Link>
      </main>
    );
  }

  return (
    <main className="favorites-page">
      <div className="favorites-heading">
        <span className="genre-label">YOUR PERSONAL COLLECTION</span>
        <h1>My Favorites <Heart size={30} fill="#bd7770" /></h1>
        <p>The stories you love, all in one place.</p>
      </div>

      {books.length === 0 ? (
        <div className="favorites-empty">
          <BookOpen size={55} />
          <h2>Your collection is waiting!</h2>
          <p>You haven't added any favorite books yet.</p>
          <Link to="/" className="primary-btn">
            Explore books <ArrowRight size={17} />
          </Link>
        </div>
      ) : (
        <>
          <p className="favorites-count">
            {books.length} {books.length === 1 ? 'favorite book' : 'favorite books'}
          </p>

          <div className="favorites-grid">
            {books.map(book => {
              const status = progress[String(book.id)] || 'NOT_STARTED';

              return (
                <article className="favorite-card" key={book.id}>
                  <Link to={`/books/${book.id}`} className="favorite-cover">
                    <img
                      src={book.coverUrl}
                      alt={book.title}
                      onError={e => {
                        e.currentTarget.src =
                          'https://placehold.co/300x440/e8dfd0/59463e?text=Book+Cover';
                      }}
                    />
                  </Link>

                  <div className="favorite-card-info">
                    <span className="genre-label">
                      {book.genre || 'Fiction'}
                    </span>

                    <h3>{book.title}</h3>
                    <p>by {book.author}</p>

                    <div className="reading-status">
                      <CheckCircle size={16} />
                      <span>{getStatus(status)}</span>
                    </div>

                    <div className="favorite-actions">
                      <button
                        className="details-link"
                        onClick={() => navigate(`/books/${book.id}`)}
                      >
                        Discover book <ArrowRight size={15} />
                      </button>

                      <button
                        className="remove-favorite"
                        onClick={() => removeFavorite(book.id)}
                        aria-label={`Remove ${book.title} from favorites`}
                        title="Remove from favorites"
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </>
      )}
    </main>
  );
}