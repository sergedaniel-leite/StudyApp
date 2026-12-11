import { trackLabel } from '../schoolLevels';
import { RichText } from '../components/RichContent';
import React, { useEffect, useMemo, useState } from 'react';
import { ArrowRight, CheckCircle2, Filter, RotateCcw, Search, Target, XCircle } from 'lucide-react';
import { Link } from 'react-router-dom';
import { api } from '../api';
import { getSubjectMeta } from '../subjectMeta';

const searchable = (text) => text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

function SubjectIllustration({ accent, fallback: Icon }) {
  if (accent === 'math') return (
    <svg className="exercise-subject-art" width="38" height="38" viewBox="0 0 42 42" aria-hidden="true">
      <rect x="4" y="5" width="30" height="30" rx="6" fill="#c7dcff" stroke="#7097f2" strokeWidth="1.2" transform="rotate(-8 19 20)" />
      <path d="M10 14h18m-18 6h18m-18 6h18M14 10v20m6-20v20m6-20v20" stroke="#89a9e3" strokeWidth=".75" />
      <path d="M10 11v19h20" stroke="#3b589e" strokeWidth="1.4" fill="none" strokeLinecap="round" />
      <path d="M12 27c4-7 7-8 10-7 3 1 5-2 7-7" fill="none" stroke="#284eb7" strokeWidth="2.1" strokeLinecap="round" />
      <circle cx="22" cy="20" r="2" fill="#ffb571" stroke="#284eb7" strokeWidth=".8" />
      <path d="M35 10v8M31 14h8" stroke="#ffce91" strokeWidth="2.3" strokeLinecap="round" />
    </svg>
  );
  if (accent === 'physics') return (
    <svg className="exercise-subject-art" width="38" height="38" viewBox="0 0 42 42" aria-hidden="true">
      <path d="M16 8h10m-8 0v10L9 32a3 3 0 0 0 2.6 4.5h18.8A3 3 0 0 0 33 32l-9-14V8" fill="#ead7ff" stroke="#a678dc" strokeWidth="1.8" strokeLinejoin="round" strokeLinecap="round" />
      <path d="M15 25c4-2 8 3 12 0l5 8a1.6 1.6 0 0 1-1.6 2.2H11.6A1.6 1.6 0 0 1 10 33Z" fill="#a664ef" />
      <circle cx="19" cy="30" r="2" fill="#f3d9ff" />
      <circle cx="25" cy="32" r="1.2" fill="#ffe1a3" />
      <circle cx="30.5" cy="14" r="2.6" fill="#abebdc" />
      <circle cx="34.5" cy="8" r="1.8" fill="#fdd68c" />
      <path d="M8 14v6m-3-3h6" stroke="#cc9ff8" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
  return <Icon size={23} aria-hidden="true" />;
}

const statusLabels = {
  all: 'Tous',
  todo: 'À faire',
  retry: 'À revoir',
  mastered: 'Maîtrisés',
};

export default function ExercisesLibrary() {
  const [data, setData] = useState(null);
  const [query, setQuery] = useState('');
  const [filters, setFilters] = useState({ subject: 'all', chapter: 'all', track: '', difficulty: 'all', status: 'all' });

  useEffect(() => {
    api('/exercise-library').then(setData);
  }, []);

  const subjects = useMemo(() => {
    if (!data) return [];
    const seen = new Map();
    data.forEach((exercise) => seen.set(exercise.subject.slug, exercise.subject));
    return [...seen.values()];
  }, [data]);

  const tracks = [...new Set((data ?? [])
    .filter(exercise => filters.subject === 'all' || exercise.subject.slug === filters.subject)
    .map(exercise => exercise.chapter.track).filter(Boolean))];

  const chapters = useMemo(() => {
    if (!data) return [];
    const seen = new Map();
    data
      .filter((exercise) => filters.subject === 'all' || exercise.subject.slug === filters.subject)
      .filter((exercise) => !filters.track || exercise.chapter.track === filters.track)
      .forEach((exercise) => seen.set(exercise.chapter.id, exercise.chapter));
    return [...seen.values()];
  }, [data, filters.subject, filters.track]);

  const filtered = useMemo(() => {
    if (!data) return [];
    const search = searchable(query.trim());
    return data.filter((exercise) => {
      if (search && !searchable(`${exercise.title} ${exercise.chapter.title}`).includes(search)) return false;
      if (filters.subject !== 'all' && exercise.subject.slug !== filters.subject) return false;
      if (filters.track && exercise.chapter.track !== filters.track) return false;
      if (filters.chapter !== 'all' && String(exercise.chapter.id) !== String(filters.chapter)) return false;
      if (filters.difficulty !== 'all' && String(exercise.difficulty) !== String(filters.difficulty)) return false;
      if (filters.status !== 'all' && exercise.status !== filters.status) return false;
      return true;
    }).sort((a, b) => (a.chapter.id - b.chapter.id) || (a.difficulty - b.difficulty) || ((a.order_index ?? 0) - (b.order_index ?? 0)) || (a.id - b.id));
  }, [data, filters, query]);

  if (!data) return <div className="loader-page"><div className="loader" /></div>;

  const exerciseNumber = new Map();
  const byChapter = new Map();
  for (const exercise of [...data].sort((a, b) => (a.chapter.id - b.chapter.id) || (a.difficulty - b.difficulty) || ((a.order_index ?? 0) - (b.order_index ?? 0)) || (a.id - b.id))) {
    const next = (byChapter.get(exercise.chapter.id) || 0) + 1;
    byChapter.set(exercise.chapter.id, next);
    exerciseNumber.set(exercise.id, next);
  }

  const chooseSubject = (subject) => setFilters((current) => ({ ...current, subject, chapter: 'all', track: '' }));

  const reset = () => {
    setQuery('');
    setFilters({ subject: 'all', chapter: 'all', track: '', difficulty: 'all', status: 'all' });
  };

  return (
    <>
      <header className="page-header">
        <div>
          <span className="eyebrow">ENTRAÎNEMENT</span>
          <h1>Exercices</h1>
          <p>Filtre précisément ce que tu veux travailler en maths ou en physique.</p>
        </div>
        <Link className="primary compact" to="/seance">Séance du jour <ArrowRight size={17} /></Link>
      </header>

      <label className="studio-search studio-exercise-search">
        <Search size={20} aria-hidden="true" />
        <input aria-label="Rechercher un exercice" placeholder="Rechercher un exercice" value={query} onChange={(event) => setQuery(event.target.value)} />
      </label>
      <section className="filter-card learner-exercise-filters" aria-label="Filtres des exercices">
        <div className="filter-title"><Filter size={18} /><strong>Filtres</strong><span>{filtered.length} exercice{filtered.length > 1 ? 's' : ''}</span></div>
        <fieldset className="learner-exercise-subjects">
          <legend>Matière</legend>
          <div className="learner-exercise-subject-options">
            {subjects.map((subject) => {
              const meta = getSubjectMeta(subject.slug);
              return <label className="learner-subject-choice" data-subject={meta.accent} key={subject.slug}>
                <input type="radio" name="exercise-library-subject" value={subject.slug}
                  checked={filters.subject === subject.slug} onChange={() => chooseSubject(subject.slug)} />
                <span><SubjectIllustration accent={meta.accent} fallback={meta.icon} /><strong>{subject.name}</strong></span>
              </label>;
            })}
            <label className="learner-subject-choice subject-all">
              <input type="radio" name="exercise-library-subject" value="all"
                checked={filters.subject === 'all'} onChange={() => chooseSubject('all')} />
              <span><strong>Toutes</strong></span>
            </label>
          </div>
        </fieldset>
        <div className="filter-grid">
          {tracks.length > 1 && <label>Parcours
            <select aria-label="Parcours" value={filters.track} onChange={(e) => setFilters({ ...filters, track: e.target.value, chapter: 'all' })}>
              <option value="">Tous les parcours</option>
              {tracks.map(track => <option value={track} key={track}>{trackLabel(track)}</option>)}
            </select>
          </label>}
          <label>Chapitre
            <select aria-label="Chapitre" value={filters.chapter} onChange={(e) => setFilters({ ...filters, chapter: e.target.value })}>
              <option value="all">Tous</option>
              {chapters.map((chapter) => <option value={chapter.id} key={chapter.id}>{chapter.title}</option>)}
            </select>
          </label>
          <label>Difficulté
            <select aria-label="Difficulté" value={filters.difficulty} onChange={(e) => setFilters({ ...filters, difficulty: e.target.value })}>
              <option value="all">Toutes</option>
              <option value="1">Facile</option>
              <option value="2">Intermédiaire</option>
              <option value="3">Difficile</option>
            </select>
          </label>
          <label>Progression
            <select aria-label="Progression" value={filters.status} onChange={(e) => setFilters({ ...filters, status: e.target.value })}>
              {Object.entries(statusLabels).map(([value, label]) => <option value={value} key={value}>{label}</option>)}
            </select>
          </label>
        </div>
        <button className="filter-reset" onClick={reset}><RotateCcw size={15} /> Réinitialiser</button>
      </section>

      <div className="exercise-browser-grid learner-exercise-grid">
        {filtered.map((exercise) => {
          const meta = getSubjectMeta(exercise.subject.slug);
          const Icon = meta.icon;
          const status = exercise.status === 'mastered'
            ? { label: 'Maîtrisé', icon: CheckCircle2, cls: 'mastered' }
            : exercise.status === 'retry'
              ? { label: 'À revoir', icon: XCircle, cls: 'retry' }
              : { label: 'À faire', icon: Target, cls: 'todo' };
          const StatusIcon = status.icon;
          const number = exerciseNumber.get(exercise.id);
          const title = exercise.title.replace(/^Exercice\s+\d+(?:\s*[—·-]\s*|\s*$)/i, '').trim();
          return (
            <Link className="browser-exercise-card learner-exercise-card" data-subject={meta.accent} to={`/exercice/${exercise.id}`} key={exercise.id}>
              <div className="browser-card-head">
                <span className="learner-exercise-subject">
                  <span className="learner-exercise-subject-icon" aria-hidden="true"><Icon size={17} /></span>
                  <span>{exercise.subject.name}</span>
                </span>
                <span className={`status-chip ${status.cls}`}><StatusIcon size={13} aria-hidden="true" /> {status.label}</span>
              </div>
              <h3>{title ? <RichText text={title} /> : `Exercice ${number}`}</h3>
              <small>{exercise.chapter.title}</small>
              <div className="browser-card-foot">
                <span>{title ? `Exercice ${number} · ` : ''}<span aria-label={`Difficulté ${exercise.difficulty} sur 3`}>{'●'.repeat(exercise.difficulty)}{'○'.repeat(3 - exercise.difficulty)}</span></span>
                <span>{exercise.points} pts</span>
                <ArrowRight size={17} aria-hidden="true" />
              </div>
            </Link>
          );
        })}
      </div>

      {!filtered.length && <div className="empty">Aucun exercice ne correspond à ces filtres.</div>}
    </>
  );
}
