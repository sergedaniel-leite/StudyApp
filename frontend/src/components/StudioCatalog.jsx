import React, { useEffect, useState } from 'react';
import { ChevronRight, Search } from 'lucide-react';
import ChapterLoading from './ChapterLoading';
import { Link } from 'react-router-dom';
import SubjectGlyph from './SubjectGlyph';
import './StudioCatalogSubjects.css';

import { levels, levelLabel, trackLabel } from '../schoolLevels';
const catalogSubjects = [
  { slug: 'mathematiques', label: 'Maths' },
  { slug: 'physique-chimie', label: 'Physique-chimie' },
];
const simplify = (value) => String(value ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

export default function StudioCatalog({
  data, error, initialLevel = '4e', requestedSubject, publicView = false, practice = false,
  destination, onOpen,
}) {
  const [level, setLevel] = useState(initialLevel);
  const [subject, setSubject] = useState(requestedSubject || 'mathematiques');
  const [query, setQuery] = useState('');
  const [track, setTrack] = useState('');
  useEffect(() => { setTrack(''); }, [subject, level]);

  useEffect(() => { setLevel(initialLevel); }, [initialLevel]);
  useEffect(() => { if (requestedSubject) setSubject(requestedSubject); }, [requestedSubject]);

  const subjectData = data?.find((item) => item.slug === subject);
  const search = simplify(query.trim());
  const visibleRows = (subjectData?.chapters ?? [])
    .filter((chapter) => (!publicView || level === 'all' || chapter.level === level) && (!practice || chapter.exercise_count > 0))
    ;
  const tracks = [...new Set(visibleRows.map(chapter => chapter.track).filter(Boolean))];
  const rows = visibleRows.filter(chapter => !track || chapter.track === track)
    .filter((chapter) => !search || simplify(`${chapter.title} ${chapter.summary}`).includes(search));

  return (
    <section className="studio-catalog" data-course-subject={practice ? undefined : subject} aria-label="Catalogue des chapitres">
      <div className="studio-catalog-tools">
        <div className="studio-tabs" role="group" aria-label="Matière">
          {catalogSubjects.map(({ slug, label }) => <button key={slug} type="button"
            data-course-subject={practice ? undefined : slug}
            aria-pressed={subject === slug} onClick={() => setSubject(slug)}>
            {!practice && <span className="catalog-subject-glyph"><SubjectGlyph subject={slug} size={16} /></span>}
            {label}
          </button>)}
        </div>
        {publicView && <label className="studio-level">Classe
          <select aria-label="Classe" value={level} onChange={(event) => setLevel(event.target.value)}>
            {levels.map((item) => <option key={item} value={item}>{levelLabel(item)}</option>)}
            <option value="all">Toutes</option>
          </select>
        </label>}
      </div>
      {tracks.length > 1 && <label className="studio-level studio-track">Parcours
        <select value={track} onChange={(event) => setTrack(event.target.value)}>
          <option value="">Tous les parcours</option>
          {tracks.map(item => <option key={item} value={item}>{trackLabel(item)}</option>)}
        </select>
      </label>}
      <label className="studio-search">
        <Search size={20} aria-hidden="true" />
        <input aria-label="Rechercher un chapitre" placeholder="Rechercher un chapitre" value={query} onChange={(event) => setQuery(event.target.value)} />
      </label>
      {error ? <p role="status">Le catalogue ne se charge pas. Actualise la page pour réessayer.</p>
        : !data ? <ChapterLoading />
        : !rows.length ? <p className="empty" role="status">Aucun chapitre pour cette sélection.</p>
        : <ol className="studio-chapters">
          {rows.map((chapter, i) => <li key={chapter.id}>
            <Link to={destination(chapter)} onClick={() => onOpen?.(chapter, subject)}>
              <span className="studio-index" aria-hidden="true">{String(i + 1).padStart(2, '0')}</span>
              <span className="studio-chapter-copy">
                <strong>{chapter.title}</strong>
                <span>{chapter.summary}</span>
                {chapter.track && <small>{trackLabel(chapter.track)}</small>}
                {chapter.progress
                  ? <small>{chapter.progress.percent} % maîtrisé · {chapter.progress.total} exercices</small>
                  : <small>{level === 'all' ? `${chapter.level} · ` : ''}{practice ? `${Math.min(5, chapter.exercise_count)} exercices publics` : `${chapter.lesson_count} fiches`}</small>}
              </span>
              <ChevronRight className="studio-chevron" size={20} aria-hidden="true" />
            </Link>
          </li>)}
        </ol>}
    </section>
  );
}
