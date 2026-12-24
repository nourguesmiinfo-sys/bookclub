
import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { CalendarDays, Clock, MapPin, ArrowLeft } from 'lucide-react';
import api from '../services/api';

export default function BookClubCalendar() {
  const { id } = useParams();

  const [club, setClub] = useState(null);
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [clubsResponse, eventsResponse] = await Promise.all([
          api.get('/book-clubs'),
          api.get(`/book-clubs/${id}/events`)
        ]);

        const selectedClub = clubsResponse.data.find(
          (item) => item.id === Number(id)
        );

        if (!selectedClub) {
          setError('Book club not found.');
        } else {
          setClub(selectedClub);
          setEvents(eventsResponse.data);
        }
      } catch (err) {
        setError(
          err.response?.data?.message || 'Unable to load club calendar.'
        );
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [id]);

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString('en-US', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    });
  };

  const formatTime = (date) => {
    return new Date(date).toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (loading) {
    return <main className="page-container">Loading calendar...</main>;
  }

  if (error) {
    return <main className="page-container">{error}</main>;
  }

  return (
    <main className="page-container club-calendar-page">

      <Link to="/book-clubs" className="calendar-back-link">
        <ArrowLeft size={17} /> Back to Book Clubs
      </Link>

      <section className="club-calendar-hero">
        <span>BOOK CLUB EVENTS</span>
        <h1>{club?.name}</h1>
        <p>
          Discover upcoming reading sessions and activities
          organized by your book club.
        </p>
      </section>

      <div className="calendar-heading">
        <CalendarDays size={24} />
        <h2>Upcoming Events</h2>
      </div>

      {events.length === 0 ? (
        <div className="calendar-empty">
          <CalendarDays size={40} />
          <h3>No events yet</h3>
          <p>Check back later for upcoming club activities.</p>
        </div>
      ) : (
        <section className="club-events-list">
          {events.map((event) => (
            <article className="club-event-card" key={event.id}>

              <div className="event-date-box">
                <span>
                  {new Date(event.eventDate).toLocaleDateString(
                    'en-US',
                    { month: 'short' }
                  )}
                </span>

                <strong>
                  {new Date(event.eventDate).getDate()}
                </strong>
              </div>

              <div className="event-details">
                <h3>{event.title}</h3>
                <p>{event.description}</p>

                <div className="event-meta">
                  <span>
                    <CalendarDays size={16} />
                    {formatDate(event.eventDate)}
                  </span>

                  <span>
                    <Clock size={16} />
                    {formatTime(event.eventDate)}
                  </span>

                  <span>
                    <MapPin size={16} />
                    {event.location || 'Location not specified'}
                  </span>
                </div>
              </div>

            </article>
          ))}
        </section>
      )}

    </main>
  );
}
