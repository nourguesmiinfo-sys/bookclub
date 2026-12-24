
import React, { useEffect, useState } from 'react';
import api from '../services/api';
import { Users, BookOpen, CheckCircle } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function BookClubs() {
  const [clubs, setClubs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchClubs = async () => {
    try {
      const response = await api.get('/book-clubs');
      setClubs(response.data);
      setError('');
    } catch (err) {
      setError('Unable to load book clubs.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchClubs();
  }, []);

  const handleJoin = async (club) => {
    try {
      if (club.joined) {
        await api.delete(`/book-clubs/${club.id}/leave`);
      } else {
        await api.post(`/book-clubs/${club.id}/join`);
      }

      await fetchClubs();
    } catch (err) {
      alert(err.response?.data?.message || 'Something went wrong.');
    }
  };

  if (loading) {
    return <div className="page-container">Loading book clubs...</div>;
  }

  return (
    <main className="page-container book-clubs-page">
      <section className="book-clubs-hero">
        <span>FIND YOUR READING COMMUNITY</span>
        <h1>Discover Book Clubs</h1>
        <p>
          Meet readers who share your interests, exchange recommendations,
          and enjoy stories together.
        </p>
      </section>

      {error && <p className="error-message">{error}</p>}

      <section className="book-clubs-grid">
        {clubs.map((club) => (
          <article className="book-club-card" key={club.id}>
            <div className="book-club-icon">
              <BookOpen size={28} />
            </div>

            <span className="book-club-category">
              {club.category}
            </span>

            <h2>{club.name}</h2>

            <p>{club.description}</p>

            <div className="book-club-members">
              <Users size={17} />
              <span>{club.memberCount} members</span>
            </div>

            <button
              className={club.joined ? 'secondary-btn' : 'primary-btn'}
              onClick={() => handleJoin(club)}
            >
              {club.joined ? (
                <>
                  <CheckCircle size={17} /> Leave Club
                </>
              ) : (
                'Join Club'
              )}
            </button>

            <Link
  to={`/book-clubs/${club.id}/calendar`}
  className="book-club-calendar-link"
>
  View Calendar
</Link>
          </article>
        ))}
      </section>
    </main>
  );
}
