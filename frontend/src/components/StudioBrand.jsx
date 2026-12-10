import React from 'react';
import { Link } from 'react-router-dom';

export default function StudioBrand({ to = '/', className = '' }) {
  return <Link to={to} className={`brand studio-brand ${className}`.trim()}>
    <svg width="26" height="27" viewBox="0 0 30 30" fill="none" aria-hidden="true">
      <path d="M5 24 15 11m0 9L25 7" stroke="currentColor" strokeWidth="5" strokeLinecap="round" />
    </svg>
    <span>ExoDéclic</span>
  </Link>;
}
