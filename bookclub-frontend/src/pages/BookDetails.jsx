import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  ArrowLeft,
  Heart,
  Star,
  BookOpen,
  CheckCircle,
  MessageCircle,
  Send
} from 'lucide-react';

import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import './BookDetails.css';
export default function BookDetails() {
  const { id } = useParams();
  const { user } = useAuth();

  const [book, setBook] = useState(null);
  const [loading, setLoading] = useState(true);
  const [favorite, setFavorite] = useState(false);

  const [readingStatus, setReadingStatus] = useState('NOT_STARTED');
  const [progressLoading, setProgressLoading] = useState(false);
  const [progressMessage, setProgressMessage] = useState('');

  // Reviews
  const [reviews, setReviews] = useState([]);
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');
  const [reviewLoading, setReviewLoading] = useState(false);
  const [reviewMessage, setReviewMessage] = useState('');

  // Load book details
  useEffect(() => {
    async function loadBook() {
      setLoading(true);
      try {
        const response = await api.get(`/books/${id}`);
        setBook(response.data);
      } catch (error) {
        console.error('Could not load book:', error);
        setBook(null);
      } finally {
        setLoading(false);
      }
    }

    loadBook();
  }, [id]);

  // Load favorite status
  useEffect(() => {
    if (!user) {
      setFavorite(false);
      return;
    }

    api.get('/favorites')
      .then(response => {
        setFavorite(
          response.data.some(item => String(item.id) === String(id))
        );
      })
      .catch(console.error);
  }, [id, user]);

  // Load reading progress
  useEffect(() => {
    if (!user) {
      setReadingStatus('NOT_STARTED');
      return;
    }

    api.get(`/reading-progress/${id}`)
      .then(response => {
        setReadingStatus(response.data.status);
      })
      .catch(error => {
        if (error.response?.status === 404) {
          setReadingStatus('NOT_STARTED');
        } else {
          console.error('Could not load reading progress:', error);
        }
      });
  }, [id, user]);

  // Load reviews
  async function loadReviews() {
    try {
      const response = await api.get(`/books/${id}/reviews`);
      setReviews(response.data);
    } catch (error) {
      console.error('Could not load reviews:', error);
    }
  }

  useEffect(() => {
    loadReviews();
  }, [id]);

  // Add or remove favorite
  async function toggleFavorite() {
    if (!user) {
      alert('Please log in to save this book.');
      return;
    }

    try {
      if (favorite) {
        await api.delete(`/favorites/${id}`);
      } else {
        await api.post(`/favorites/${id}`);
      }

      setFavorite(!favorite);
    } catch (error) {
      console.error(error);
      alert('Could not update your favorites.');
    }
  }

  // Update reading progress
  async function updateReadingStatus(event) {
    const newStatus = event.target.value;

    if (!user) {
      alert('Please log in to track your reading progress.');
      return;
    }

    setProgressLoading(true);
    setProgressMessage('');

    try {
      const response = await api.put(`/reading-progress/${id}`, {
        status: newStatus
      });

      setReadingStatus(response.data.status);
      setProgressMessage('Your reading progress has been saved!');
    } catch (error) {
      console.error('Could not update reading progress:', error);
      setProgressMessage('Could not save your reading progress.');
    } finally {
      setProgressLoading(false);
    }
  }

  // Submit review
  async function submitReview(event) {
    event.preventDefault();
    setReviewMessage('');

    if (!user) {
      setReviewMessage('Please log in to write a review.');
      return;
    }

    if (rating < 1 || rating > 5) {
      setReviewMessage('Please select a rating from 1 to 5 stars.');
      return;
    }

    if (!comment.trim()) {
      setReviewMessage('Please write a comment before submitting.');
      return;
    }

    setReviewLoading(true);

    try {
      await api.post(`/books/${id}/reviews`, {
        rating,
        comment: comment.trim()
      });

      setRating(0);
      setComment('');
      setReviewMessage('Your review has been published!');
      await loadReviews();
    } catch (error) {
      console.error('Could not submit review:', error);
      setReviewMessage(
        error.response?.data?.message || 'Could not publish your review.'
      );
    } finally {
      setReviewLoading(false);
    }
  }

  if (loading) {
    return <div className="book-details-page">Loading book...</div>;
  }

  if (!book) {
    return (
      <div className="book-details-page">
        <h2>Book not found</h2>
        <Link to="/">Back to library</Link>
      </div>
    );
  }

  return (
    <main className="book-details-page">
      <Link to="/" className="back-link">
        <ArrowLeft size={18} /> Back to library
      </Link>

      {/* Book information */}
      <section className="details-container">
        <div className="details-cover">
          <img
            src={book.coverUrl}
            alt={book.title}
            onError={e => {
              e.currentTarget.src =
                'https://placehold.co/300x440/e8dfd0/59463e?text=Book+Cover';
            }}
          />
        </div>

        <div className="details-info">
          <span className="genre-label">
            {book.genre || 'Fiction'}
          </span>

          <h1>{book.title}</h1>
          <p className="author">
  by{' '}
  {book.authorId ? (
    <Link to={`/authors/${book.authorId}`} className="author-profile-link">
      {book.author}
    </Link>
  ) : (
    book.author
  )}
</p>

          <div className="details-rating">
            <Star size={18} fill="currentColor" />
            <span>Reader favorite</span>
          </div>

          <p className="details-description">
            {book.description || 'Discover this wonderful story.'}
          </p>

          <p className="read-time">
            <BookOpen size={18} />
            {book.readingTime || 'A lovely read'}
          </p>

          {/* Favorites */}
          <button className="primary-btn" onClick={toggleFavorite}>
            <Heart size={18} fill={favorite ? 'currentColor' : 'none'} />
            {favorite ? 'Remove from favorites' : 'Add to my favorites'}
          </button>

          {/* Reading Progress */}
          <div className="reading-progress-section">
            <h3>
              <BookOpen size={20} />
              My reading progress
            </h3>

            <p>Where are you with this book?</p>

            <select
              value={readingStatus}
              onChange={updateReadingStatus}
              disabled={progressLoading}
            >
              <option value="NOT_STARTED">Not started</option>
              <option value="READING">Currently reading</option>
              <option value="COMPLETED">Completed</option>
            </select>

            {progressLoading && <p>Saving your progress...</p>}

            {progressMessage && (
              <p className="progress-message">
                <CheckCircle size={16} />
                {progressMessage}
              </p>
            )}
          </div>
        </div>
      </section>

      {/* Reviews Section */}
      <section className="book-reviews-section">
        <div className="reviews-heading">
          <span className="genre-label">READER COMMUNITY</span>
          <h2>
            <MessageCircle size={25} />
            Reviews & Ratings
          </h2>
          <p>Share your thoughts and discover what other readers think.</p>
        </div>

        {/* Write a review */}
        <div className="write-review-card">
          <h3>Write your review</h3>
          <p>How would you rate this book?</p>

          <form onSubmit={submitReview}>
            <div className="rating-stars">
              {[1, 2, 3, 4, 5].map(star => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setRating(star)}
                  aria-label={`Rate ${star} out of 5 stars`}
                  className={star <= rating ? 'star-selected' : ''}
                >
                  <Star
                    size={30}
                    fill={star <= rating ? 'currentColor' : 'none'}
                  />
                </button>
              ))}
            </div>

            <textarea
              value={comment}
              onChange={e => setComment(e.target.value)}
              placeholder="Tell other readers what you thought about this book..."
              rows={4}
              maxLength={2000}
            />

            <button
              type="submit"
              className="primary-btn"
              disabled={reviewLoading}
            >
              <Send size={17} />
              {reviewLoading ? 'Publishing...' : 'Publish review'}
            </button>

            {reviewMessage && (
              <p className="review-message">{reviewMessage}</p>
            )}
          </form>
        </div>

        {/* Display reviews */}
        <div className="reviews-list">
          <h3>
            Reader opinions ({reviews.length})
          </h3>

          {reviews.length === 0 ? (
            <div className="no-reviews">
              <BookOpen size={35} />
              <p>No reviews yet. Be the first to share your thoughts!</p>
            </div>
          ) : (
            reviews.map(review => (
              <article className="review-card" key={review.id}>
                <div className="review-card-header">
                  <div className="review-avatar">
                    {review.name?.charAt(0).toUpperCase() || '?'}
                  </div>

                  <div>
                    <h4>{review.name}</h4>
                    <span>
                      {new Date(review.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                </div>

                <div className="review-rating">
                  {[1, 2, 3, 4, 5].map(star => (
                    <Star
                      key={star}
                      size={16}
                      fill={star <= review.rating ? 'currentColor' : 'none'}
                    />
                  ))}
                </div>

                <p className="review-comment">{review.comment}</p>
              </article>
            ))
          )}
        </div>
      </section>
    </main>
  );
}