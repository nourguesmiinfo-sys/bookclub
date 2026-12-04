import { Link } from 'react-router-dom';
import { BookOpen } from 'lucide-react';
import React from 'react';

export default function Brand({ iconSize = 22 }) {
  return (
    <Link to="/" className="brand">
      <span className="brand-mark"><BookOpen size={iconSize} /></span>
      <span>
        book<span className="brand-accent">club</span>
        <small>READ • CONNECT • CREATE</small>
      </span>
    </Link>
  );
}
