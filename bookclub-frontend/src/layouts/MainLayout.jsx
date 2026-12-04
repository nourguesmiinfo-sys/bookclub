
import React from 'react';
import { AuthProvider } from '../context/AuthContext';
import Navbar from '../components/Navbar';

export default function MainLayout({ children }) {
  return (
    <AuthProvider>
      <div className="app">
        <Navbar />
        {children}
      </div>
    </AuthProvider>
  );
}
