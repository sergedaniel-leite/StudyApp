import React from 'react';
import { FlaskConical } from 'lucide-react';

export default function SubjectGlyph({ subject, size = 22 }) {
  if (subject === 'physique-chimie') return <FlaskConical size={size} strokeWidth={1.8} aria-hidden="true" focusable="false" />;
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor"
      strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
      <path d="M4 4v16h16L4 4Z M4 15h5v5" />
    </svg>
  );
}
