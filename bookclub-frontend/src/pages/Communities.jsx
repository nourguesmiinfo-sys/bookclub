
import React, { useEffect, useState } from 'react';
import api from '../services/api';
import './Communities.css';
import { Link } from 'react-router-dom';

export default function Communities() {
  const [communities, setCommunities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionLoading, setActionLoading] = useState(null);

  const loadCommunities = async () => {
    try {
      setLoading(true);
      setError('');

      const response = await api.get('/communities');
      setCommunities(response.data);
    } catch (err) {
      setError('Unable to load communities. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCommunities();
  }, []);

  const handleMembership = async (community) => {
    try {
      setActionLoading(community.id);
      setError('');

      if (community.joined) {
        await api.delete(`/communities/${community.id}/leave`);
      } else {
        await api.post(`/communities/${community.id}/join`);
      }

      await loadCommunities();
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Something went wrong. Please try again.'
      );
    } finally {
      setActionLoading(null);
    }
  };

  return (
    <main className="communities-page">
      <section className="communities-hero">
        <span className="communities-eyebrow">
          FIND YOUR READING PEOPLE
        </span>

        <h1>Discover Your Community</h1>

        <p>
          Connect with readers who share your passion.
          Find your favorite books, exchange ideas and grow together.
        </p>
      </section>

      <section className="communities-content">
        <div className="communities-heading">
          <div>
            <span>BOOK CLUB MEMBERS</span>
            <h2>Explore Communities</h2>
          </div>

          <span className="communities-count">
            {communities.length} Communities
          </span>
        </div>

        {error && (
          <div className="communities-error">
            {error}
          </div>
        )}

        {loading ? (
          <p className="communities-message">
            Loading communities...
          </p>
        ) : communities.length === 0 ? (
          <p className="communities-message">
            No communities available yet.
          </p>
        ) : (
          <div className="communities-grid">
            {communities.map((community) => (
              <article
                className="community-card"
                key={community.id}
              >
                <div className="community-image-wrapper">
                  <img
                    src={community.imageUrl}
                    alt={community.name}
                    className="community-image"
                  />

                  <span className="community-category">
                    {community.category}
                  </span>
                </div>

                <div className="community-card-body">
                  <h3>{community.name}</h3>

                  <p>{community.description}</p>

                  <div className="community-card-footer">
  <span className="community-members">
    {community.memberCount} members
  </span>

  <div className="community-card-actions">
    <button
      className={
        community.joined
          ? 'community-leave-btn'
          : 'community-join-btn'
      }
      onClick={() => handleMembership(community)}
      disabled={actionLoading === community.id}
    >
      {actionLoading === community.id
        ? 'Please wait...'
        : community.joined
          ? 'Leave'
          : 'Join Community'}
    </button>

    {community.joined && (
      <Link
        to={`/communities/${community.id}`}
        className="community-open-btn"
      >
        Open Community
      </Link>
    )}
  </div>
</div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
