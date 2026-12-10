import React from 'react';
import { Link } from 'react-router-dom';

export default function StudioBrand({ to = '/', className = '' }) {
  return <Link to={to} className={`brand studio-brand ${className}`.trim()}>
    <svg width="26" height="27" viewBox="0 0 30 30" fill="none" aria-hidden="true">
      <path d="M15 12.5c-3-2.8-7-3.5-11.5-2v12c4.5-1.5 8.5-.8 11.5 2 3-2.8 7-3.5 11.5-2v-12c-4.5-1.5-8.5-.8-11.5 2Zm0 0v12" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
      <path d="m18.7 2.4 1.15 2.65 2.65 1.15-2.65 1.15L18.7 10l-1.15-2.65L14.9 6.2l2.65-1.15 1.15-2.65Z" fill="currentColor" />
    </svg>
    <span>ExoDéclic</span>
  </Link>;
}
