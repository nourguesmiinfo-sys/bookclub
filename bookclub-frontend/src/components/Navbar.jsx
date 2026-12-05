import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import {
  Heart, LogOut, Menu, X, ArrowRight,
  User, LayoutDashboard, ChevronDown
} from 'lucide-react';

import Brand from './Brand';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const [mobile, setMobile] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const { user, logout, setModal } = useAuth();
  const nav = useNavigate();
  const location = useLocation();

  function goToSection(sectionId) {
    setMobile(false);

    if (location.pathname === '/') {
      document.getElementById(sectionId)?.scrollIntoView({
        behavior: 'smooth'
      });
    } else {
      nav('/', { state: { scrollTo: sectionId } });
    }
  }

  function handleLogout() {
    setProfileOpen(false);
    setMobile(false);
    logout();
  }

  return (
    <header className="topbar">
      <Brand iconSize={22} />

      <nav className={mobile ? 'nav open' : 'nav'}>
        <Link to="/" onClick={() => setMobile(false)}>
          Home
        </Link>

        <button className="nav-link" onClick={() => goToSection('discover')}>
          Discover
        </button>

        <Link to="/community" onClick={() => setMobile(false)}>
          Community
        </Link>

        {user?.role === 'AUTHOR' && (
          <Link to="/publish" onClick={() => setMobile(false)}>
            Publish a Book
          </Link>
        )}

        <button className="nav-link" onClick={() => goToSection('about')}>
          Our story
        </button>
      </nav>

      <div className="header-actions">
        {user ? (
          <>
            <button
              className="icon-btn"
              title="My favorites"
              onClick={() => nav('/favorites')}
            >
              <Heart size={19} />
            </button>

            <div className="profile-menu">
              <button
                className="profile-trigger"
                onClick={() => setProfileOpen(!profileOpen)}
              >
                <span className="profile-avatar">
                  <User size={18} />
                </span>

                <span className="welcome">
                  {user.name.split(' ')[0]}
                </span>

                <ChevronDown size={15} />
              </button>

              {profileOpen && (
                <div className="profile-dropdown">
                  <div className="profile-info">
                    <strong>{user.name}</strong>
                    <span>{user.email}</span>
                    <small>{user.role}</small>
                  </div>

                  {user.role === 'ADMIN' && (
                    <Link
                      to="/admin"
                      onClick={() => setProfileOpen(false)}
                    >
                      <LayoutDashboard size={17} />
                      Admin Dashboard
                    </Link>
                  )}

                  <button onClick={handleLogout}>
                    <LogOut size={17} />
                    Sign out
                  </button>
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
          onClick={() => setMobile(!mobile)}
        >
          {mobile ? <X /> : <Menu />}
        </button>
      </div>
    </header>
  );
}