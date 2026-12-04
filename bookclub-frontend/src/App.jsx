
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

      <Route
        path="/admin/reports"
        element={<MainLayout><AdminReports /></MainLayout>}
      />

      <Route
        path="/admin/users"
        element={<MainLayout><AdminUsers /></MainLayout>}
      />

      <Route
    path="/admin"
    element={
        <MainLayout>
            <AdminDashboard />
        </MainLayout>
    }
/>
    </Routes>
  );
}
