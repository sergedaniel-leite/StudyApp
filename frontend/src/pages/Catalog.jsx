import React, { useEffect, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { api } from '../api';
import StudioCatalog from '../components/StudioCatalog';

export default function Catalog() {
  const [data, setData] = useState(null);
  const [error, setError] = useState(false);
  const { hash } = useLocation();

  useEffect(() => {
    let current = true;
    api('/catalog').then((items) => { if (current) setData(items); })
      .catch(() => { if (current) setError(true); });
    return () => { current = false; };
  }, []);

  const subject = hash === '#physique-chimie' ? 'physique-chimie' : hash === '#mathematiques' ? 'mathematiques' : undefined;
  return (
    <>
      <header className="page-header">
        <div>
          <span className="eyebrow">BIBLIOTHÈQUE</span>
          <h1>Cours</h1>
          <p>Retrouve les notions essentielles de ta classe, par matière.</p>
        </div>
        <Link className="secondary compact-button" to="/exercices">Aller aux exercices <ArrowRight size={17} /></Link>
      </header>
      <StudioCatalog data={data} error={error} requestedSubject={subject} destination={(chapter) => `/chapitre/${chapter.id}`} />
    </>
  );
}
