import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowDown, ArrowRight, BookOpenText, Dumbbell, Search } from 'lucide-react';
import { api } from '../api';
import { setPageSeo } from '../seo';
import { trackEvent } from '../analytics';
import { collegeLevels, lyceeLevels, levelLabel, levelPath, trackLabel } from '../schoolLevels';
import { prepareChapterCatalog, searchChapters } from '../chapterSearch';
import CahierHeader from '../components/CahierHeader';
import PublicFooter from '../components/PublicFooter';
import '../publicHomeSearch.css';

const suggestions = ['Fractions', 'Pythagore', 'Mélanges'];
const limit = 6;
const shortLevels = { '2nde': '2de', '1re': '1re', tle: 'Tle' };

function HomeSketches() {
  return <div className="home-hero-sketches home-shortcut-sketches">
    <figure className="home-hero-sketch-card">
      <svg className="home-sketch" viewBox="0 0 160 102" aria-hidden="true" focusable="false">
        <path className="home-sketch-accent" d="M37 20v61h86zM37 70h11v11" />
        <text x="88" y="46" className="home-sketch-mark">?</text>
      </svg>
      <figcaption>Maths</figcaption>
    </figure>
    <figure className="home-hero-sketch-card">
      <svg className="home-sketch" viewBox="0 0 160 102" aria-hidden="true" focusable="false">
        <path className="home-sketch-outline" d="M15 52h130" opacity=".55" />
        <path className="home-sketch-accent" d="M15 52c11 0 11-27 22-27s11 54 22 54 11-54 22-54 11 54 22 54 11-54 22-54 11 27 20 27" />
      </svg>
      <figcaption>Physique-chimie</figcaption>
    </figure>
  </div>;
}

export default function PublicHome() {
  const [query, setQuery] = useState('');
  const [catalog, setCatalog] = useState(null);
  const [loadAttempt, setLoadAttempt] = useState(0);
  const [error, setError] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const resultsHeading = useRef(null);
  const formInput = useRef(null);

  useEffect(() => {
    setPageSeo({
      title: 'ExoDéclic — Cours et exercices corrigés du collège à la terminale',
      description: 'Cours gratuits et exercices corrigés de maths et de physique-chimie, de la 6e à la terminale. Essaie un exercice sans compte.',
      pathname: '/',
    });
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    api('/public/catalog', { signal: controller.signal }).then((items) => {
      if (!controller.signal.aborted) setCatalog(prepareChapterCatalog(items));
    }).catch(() => {
      if (!controller.signal.aborted) setError(true);
    });
    return () => controller.abort();
  }, [loadAttempt]);

  const hasQuery = query.trim().length >= 2;
  const results = useMemo(() => hasQuery && catalog ? searchChapters(catalog, query) : [], [catalog, hasQuery, query]);
  const onQuery = (text) => { setExpanded(false); setQuery(text); };
  const submit = (event) => {
    event.preventDefault();
    if (hasQuery) resultsHeading.current?.focus();
    else formInput.current?.focus();
  };

  return <div className="public-page cahier exo-home exo-home-shortcut">
    <CahierHeader />
    <main className="cahier-main">
      <section className="cahier-intro parcours-hero" aria-labelledby="cahier-title">
        <div className="home-hero-copy">
          <p className="cahier-eyebrow">Révisions gratuites · Collège et lycée</p>
          <h1 id="cahier-title">Que veux-tu réviser&nbsp;?</h1>
          <p className="cahier-lead">Fiches de cours et exercices corrigés en maths et en physique-chimie, de la 6e à la terminale.</p>
          <form className="home-shortcut-form" role="search" aria-label="Recherche des chapitres" onSubmit={submit}>
            <label htmlFor="home-chapter-search" className="home-shortcut-label">Rechercher un chapitre</label>
            <div className="home-shortcut-input">
              <input id="home-chapter-search" type="search" autoComplete="off" maxLength={100}
                placeholder="Ex. : fractions, Pythagore…" value={query} ref={formInput}
                onChange={(event) => onQuery(event.target.value)} />
              <button type="submit" className="primary" aria-label="Voir les résultats"><Search size={20} aria-hidden="true" /></button>
            </div>
          </form>
          <div className="home-shortcut-suggestions" aria-label="Idées de recherche">
            {suggestions.map((name) => <button key={name} type="button" className="secondary"
              onClick={() => onQuery(name)}>{name}</button>)}
          </div>
        </div>
        <HomeSketches />
      </section>

      {hasQuery && <section className="home-shortcut-results" aria-labelledby="home-results-title">
        <h2 id="home-results-title" tabIndex={-1} ref={resultsHeading}>Résultats de recherche</h2>
        <div role="status" className="home-shortcut-status">
          {error ? 'La recherche est momentanément indisponible. Tu peux toujours explorer par classe.'
            : !catalog ? 'Chargement des chapitres…'
              : results.length ? `${results.length} chapitre${results.length > 1 ? 's' : ''} trouvé${results.length > 1 ? 's' : ''}`
                : 'Aucun chapitre trouvé. Essaie un autre mot ou choisis ta classe plus bas.'}
        </div>
        {error && <button className="secondary" type="button" onClick={() => { setError(false); setLoadAttempt((n) => n + 1); }}>Réessayer</button>}
        {results.length > 0 && <ul className="home-shortcut-list">
          {results.slice(0, expanded ? results.length : limit).map((chapter) => <li key={chapter.id}>
            <div>
              <h3>{chapter.title}</h3>
              <p>{[levelLabel(chapter.level), chapter.subjectName, trackLabel(chapter.track)].filter(Boolean).join(' · ')}</p>
            </div>
            <div className="home-shortcut-result-links">
              {chapter.lesson_count > 0 && <Link to={`/decouvrir/cours/${chapter.id}`}
                aria-label={`Cours : ${chapter.title}, ${levelLabel(chapter.level)}`}><BookOpenText size={16} aria-hidden="true" />Cours</Link>}
              {chapter.exercise_count > 0 && <Link to={`/decouvrir/exercices/${chapter.id}`}
                aria-label={`Exercices corrigés : ${chapter.title}, ${levelLabel(chapter.level)}`}><Dumbbell size={16} aria-hidden="true" />Exercices corrigés</Link>}
            </div>
          </li>)}
        </ul>}
        {!expanded && results.length > limit && <button className="secondary" type="button" onClick={() => setExpanded(true)}>Afficher tous les résultats <ArrowDown size={16} aria-hidden="true" /></button>}
      </section>}

      <section className="home-shortcut-classes" aria-labelledby="home-classes-title">
        <h2 id="home-classes-title">Explorer par classe</h2>
        <div className="home-shortcut-grade-groups">
          {[['Collège', collegeLevels], ['Lycée', lyceeLevels]].map(([label, grades]) => <div key={label}>
            <h3>{label}</h3>
            <nav className="parcours-levels" aria-label={`Classes du ${label.toLowerCase()}`}>
              {grades.map((grade) => <Link key={grade} to={levelPath(grade)} aria-label={`Réviser en ${levelLabel(grade)}`}>
                {shortLevels[grade] ?? levelLabel(grade)}
              </Link>)}
            </nav>
          </div>)}
        </div>
      </section>
      <p className="home-account">
        <Link className="cahier-text-link" to="/inscription" onClick={() => trackEvent('cta_click', { cta_name: 'final_signup', destination: '/inscription' })}>Avec un compte : progression et badges <ArrowRight size={16} aria-hidden="true" /></Link>
      </p>
    </main>
    <PublicFooter showFeedback />
  </div>;
}
