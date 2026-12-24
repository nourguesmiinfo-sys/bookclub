
import React, { useEffect, useRef, useState } from 'react';
import {
  Link,
  NavLink,
  useNavigate,
  useLocation
} from 'react-router-dom';

import {
  Heart,
  LogOut,
  Menu,
  X,
  ArrowRight,
  User,
  ChevronDown,
  Bell,
  Users,
  BookOpen,
  MessageCircle,
  BookMarked,
  Settings,
  LayoutDashboard,
  Info
} from 'lucide-react';

import Brand from './Brand';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const [mobile, setMobile] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const profileRef = useRef(null);

  const { user, logout, setModal } = useAuth();
  const nav = useNavigate();
  const location = useLocation();

  function closeMenus() {
    setMobile(false);
    setProfileOpen(false);
  }

  function goToSection(sectionId) {
    closeMenus();

    if (location.pathname === '/') {
      document.getElementById(sectionId)?.scrollIntoView({
        behavior: 'smooth'
      });
    } else {
      nav('/', { state: { scrollTo: sectionId } });
    }
  }

  function handleLogout() {
    closeMenus();
    logout();
    nav('/');
  }

  useEffect(() => {
    function handleOutsideClick(event) {
      if (
        profileRef.current &&
        !profileRef.current.contains(event.target)
      ) {
        setProfileOpen(false);
      }
    }

    function handleEscape(event) {
      if (event.key === 'Escape') {
        closeMenus();
      }
    }

    document.addEventListener('mousedown', handleOutsideClick);
    document.addEventListener('keydown', handleEscape);

    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      document.removeEventListener('keydown', handleEscape);
    };
  }, []);

  const navClass = ({ isActive }) =>
    isActive ? 'nav-item active' : 'nav-item';

  return (
    <header className="topbar">
      <Brand iconSize={22} />

      <nav className={mobile ? 'nav open' : 'nav'}>
        <NavLink to="/" end className={navClass} onClick={closeMenus}>
          Home
        </NavLink>

        <button
          className={`nav-item nav-link ${
            location.pathname === '/' && location.hash === '#discover'
              ? 'active'
              : ''
          }`}
          onClick={() => goToSection('discover')}
        >
          Discover
        </button>

        <NavLink
          to="/communities"
          className={navClass}
          onClick={closeMenus}
        >
          Communities
        </NavLink>

        <NavLink
          to="/book-clubs"
          className={navClass}
          onClick={closeMenus}
        >
          Book Clubs
        </NavLink>

        {user && (
          <NavLink
            to="/messages"
            className={navClass}
            onClick={closeMenus}
          >
            Messages
          </NavLink>
        )}
      </nav>

      <div className="header-actions">
        {user ? (
          <>
            <button
              className="icon-btn"
              title="My favorites"
              aria-label="My favorites"
              onClick={() => {
                closeMenus();
                nav('/favorites');
              }}
            >
              <Heart size={19} />
            </button>

            <button
              className="icon-btn"
              title="Notifications"
              aria-label="Notifications"
              onClick={() => {
                closeMenus();
                nav('/notifications');
              }}
            >
              <Bell size={19} />
            </button>

            <div className="profile-menu" ref={profileRef}>
              <button
                className="profile-trigger"
                aria-expanded={profileOpen}
                aria-haspopup="true"
                onClick={() => setProfileOpen(!profileOpen)}
              >
                <span className="profile-avatar">
                  {user.avatarUrl ? (
                    <img
                      src={user.avatarUrl}
                      alt={`${user.name}'s avatar`}
                    />
                  ) : (
                    <User size={18} />
                  )}
                </span>

                <span className="welcome">
                  {user.name?.split(' ')[0] || 'Account'}
                </span>

                <ChevronDown
                  size={15}
                  className={profileOpen ? 'chevron-rotated' : ''}
                />
              </button>

              {profileOpen && (
                <div className="profile-dropdown">
                  <div className="profile-info">
                    <div className="dropdown-user">
                      <span className="dropdown-avatar">
                        {user.avatarUrl ? (
                          <img src={user.avatarUrl} alt="" />
                        ) : (
                          <User size={21} />
                        )}
                      </span>

                      <div>
                        <strong>{user.name}</strong>
                        <span>{user.email}</span>
                      </div>
                    </div>

                    <small>{user.role}</small>
                  </div>

                  {user.role === 'ADMIN' && (
                    <div className="dropdown-section">
                      <span className="dropdown-heading">ADMINISTRATION</span>
                      <Link to="/admin" onClick={closeMenus}>
                        <LayoutDashboard size={16} />
                        Admin Dashboard
                      </Link>
                    </div>
                  )}

                  <div className="dropdown-section">
                    <span className="dropdown-heading">YOUR ACCOUNT</span>

                    <Link to="/favorites" onClick={closeMenus}>
                      <Heart size={16} />
                      My Favorites
                    </Link>
                  </div>

                  <div className="dropdown-section">
                    <span className="dropdown-heading">YOUR ACTIVITIES</span>

                    <Link to="/book-clubs" onClick={closeMenus}>
                      <BookOpen size={16} />
                      My Book Clubs
                    </Link>

                    <Link to="/communities" onClick={closeMenus}>
                      <Users size={16} />
                      My Communities
                    </Link>

                    <Link to="/community" onClick={closeMenus}>
                      <MessageCircle size={16} />
                      Discussions
                    </Link>

                    {user.role === 'AUTHOR' && (
                      <Link to="/publish" onClick={closeMenus}>
                        <BookMarked size={16} />
                        Publish a Book
                      </Link>
                    )}
                  </div>

                  <div className="dropdown-section">
                    <span className="dropdown-heading">OTHER</span>

                    <button onClick={() => goToSection('about')}>
                      <Info size={16} />
                      Our Story
                    </button>

                    <button
                      className="logout-link"
                      onClick={handleLogout}
                    >
                      <LogOut size={16} />
                      Log Out
                    </button>
                  </div>
                </div>
              )}
            </div>
          </>
        ) : (
          <>
            <button
              className="text-btn"
              onClick={() => setModal('login')}
            >
              Log in
            </button>

            <button
              className="primary-btn small"
              onClick={() => setModal('register')}
            >
              Join the club <ArrowRight size={16} />
            </button>
          </>
        )}

        <button
          className="menu-btn"
          aria-label={mobile ? 'Close navigation' : 'Open navigation'}
          aria-expanded={mobile}
          onClick={() => setMobile(!mobile)}
        >
          {mobile ? <X /> : <Menu />}
        </button>
      </div>
    </header>
  );
}
