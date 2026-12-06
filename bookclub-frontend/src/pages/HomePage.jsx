
import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  Search, Heart, Star, ArrowRight, Users,
  LogOut, Sparkles, Quote, X
} from 'lucide-react';

import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import Brand from '../components/Brand';
import LoginModal from './LoginModal';

const fallback = [
  { id: 1, title: 'The Midnight Library', author: 'Matt Haig', genre: 'Fiction', description: 'Between life and death there is a library, and within that library, the shelves go on forever.', coverUrl: 'https://covers.openlibrary.org/b/isbn/9780525559474-L.jpg', readingTime: '6h' },
  { id: 2, title: 'Pride and Prejudice', author: 'Jane Austen', genre: 'Classic', description: 'A witty, warm-hearted classic about first impressions, family and love.', coverUrl: 'https://covers.openlibrary.org/b/isbn/9780141439518-L.jpg', readingTime: '11h' },
  { id: 3, title: 'The Song of Achilles', author: 'Madeline Miller', genre: 'Fantasy', description: 'A lyrical retelling of an ancient story of friendship, loyalty and fate.', coverUrl: 'https://covers.openlibrary.org/b/isbn/9780062060624-L.jpg', readingTime: '9h' },
  { id: 4, title: 'Little Women', author: 'Louisa May Alcott', genre: 'Classic', description: 'Four sisters grow up, dream boldly and discover what home and family mean.', coverUrl: 'https://covers.openlibrary.org/b/isbn/9780147514011-L.jpg', readingTime: '18h' },
  { id: 5, title: 'The Seven Husbands of Evelyn Hugo', author: 'Taylor Jenkins Reid', genre: 'Fiction', description: 'A legendary Hollywood star finally tells the story behind her glamorous life.', coverUrl: 'https://covers.openlibrary.org/b/isbn/9781501161933-L.jpg', readingTime: '10h' },
  { id: 6, title: 'The House in the Cerulean Sea', author: 'TJ Klune', genre: 'Fantasy', description: 'A quiet case worker discovers an extraordinary home and a reason to hope.', coverUrl: 'https://covers.openlibrary.org/b/isbn/9781250217288-L.jpg', readingTime: '12h' }
];

