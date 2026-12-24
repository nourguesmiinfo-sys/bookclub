
import React, { useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';
import {
  BarChart3,
  Users,
  BookOpen,
  UsersRound,
  MessageSquare,
  RefreshCw,
  AlertCircle,
  BookMarked
} from 'lucide-react';

import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import './AdminStatistics.css';

export default function AdminStatistics() {
  const { user } = useAuth();

  const [stats, setStats] = useState({
    users: [],
    books: [],
    clubs: [],
    communities: [],
    posts: []
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  async function loadStatistics() {
    setLoading(true);
    setError('');

    try {
      const [
        usersResponse,
        booksResponse,
        clubsResponse,
        communitiesResponse,
        postsResponse
      ] = await Promise.all([
        api.get('/users'),
        api.get('/books'),
        api.get('/book-clubs'),
        api.get('/communities'),
        api.get('/posts')
      ]);

      console.log('Total users from API:', usersResponse.data.length);

console.table(
  Object.entries(
    usersResponse.data.reduce((counts, user) => {
      const role = user.role || 'UNKNOWN';
      counts[role] = (counts[role] || 0) + 1;
      return counts;
    }, {})
  ).map(([role, count]) => ({ role, count }))
);
      setStats({
        users: usersResponse.data,
        books: booksResponse.data,
        clubs: clubsResponse.data,
        communities: communitiesResponse.data,
        posts: postsResponse.data
      });
    } catch (err) {
      console.error('Could not load statistics:', err);
      setError(
        'Impossible de charger les statistiques. Vérifiez votre connexion.'
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (user?.role === 'ADMIN') {
      loadStatistics();
    }
  }, [user]);

  if (!user || user.role !== 'ADMIN') {
    return <Navigate to="/" replace />;
  }

  const totalUsers = stats.users.length;
  const activeUsers = stats.users.filter(u => u.active).length;
  const blockedUsers = stats.users.filter(u => u.blocked).length;

  const admins = stats.users.filter(u => u.role === 'ADMIN').length;
  const authors = stats.users.filter(u => u.role === 'AUTHOR').length;
  const regularUsers = stats.users.filter(u => u.role === 'READER').length;

  const userRoleData = [
    { label: 'Administrateurs', value: admins, color: '#8b2942' },
    { label: 'Auteurs', value: authors, color: '#c58b55' },
    { label: 'Lecteurs', value: regularUsers, color: '#647c70' }
  ];

  const roleTotal = userRoleData.reduce(
    (sum, item) => sum + item.value,
    0
  );

  let currentAngle = 0;

  const roleGradient = roleTotal === 0
    ? '#e8e1dc'
    : `conic-gradient(${userRoleData.map(item => {
        const start = currentAngle;
        const percentage = (item.value / roleTotal) * 100;
        currentAngle += percentage;
        return `${item.color} ${start}% ${currentAngle}%`;
      }).join(', ')})`;

  const totalMemberships =
    stats.clubs.reduce((sum, club) => sum + (Number(club.memberCount) || 0), 0) +
    stats.communities.reduce(
      (sum, community) => sum + (Number(community.memberCount) || 0),
      0
    );

  const cards = [
    {
      label: 'Utilisateurs',
      value: totalUsers,
      icon: Users,
      description: `${activeUsers} comptes actifs`
    },
    {
      label: 'Livres publiés',
      value: stats.books.length,
      icon: BookOpen,
      description: 'Livres disponibles'
    },
    {
      label: 'Book Clubs',
      value: stats.clubs.length,
      icon: BookMarked,
      description: 'Clubs créés'
    },
    {
      label: 'Communautés',
      value: stats.communities.length,
      icon: UsersRound,
      description: 'Communautés créées'
    },
    {
      label: 'Publications',
      value: stats.posts.length,
      icon: MessageSquare,
      description: 'Discussions publiées'
    },
    {
      label: 'Participations',
      value: totalMemberships,
      icon: BarChart3,
      description: 'Membres inscrits aux groupes'
    }
  ];

  const contentData = [
    { label: 'Livres', value: stats.books.length, color: '#8b2942' },
    { label: 'Book Clubs', value: stats.clubs.length, color: '#c58b55' },
    { label: 'Communautés', value: stats.communities.length, color: '#647c70' },
    { label: 'Publications', value: stats.posts.length, color: '#8b789e' }
  ];

  const maxContent = Math.max(
    ...contentData.map(item => item.value),
    1
  );

  const topCommunities = [...stats.communities]
    .sort((a, b) => (Number(b.memberCount) || 0) - (Number(a.memberCount) || 0))
    .slice(0, 5);

  const maxCommunityMembers = Math.max(
    ...topCommunities.map(item => Number(item.memberCount) || 0),
    1
  );

  const accountData = [
    { label: 'Actifs', value: activeUsers, color: '#647c70' },
    { label: 'Bloqués', value: blockedUsers, color: '#b45b5b' }
  ];

  const maxAccounts = Math.max(
    ...accountData.map(item => item.value),
    1
  );

  return (
    <main className="admin-statistics-page">
      <section className="admin-statistics-hero">
        <div className="statistics-hero-icon">
          <BarChart3 size={35} />
        </div>

        <span className="statistics-eyebrow">
          BOOK CLUB · ADMINISTRATION
        </span>

        <h1>Statistiques de la plateforme</h1>

        <p>
          Consultez les indicateurs clés et l'activité
          de votre communauté Book Club.
        </p>
      </section>

      <section className="admin-statistics-content">
        <div className="statistics-heading">
          <div>
            <span className="statistics-section-label">
              VUE D'ENSEMBLE
            </span>
            <h2>Indicateurs de la plateforme</h2>
          </div>

          <button
            className="statistics-refresh-btn"
            onClick={loadStatistics}
            disabled={loading}
          >
            <RefreshCw size={16} />
            Actualiser
          </button>
        </div>

        {error && (
          <div className="statistics-error">
            <AlertCircle size={20} />
            {error}
          </div>
        )}

        {loading ? (
          <div className="statistics-loading">
            Chargement des statistiques...
          </div>
        ) : !error ? (
          <>
            <div className="statistics-grid">
              {cards.map(card => {
                const Icon = card.icon;

                return (
                  <article className="statistics-card" key={card.label}>
                    <div className="statistics-card-icon">
                      <Icon size={23} />
                    </div>

                    <span>{card.label}</span>
                    <strong>{card.value}</strong>
                    <small>{card.description}</small>
                  </article>
                );
              })}
            </div>

            <div className="statistics-charts-grid">
              <article className="statistics-chart-card">
                <h2>Répartition des utilisateurs</h2>
                <p className="statistics-chart-subtitle">
                  Utilisateurs selon leur rôle
                </p>

                <div className="statistics-pie-layout">
                  <div
                    className="statistics-pie-chart"
                    style={{ background: roleGradient }}
                  >
                    <div className="statistics-pie-center">
                      <strong>{totalUsers}</strong>
                      <span>Utilisateurs</span>
                    </div>
                  </div>

                  <div className="statistics-legend">
                    {userRoleData.map(item => (
                      <div className="statistics-legend-item" key={item.label}>
                        <span
                          className="statistics-legend-dot"
                          style={{ background: item.color }}
                        />
                        <span>{item.label}</span>
                        <strong>{item.value}</strong>
                      </div>
                    ))}
                  </div>
                </div>
              </article>

              <article className="statistics-chart-card">
                <h2>État des comptes</h2>
                <p className="statistics-chart-subtitle">
                  Comptes actifs et bloqués
                </p>

                <div className="statistics-bars">
                  {accountData.map(item => (
                    <div className="statistics-bar-item" key={item.label}>
                      <div className="statistics-bar-heading">
                        <span>{item.label}</span>
                        <strong>{item.value}</strong>
                      </div>

                      <div className="statistics-bar-track">
                        <div
                          className="statistics-bar-fill"
                          style={{
                            width: `${(item.value / maxAccounts) * 100}%`,
                            background: item.color
                          }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </article>

              <article className="statistics-chart-card">
                <h2>Activité de la plateforme</h2>
                <p className="statistics-chart-subtitle">
                  Contenus disponibles sur Book Club
                </p>

                <div className="statistics-bars">
                  {contentData.map(item => (
                    <div className="statistics-bar-item" key={item.label}>
                      <div className="statistics-bar-heading">
                        <span>{item.label}</span>
                        <strong>{item.value}</strong>
                      </div>

                      <div className="statistics-bar-track">
                        <div
                          className="statistics-bar-fill"
                          style={{
                            width: `${(item.value / maxContent) * 100}%`,
                            background: item.color
                          }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </article>

              <article className="statistics-chart-card">
                <h2>Communautés populaires</h2>
                <p className="statistics-chart-subtitle">
                  Top 5 selon le nombre de membres
                </p>

                {topCommunities.length === 0 ? (
                  <p>Aucune communauté disponible.</p>
                ) : (
                  <div className="statistics-bars">
                    {topCommunities.map(community => {
                      const members = Number(community.memberCount) || 0;

                      return (
                        <div
                          className="statistics-bar-item"
                          key={community.id}
                        >
                          <div className="statistics-bar-heading">
                            <span>{community.name}</span>
                            <strong>{members}</strong>
                          </div>

                          <div className="statistics-bar-track">
                            <div
                              className="statistics-bar-fill"
                              style={{
                                width: `${(members / maxCommunityMembers) * 100}%`,
                                background: '#8b2942'
                              }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </article>
            </div>

            <div className="statistics-details">
              <h2>Détails des utilisateurs</h2>

              <div className="statistics-detail-row">
                <span>Administrateurs</span>
                <strong>{admins}</strong>
              </div>

              <div className="statistics-detail-row">
                <span>Auteurs</span>
                <strong>{authors}</strong>
              </div>

              <div className="statistics-detail-row">
                <span>Lecteurs</span>
                <strong>{regularUsers}</strong>
              </div>

              <div className="statistics-detail-row">
                <span>Comptes actifs</span>
                <strong>{activeUsers}</strong>
              </div>

              <div className="statistics-detail-row">
                <span>Comptes bloqués</span>
                <strong>{blockedUsers}</strong>
              </div>
            </div>

            <div className="statistics-details">
              <h2>Book Clubs les plus populaires</h2>

              {stats.clubs.length === 0 ? (
                <p>Aucun Book Club disponible.</p>
              ) : (
                [...stats.clubs]
                  .sort((a, b) => (Number(b.memberCount) || 0) - (Number(a.memberCount) || 0))
                  .slice(0, 5)
                  .map(club => (
                    <div className="statistics-detail-row" key={club.id}>
                      <span>{club.name}</span>
                      <strong>{club.memberCount} membres</strong>
                    </div>
                  ))
              )}
            </div>
          </>
        ) : null}
      </section>
    </main>
  );
}
