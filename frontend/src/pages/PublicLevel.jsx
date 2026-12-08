import ChapterLoading from '../components/ChapterLoading';
import React, { useEffect, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { ArrowRight, BookOpenText, Dumbbell } from 'lucide-react';
import { api } from '../api';
import { setPageSeo } from '../seo';
import CahierHeader from '../components/CahierHeader';
import PublicFooter from '../components/PublicFooter';
import SubjectGlyph from '../components/SubjectGlyph';
import '../components/StudioCatalogSubjects.css';

import LevelLinks from '../components/LevelLinks';
import { collegeLevels, lyceeLevels, levelLabel, levelPath, trackLabel } from '../schoolLevels';
import '../publicHomeSearch.css';

const levelSubjects = [
  { slug: 'mathematiques', label: 'Maths' },
  { slug: 'physique-chimie', label: 'Physique-chimie' },
];

export default function PublicLevel({ fixedLevel } = {}) {
  const params = useParams();
  const level = fixedLevel || params.level;
  const lycee = lyceeLevels.includes(fixedLevel);
  const name = levelLabel(level);
  const label = name?.toLowerCase();
  const [search] = useSearchParams();
  const slug = search.get('matiere');
  const subjectLabel = slug === 'physique-chimie' ? 'Physique-chimie' : slug === 'mathematiques' ? 'Maths' : null;
  const [catalog, setCatalog] = useState(null);
  const [error, setError] = useState(false);
  const valid = lycee || collegeLevels.includes(level);
  const title = lycee ? `${name} : cours et exercices corrigés` : `Maths ${level} : cours et exercices corrigés`;
  const description = lycee ? `Cours et exercices corrigés de maths et de physique-chimie en ${label} ${level === '2nde' ? 'générale et technologique' : 'générale'}. Essaie les exercices sans compte.` : `Révise les maths en ${level} : retrouve les cours et les exercices corrigés disponibles par chapitre, sans compte. Découvre aussi la physique-chimie.`;

  useEffect(() => {
    if (!valid) return;
    let active = true;
    api('/public/catalog').then((items) => { if (active) setCatalog(items); })
      .catch(() => { if (active) setError(true); });
    return () => { active = false; };
  }, [valid]);

  useEffect(() => {
    if (valid) setPageSeo({ title: `${title} | ExoDéclic`, description, pathname: levelPath(level) });
  }, [description, level, title, valid]);

  const subjects = (catalog ?? []).map((subject) => ({
    ...subject, chapters: subject.chapters.filter((chapter) => chapter.level === level),
  })).filter((subject) => subject.chapters.length && (!subjectLabel || subject.slug === slug));

  const sections = subjects.flatMap(subject => Object.entries(
    subject.chapters.reduce((groups, chapter) => {
      const key = chapter.track ?? '';
      (groups[key] ??= []).push(chapter);
      return groups;
    }, {})
  ).map(([track, chapters]) => ({
    ...subject, track, chapters, heading: ['specialite', ''].includes(track)
      ? [subject.name, trackLabel(track)].filter(Boolean).join(' · ')
      : trackLabel(track),
  })));

  const anchor = (section) => `chapitres-${section.slug}-${section.track || 'tous'}`;

  return <div className="public-page studio-public">
    <CahierHeader />
    <main className="public-content studio-content">
      <header className="studio-page-intro parcours-hero">
        <p className="eyebrow">{lycee ? `LYCÉE · ${name.toUpperCase()} ${level === '2nde' ? 'GÉNÉRALE ET TECHNOLOGIQUE' : 'GÉNÉRALE'}` : 'LE PARCOURS COLLÈGE'}</p>
        <h1>{valid ? (subjectLabel ? `${subjectLabel} ${label} : cours et exercices corrigés` : `Réviser en ${label}`) : 'Classe introuvable'}</h1>
        {valid && <p>Choisis un chapitre pour lire le cours ou essayer un exercice corrigé. Pas besoin de compte pour commencer.</p>}
      </header>
      {valid && <nav className="level-subject-shortcuts" aria-label="Choisir une matière">
        {levelSubjects.map((item) => <Link key={item.slug} to={`${levelPath(level)}?matiere=${item.slug}`}
          data-course-subject={item.slug} aria-current={slug === item.slug ? 'page' : undefined}>
          <span className="catalog-subject-glyph"><SubjectGlyph subject={item.slug} size={16} /></span>
          {item.label}
        </Link>)}
      </nav>}
      <LevelLinks active={level} subject={subjectLabel ? slug : undefined} />
      {valid && subjectLabel && <Link className="cahier-text-link" to={levelPath(level)}>Voir les deux matières en {label} <ArrowRight size={16} aria-hidden="true" /></Link>}
      {lycee && level !== '2nde' && sections.length > 1 && <nav className="parcours-levels parcours-track-links" aria-label="Aller à un parcours">
        {sections.map(section => <a key={anchor(section)} href={`#${anchor(section)}`}>{section.heading}</a>)}
      </nav>}
      {valid && (error ? <p role="status">Le catalogue ne se charge pas. Réessaie dans un instant.</p>
        : !catalog ? <ChapterLoading />
        : !subjects.length ? <p>Aucun chapitre disponible pour le moment.</p>
        : sections.map((subject) => <section key={anchor(subject)} id={anchor(subject)} className="parcours-subject" data-course-subject={subject.slug}>
          <h2 className="catalog-parcours-heading"><span className="catalog-subject-glyph"><SubjectGlyph subject={subject.slug} size={16} /></span>{subject.heading}</h2>
          <ol className="parcours-track">
            {subject.chapters.map((chapter, i) => <li key={chapter.id} className="parcours-stop">
              <span className="parcours-node" aria-hidden="true">{i + 1}</span>
              <article className="parcours-card">
                <h3>{chapter.title}</h3>
                <p>{chapter.summary}</p>
                <div className="parcours-actions">
                  <Link to={`/decouvrir/cours/${chapter.id}`} aria-label={`Lire le cours : ${chapter.title}`}><BookOpenText size={17} aria-hidden="true" /> Lire le cours</Link>
                  {chapter.exercise_count > 0 && <Link to={`/decouvrir/exercices/${chapter.id}`} aria-label={`Exercices corrigés : ${chapter.title}`}><Dumbbell size={17} aria-hidden="true" /> Exercices corrigés <ArrowRight size={16} aria-hidden="true" /></Link>}
                </div>
              </article>
            </li>)}
          </ol>
        </section>))}
    </main>
    <PublicFooter />
  </div>;
}
