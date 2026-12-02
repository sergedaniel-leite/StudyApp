import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ChevronRight } from 'lucide-react';
import { api } from '../api';
import { setPageSeo } from '../seo';
import { trackEvent } from '../analytics';
import CahierHeader from '../components/CahierHeader';
import PublicFooter from '../components/PublicFooter';
import '../cahier.css';

export const levels = ['6e', '5e', '4e', '3e'];

export default function PublicHome() {
  const [level, setLevel] = useState('4e');
  const [subjectSlug, setSubjectSlug] = useState('mathematiques');
  const [catalog, setCatalog] = useState(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    setPageSeo({
      title: 'ExoDéclic — Cours et exercices corrigés du collège',
      description: 'Cours gratuits et exercices corrigés de maths et physique-chimie pour la 6e, 5e, 4e et 3e. Révise à ton rythme avec ExoDéclic.',
      pathname: '/',
    });
    let active = true;
    api('/public/catalog').then((data) => { if (active) setCatalog(data); })
      .catch(() => { if (active) setError(true); });
    return () => { active = false; };
  }, []);

  const subject = catalog?.find((item) => item.slug === subjectSlug);
  const chapters = subject?.chapters.filter((chapter) => chapter.level === level) ?? [];
  const visibleChapters = chapters.filter((chapter) => chapter.exercise_count > 0).slice(0, 6);

  return (
    <div className="public-page cahier">
      <CahierHeader />
      <main className="cahier-main">
        <section className="cahier-intro" aria-labelledby="cahier-title">
          <div>
            <p className="cahier-eyebrow">MATHS ET PHYSIQUE-CHIMIE AU COLLÈGE</p>
            <h1 id="cahier-title">Révise à ton <span className="cahier-highlight">rythme</span></h1>
            <p className="cahier-lead">Choisis un chapitre et essaie un exercice corrigé. Pas besoin de compte pour commencer.</p>
          </div>
          <div className="cahier-sketch" aria-hidden="true">
            <svg viewBox="0 0 170 130" fill="none">
              <path d="M37 24V101H138L37 24Z M37 87H51V101" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
              <text x="20" y="67">a</text><text x="85" y="120">b</text><text x="91" y="54">c</text>
              <text x="74" y="25">c² = a² + b²</text>
            </svg>
          </div>
        </section>

        <section className="cahier-picker" aria-labelledby="cahier-level">
          <h2 id="cahier-level">Choisis ta classe</h2>
          <div className="cahier-switch" role="group" aria-labelledby="cahier-level">
            {levels.map((item) => <button key={item} type="button" aria-pressed={level === item} onClick={() => setLevel(item)}>{item}</button>)}
          </div>
          <div className="cahier-subjects" role="group" aria-label="Matière">
            <button type="button" aria-pressed={subjectSlug === 'mathematiques'} onClick={() => setSubjectSlug('mathematiques')}>Maths</button>
            <button type="button" aria-pressed={subjectSlug === 'physique-chimie'} onClick={() => setSubjectSlug('physique-chimie')}>Physique-chimie</button>
          </div>
          <h2 className="cahier-chapter-title">{subjectSlug === 'mathematiques' ? 'Maths' : 'Physique-chimie'} · {level}</h2>
          {error ? <p role="status">Le catalogue ne se charge pas. Réessaie dans un instant.</p>
            : !catalog ? <p role="status">Chargement des chapitres…</p>
            : !visibleChapters.length ? <p role="status">Aucun exercice public pour cette sélection.</p>
            : <ul className="cahier-chapter-list">
              {visibleChapters.map((chapter) => (
                <li key={chapter.id}><Link to={`/decouvrir/exercices/${chapter.id}`}>
                  {chapter.title}<ChevronRight aria-hidden="true" size={18} />
                </Link></li>
              ))}
            </ul>}
          <Link className="cahier-text-link" to={`/decouvrir/cours?niveau=${encodeURIComponent(level)}`}>Tous les cours de {level} <ArrowRight size={17} aria-hidden="true" /></Link>
        </section>
        <section className="cahier-account" aria-labelledby="cahier-account-title">
          <h2 id="cahier-account-title">Tu veux garder ta progression ?</h2>
          <p>Crée un compte gratuit pour reprendre là où tu t’es arrêté.</p>
          <Link className="cahier-text-link" to="/inscription" onClick={() => trackEvent('cta_click', { cta_name: 'final_signup', destination: '/inscription' })}>Créer mon compte <ArrowRight size={17} aria-hidden="true" /></Link>
        </section>
      </main>
      <PublicFooter />
    </div>
  );
}
