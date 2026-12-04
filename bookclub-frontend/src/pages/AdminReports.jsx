import React, { useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';
import {
  ShieldCheck,
  Flag,
  MessageSquare,
  Calendar,
  User,
  AlertCircle,
  RefreshCw
} from 'lucide-react';

import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import './AdminReports.css';

export default function AdminReports() {
  const { user } = useAuth();

  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  async function loadReports() {
    setLoading(true);
    setError('');

    try {
      const response = await api.get('/reports');
      setReports(response.data);
    } catch (err) {
      console.error('Could not load reports:', err);
      setError('Impossible de charger les signalements.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (user?.role === 'ADMIN') {
      loadReports();
    }
  }, [user]);

  if (!user || user.role !== 'ADMIN') {
    return <Navigate to="/" replace />;
  }

  return (
    <main className="admin-reports-page">

      <section className="admin-reports-hero">
        <div className="admin-hero-icon">
          <ShieldCheck size={35} />
        </div>

        <span className="admin-eyebrow">
          BOOK CLUB · ADMINISTRATION
        </span>

        <h1>Gestion des signalements</h1>

        <p>
          Consultez les signalements envoyés par les membres
          et examinez les contenus concernés.
        </p>
      </section>

      <section className="admin-reports-content">

        <div className="admin-reports-heading">
          <div>
            <span className="admin-section-label">
              MODÉRATION
            </span>
            <h2>Signalements reçus</h2>
          </div>

          <button
            className="admin-refresh-btn"
            onClick={loadReports}
            disabled={loading}
          >
            <RefreshCw size={16} />
            Actualiser
          </button>
        </div>

        <div className="admin-report-summary">
          <div className="admin-summary-icon">
            <Flag size={22} />
          </div>

          <div>
            <span>Total des signalements</span>
            <strong>{reports.length}</strong>
          </div>
        </div>

        {error && (
          <div className="admin-error">
            <AlertCircle size={20} />
            {error}
          </div>
        )}

        {loading ? (
          <div className="admin-loading">
            Chargement des signalements...
          </div>
        ) : reports.length === 0 && !error ? (
          <div className="admin-empty">
            <div className="admin-empty-icon">
              <MessageSquare size={38} />
            </div>

            <h3>Aucun signalement pour le moment</h3>

            <p>
              Les signalements envoyés par les membres
              apparaîtront ici.
            </p>
          </div>
        ) : (
          <div className="admin-report-list">
            {reports.map(report => (
              <article className="admin-report-card" key={report.id}>

                <div className="admin-report-top">
                  <span className="admin-report-id">
                    Signalement #{report.id}
                  </span>

                  <span className={`admin-status ${report.status?.toLowerCase()}`}>
                    {report.status}
                  </span>
                </div>

                <h3>{report.reason}</h3>

                <p className="admin-report-description">
                  {report.description || 'Aucune description fournie.'}
                </p>

                <div className="admin-report-details">
                  <span>
                    <User size={15} />
                    {report.reporterName}
                  </span>

                  <span>
                    <Calendar size={15} />
                    {new Date(report.createdAt).toLocaleString('fr-FR')}
                  </span>

                  <span>
                    <Flag size={15} />
                    {report.reportedType === 'POST'
                      ? 'Publication'
                      : report.reportedType === 'COMMENT'
                        ? 'Commentaire'
                        : 'Contenu inconnu'}
                  </span>
                </div>

                <div className="admin-reported-content">
                  <strong>Contenu signalé</strong>
                  <p>{report.reportedContent}</p>
                  <small>ID du contenu : {report.reportedContentId}</small>
                </div>

              </article>
            ))}
          </div>
        )}

      </section>
    </main>
  );
}