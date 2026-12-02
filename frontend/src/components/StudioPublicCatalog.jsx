import React, { useEffect, useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { api } from '../api';
import { setPageSeo } from '../seo';
import { trackEvent } from '../analytics';
import PublicFooter from './PublicFooter';
import CahierHeader from './CahierHeader';
import StudioCatalog from './StudioCatalog';
import LevelLinks from './LevelLinks';

export default function StudioPublicCatalog({ practice = false }) {
  const [data, setData] = useState(null);
  const [error, setError] = useState(false);
  const [search] = useSearchParams();
  const level = search.get('niveau');
  const initialLevel = ['6e', '5e', '4e', '3e', 'all'].includes(level) ? level : '4e';

  useEffect(() => {
    setPageSeo(practice ? {
      title: 'Exercices maths collège corrigés gratuits (6e à 3e) | ExoDéclic',
      description: 'Exercices corrigés gratuits de maths et physique-chimie pour le collège, de la 6e à la 3e.',
      pathname: '/decouvrir/exercices',
    } : {
      title: 'Cours gratuits de maths et physique-chimie (6e à 3e) | ExoDéclic',
      description: 'Découvre les cours gratuits de maths et physique-chimie du collège.',
      pathname: '/decouvrir/cours',
    });
  }, [practice]);

  useEffect(() => {
    let current = true;
    api('/public/catalog').then((items) => { if (current) setData(items); })
      .catch(() => { if (current) setError(true); });
    return () => { current = false; };
  }, []);

  return <div className="public-page studio-public">
    <CahierHeader />
    <main className="public-content studio-content">
      <header className="studio-page-intro">
        <p className="eyebrow">MATHS ET PHYSIQUE-CHIMIE · COLLÈGE</p>
        <h1>{practice ? 'Exercices' : 'Cours'}</h1>
        <p>{practice ? 'Choisis un chapitre, entraîne-toi et ouvre le corrigé quand tu es prêt.' : 'Retrouve les notions essentielles par classe et par matière.'}</p>
      </header>
      <LevelLinks />
      <StudioCatalog data={data} error={error} initialLevel={initialLevel} publicView practice={practice}
        destination={(chapter) => `/decouvrir/${practice ? 'exercices' : 'cours'}/${chapter.id}`}
        onOpen={practice ? undefined : (chapter, subject) => trackEvent('course_opened', { chapter_id: chapter.id, subject })} />
      <p className="studio-catalog-next"><Link to={practice ? '/decouvrir/cours' : '/decouvrir/exercices'}>{practice ? 'Revoir un cours' : 'Passer aux exercices'}</Link></p>
    </main>
    <PublicFooter />
  </div>;
}
