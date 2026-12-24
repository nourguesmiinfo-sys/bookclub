
import React from 'react';
import { Routes, Route } from 'react-router-dom';
import Community from './pages/Community';
import HomePage from './pages/HomePage';
import BookDetails from './pages/BookDetails';
import Favorites from './pages/Favorites';
import MainLayout from './layouts/MainLayout';
import AuthorProfile from './pages/AuthorProfile';
import ResetPassword from './pages/ResetPassword';
import PublishBook from './pages/PublishBook';
import AdminDashboard from './pages/AdminDashboard';
import AdminReports from './pages/AdminReports';
import AdminUsers from './pages/AdminUsers';
import Communities from './pages/Communities';
import CommunityRoom from './pages/CommunityRoom';
import BookClubs from './pages/BookClubs';
import BookClubCalendar from './pages/BookClubCalendar';
import Messages from './pages/Messages';
import Notifications from './pages/Notifications';
import AdminBooks from './pages/AdminBooks';
import AdminStatistics from './pages/AdminStatistics';
import AdminSettings from './pages/AdminSettings';
import AdminManagement from './pages/AdminManagement';

export default function App() {
  return (
    <Routes>
      <Route
        path="/"
        element={<MainLayout><HomePage /></MainLayout>}
      />

      <Route
        path="/books/:id"
        element={<MainLayout><BookDetails /></MainLayout>}
      />

      <Route
        path="/favorites"
        element={<MainLayout><Favorites /></MainLayout>}
      />

      <Route
        path="/community"
        element={<MainLayout><Community /></MainLayout>}
      />

      <Route
        path="/reset-password"
        element={<MainLayout><ResetPassword /></MainLayout>}
      />
      <Route
        path="/authors/:id"
        element={<MainLayout><AuthorProfile /></MainLayout>}
      />

      <Route
        path="/publish"
        element={<MainLayout><PublishBook /></MainLayout>}
      />

      <Route path="/admin/reports" element={<MainLayout><AdminReports /></MainLayout>} />
      <Route path="/admin/users" element={<MainLayout><AdminUsers /></MainLayout>} />
      <Route path="/admin/books" element={<MainLayout><AdminBooks /></MainLayout>} />
      <Route path="/admin/statistics" element={<MainLayout><AdminStatistics /></MainLayout>} />
      <Route path="/admin/settings" element={<MainLayout><AdminSettings /></MainLayout>} />
      <Route path="/admin/management" element={<MainLayout><AdminManagement /></MainLayout>} />
      <Route path="/admin" element={<MainLayout><AdminDashboard /></MainLayout>} />

      <Route
        path="/communities"
        element={<MainLayout><Communities /></MainLayout>}
      />

      <Route
        path="/communities/:id"
        element={<MainLayout><CommunityRoom /></MainLayout>}
      />
      <Route
        path="/book-clubs"
        element={<MainLayout><BookClubs /></MainLayout>}
        />
        <Route
          path="/book-clubs/:id/calendar"
          element={<MainLayout><BookClubCalendar /></MainLayout>}
        />

        <Route path="/messages" element={<MainLayout><Messages /></MainLayout>} />
        <Route
          path="/notifications"
          element={<MainLayout><Notifications /></MainLayout>}
        />
      
    </Routes>
  );
}