export default function HomePage() {
  const [books, setBooks] = useState(fallback);
  const [search, setSearch] = useState('');
  const [genre, setGenre] = useState('All');
  const [form, setForm] = useState({
  name: '',
  email: '',
  password: '',
  role: 'READER'
  });
  const [notice, setNotice] = useState('');
  const [favorites, setFavorites] = useState([]);

  const { user, setUser, modal, setModal } = useAuth();
  const nav = useNavigate();

  const location = useLocation();

useEffect(() => {
  const sectionId = location.state?.scrollTo;

  if (sectionId) {
    const timer = setTimeout(() => {
      document.getElementById(sectionId)?.scrollIntoView({
        behavior: 'smooth'
      });

      nav('/', { replace: true, state: null });
    }, 100);

    return () => clearTimeout(timer);
  }
}, [location.state, nav]);

  useEffect(() => {
    api.get('/books')
      .then(r => {
        if (r.data?.length) setBooks(r.data);
      })
      .catch(err => console.error('Books API:', err));
  }, []);

  useEffect(() => {
    if (user) {
      api.get('/favorites')
        .then(r => setFavorites(r.data.map(b => b.id)))
        .catch(() => setFavorites([]));
    } else {
      setFavorites([]);
    }
  }, [user]);

  const genres = ['All', ...new Set(books.map(b => b.genre).filter(Boolean))];

  const filtered = useMemo(
    () => books.filter(b =>
      (genre === 'All' || b.genre === genre) &&
      `${b.title} ${b.author}`.toLowerCase().includes(search.toLowerCase())
    ),
    [books, genre, search]
  );
  
  async function auth(e) {
    e.preventDefault();

    try {
      const endpoint = modal === 'register' ? '/auth/register' : '/auth/login';
      const payload = modal === 'register'
        ? form
        : { email: form.email, password: form.password };

      const r = await api.post(endpoint, payload);

      localStorage.setItem('bc_token', r.data.token);

const loggedInUser = {
  id: r.data.id,
  name: r.data.name,
  email: r.data.email,
  role: r.data.role
};

localStorage.setItem('bc_user', JSON.stringify(loggedInUser));

setUser(loggedInUser);

      setModal('');
      setNotice('Welcome to your reading community!');
    } catch (err) {
      setNotice(err.response?.data?.message || 'Could not connect. Is the backend running?');
    }
  }
  async function requestPasswordReset(e) {
  e.preventDefault();
  setNotice('');

  try {
    const response = await api.post('/auth/forgot-password', {
      email: form.email
    });

    setNotice(response.data.message);
    setModal('');
  } catch (err) {
    setNotice(
      err.response?.data?.message ||
      'Could not send the password reset email.'
    );
  }
}

  async function toggleFavorite(book) {
    if (!user) {
      setModal('login');
      return;
    }

    try {
      if (favorites.includes(book.id)) {
        await api.delete(`/favorites/${book.id}`);
        setFavorites(old => old.filter(x => x !== book.id));
      } else {
        await api.post(`/favorites/${book.id}`);
        setFavorites(old => [...old, book.id]);
      }
    } catch {
      setNotice('Please sign in again to update your library.');
    }
  }

  function openBook(book) {
    nav(`/books/${book.id}`);
  }

  return (
    <>
      <main>
        <section className="hero">
          <div className="hero-copy">
            <div className="eyebrow"><Sparkles size={15} /> YOUR NEXT CHAPTER STARTS HERE</div>
            <h1>Fall in love<br />with <em>reading</em> again.</h1>
            <p className="hero-lead">
              A little corner of the internet for big book feelings. Discover your next favorite,
              meet your kind of readers, and make every story a shared adventure.
            </p>

            <div className="hero-actions">
              <a className="primary-btn" href="#discover">
                Explore the library <ArrowRight size={17} />
              </a>
              <button className="secondary-btn" onClick={() => setModal('register')}>
                <Users size={17} /> Find your people
              </button>
            </div>

            <div className="social-proof">
              <div className="avatar-stack">
                <span>J</span><span>M</span><span>A</span><span>S</span>
              </div>
              <div>
                <strong>A community built around stories</strong>
                <small>For curious minds & passionate readers</small>
              </div>
            </div>
          </div>

          <div className="hero-art">
            <div className="sun-disc"></div>
            <div className="floating-note">
              <Quote size={17} />
              <span>“A book is a dream<br />you hold in your hands.”</span>
            </div>
            <div className="hero-book book-one"><div className="cover-art cover-a">
              <small>A NOVEL</small><b>THE<br />ART OF<br />SLOW<br />LIVING</b><i>stories for the soul</i>
            </div></div>
            <div className="hero-book book-two"><div className="cover-art cover-b">
              <small>THE CLASSICS</small><b>WILD<br />FLOWERS</b><i>and other beginnings</i>
            </div></div>
            <div className="hero-book book-three"><div className="cover-art cover-c">
              <small>A STORY COLLECTION</small><b>THE<br />GOLDEN<br />HOUR</b><i>find your way home</i>
            </div></div>
            <div className="sparkle s1">✳</div>
            <div className="sparkle s2">✦</div>
          </div>
        </section>

        <section className="ticker">
          <span>GOOD STORIES</span><i>✳</i>
          <span>GREAT COMPANY</span><i>✳</i>
          <span>ENDLESS POSSIBILITIES</span><i>✳</i>
          <span>GOOD STORIES</span>
        </section>

        <section className="section discover" id="discover">
          <div className="section-heading">
            <div>
              <div className="eyebrow">THE BOOKSHELF</div>
              <h2>Find your next <em>favorite.</em></h2>
              <p>Handpicked stories for wherever your imagination takes you.</p>
            </div>

            <div className="search-box">
              <Search size={18} />
              <input
                value={search}
                onChange={e => setSearch(e.target.value)}
                placeholder="Search books or authors..."
              />
            </div>
          </div>

          <div className="filters">
            {genres.map(g => (
              <button key={g} className={genre === g ? 'filter active' : 'filter'}
                onClick={() => setGenre(g)}>
                {g}
              </button>
            ))}
          </div>

          <div className="book-grid">
            {filtered.map((b, i) => (
              <article className="book-card" key={b.id}>
                <div className="book-cover-wrap" onClick={() => openBook(b)}>
                  <img
                    src={b.coverUrl}
                    alt={`${b.title} cover`}
                    onError={e => {
                      e.currentTarget.src = 'https://placehold.co/300x440/e8dfd0/59463e?text=Book+Cover';
                    }}
                  />
                  <span className="cover-number">0{i + 1}</span>
                  <button
                    className={'favorite ' + (favorites.includes(b.id) ? 'liked' : '')}
                    onClick={e => {
                      e.stopPropagation();
                      toggleFavorite(b);
                    }}
                  >
                    <Heart size={17} fill={favorites.includes(b.id) ? 'currentColor' : 'none'} />
                  </button>
                </div>

                <div className="book-meta">
                  <span className="genre-label">{b.genre || 'Fiction'}</span>
                  <span className="rating"><Star size={13} fill="currentColor" /> 4.8</span>
                </div>

                <h3 onClick={() => openBook(b)}>{b.title}</h3>
                <p className="author">by {b.author}</p>

                <button className="details-link" onClick={() => openBook(b)}>
                  Discover book <ArrowRight size={15} />
                </button>
              </article>
            ))}
          </div>

          {filtered.length === 0 && <div className="empty">No books found. Try another search.</div>}
        </section>

        <section className="community" id="community">
          <div className="community-visual">
            <div className="community-card">
              <div className="community-card-top"><span className="live-dot"></span> THE SUNDAY READERS CLUB</div>
              <h3>One book.<br /><em>A thousand perspectives.</em></h3>
              <div className="chat-line"><span className="mini-avatar peach">L</span><p><b>Leila</b><br />That ending stayed with me all week!</p></div>
              <div className="chat-line"><span className="mini-avatar green">N</span><p><b>Noah</b><br />I made a playlist for chapter 12 ✨</p></div>
              <div className="chat-line"><span className="mini-avatar lilac">A</span><p><b>Amira</b><br />Adding this to my all-time favorites.</p></div>
              <div className="typing">Your people are here <span>•••</span></div>
            </div>
            <div className="community-flower">✿</div>
          </div>

          <div className="community-copy">
            <div className="eyebrow">MORE THAN A BOOK APP</div>
            <h2>Stories are better<br />when <em>shared.</em></h2>
            <p>Find your reading people. Join cozy book clubs, trade theories, share your creative side and turn the pages together.</p>

            <div className="feature-line"><span><Users /></span><div><b>Find your book people</b><small>Connect with readers who get you.</small></div></div>
            <div className="feature-line"><span><Quote /></span><div><b>Share your thoughts</b><small>Reviews, conversations and little discoveries.</small></div></div>

            <button className="primary-btn" onClick={() => setModal('register')}>
              Become a member <ArrowRight size={17} />
            </button>
          </div>
        </section>

        <section className="quote-section" id="about">
          <div className="quote-mark">“</div>
          <blockquote>There is no friend as loyal as a book.</blockquote>
          <span>— ERNEST HEMINGWAY</span>
          <div className="quote-decoration">✳</div>
        </section>

        <section className="join-banner">
          <div>
            <div className="eyebrow">YOUR STORY BELONGS HERE</div>
            <h2>Ready to turn the <em>page?</em></h2>
            <p>Come for the books. Stay for the people.</p>
          </div>
          <button className="cream-btn" onClick={() => setModal('register')}>
            Join Book Club <ArrowRight size={17} />
          </button>
        </section>
      </main>

      <footer>
        <Brand iconSize={20} />
        <span>Made for the love of stories. © 2026 Book Club.</span>
        <a href="#discover">Back to top ↑</a>
      </footer>

      {notice && (
        <div className="toast" onClick={() => setNotice('')}>
          {notice}
          <button onClick={() => setNotice('')}><X size={15} /></button>
        </div>
      )}

      <LoginModal
        modal={modal}
        setModal={setModal}
        form={form}
        setForm={setForm}
        notice={notice}
        setNotice={setNotice}
        auth={auth}
        requestPasswordReset={requestPasswordReset}
      />
    </>
  );
}
