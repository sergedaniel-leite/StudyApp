import ShareChapterButton from '../components/ShareChapterButton';
import { levelPath, levelLabel, trackLabel } from '../schoolLevels';
import React, { useEffect, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { api } from '../api';
import { SHOW_EXERCISE_HINTS } from '../exerciseFlags';
import { setPageSeo } from '../seo';
import CahierHeader from '../components/CahierHeader';
import PublicFooter from '../components/PublicFooter';
import PublicFractionPractice from '../components/PublicFractionPractice';
import FunctionGraph from '../components/FunctionGraph';
import ChapterCourseReminder from '../components/ChapterCourseReminder';
import ExerciseVisual from '../components/ExerciseVisual';
import { LessonContent } from '../components/RichContent';
import CorrectionContent from '../components/CorrectionContent';

export default function PublicExercisesChapter() {
  const { id } = useParams();
  const { hash } = useLocation();
  const [result, setResult] = useState(null);

  useEffect(() => {
    let current = true;
    api(`/public/exercises/${id}`).then((chapter) => {
      if (!current) return;
      setResult({ id, chapter });
      setPageSeo({
        title: `${chapter.title} ${levelLabel(chapter.level)} : exercices corrigés gratuits | ExoDéclic`,
        description: `Exercices corrigés gratuits sur ${chapter.title} en ${levelLabel(chapter.level)}. Entraîne-toi en ${chapter.subject.name} avec ExoDéclic.`,
        pathname: `/decouvrir/exercices/${id}`,
      });
    }).catch(() => { if (current) setResult({ id, error: true }); });
    return () => { current = false; };
  }, [id]);

  const data = result?.id === id ? result.chapter : null;
  const error = result?.id === id && result.error;
  // Pilot only: the existing 4e maths chapter on fractions in production.
  const fractionPilot = data?.id === 27 && data.level === '4e' && data.subject.slug === 'mathematiques';

  useEffect(() => {
    if (!data || !['#exercice-interactif', '#exercices-libres'].includes(hash)) return;
    document.getElementById(hash.slice(1))?.scrollIntoView({ block: 'start' });
  }, [data, hash]);

  return (
    <div className="public-page cahier">
      <CahierHeader />
      <main className="cahier-main">
        <Link className="cahier-text-link" to="/decouvrir/exercices"><ArrowLeft size={17} aria-hidden="true" /> Tous les exercices</Link>
        {error ? <p role="status">Ce chapitre ne se charge pas. Réessaie ou choisis un autre chapitre.</p>
          : !data ? <p role="status">Chargement des exercices…</p> : (
            <>
              <header className="cahier-exercise-intro parcours-hero">
                <p className="cahier-eyebrow">{data.subject.name} / {levelLabel(data.level)}{data.track ? ` · ${trackLabel(data.track)}` : ''}</p>
                <div className="share-chapter-heading">
                  <h1><span className="cahier-highlight">Exercices corrigés : {data.title} · {levelLabel(data.level)}</span></h1>
                  <ShareChapterButton chapterId={data.id} kind="exercises" title={`Exercices corrigés : ${data.title}`} />
                </div>
                <p className="cahier-lead">{data.summary}</p>
                <nav className="parcours-chapter-steps" aria-label="Étapes du chapitre">
                  <Link to={`/decouvrir/cours/${data.id}`}><span>1</span><strong>Comprendre</strong><small>Revoir le cours</small></Link>
                  <a href={fractionPilot ? "#exercice-interactif" : "#exercices-libres"}><span>2</span><strong>S’entraîner</strong><small>Faire les exercices</small></a>
                </nav>
                <Link className="cahier-text-link" to={levelPath(data.level)}>Tous les chapitres de {levelLabel(data.level)}</Link>
                <p className="cahier-exercise-count">{data.exercises.length} / {data.exercise_count} en accès libre</p>
              </header>
              {fractionPilot && <PublicFractionPractice chapterId={data.id} />}
              <section id="exercices-libres" aria-label="Exercices en accès libre" className="cahier-exercise-list">
                {data.exercises.length === 0 && <p>Aucun exercice n’est disponible pour ce chapitre.</p>}
                {data.exercises.map((exercise, index) => (
                  <article className="cahier-exercise" key={exercise.id}>
                    <div className="cahier-paper">
                      <h2><span>EXERCICE {String(index + 1).padStart(2, '0')}</span></h2>
                      <LessonContent body={exercise.statement} />
                      {exercise.options?.length > 0 && <ul className="seconde-preview-options" aria-label="Réponses proposées">
                        {exercise.options.map((option, i) => <li key={i}><LessonContent body={option} /></li>)}
                      </ul>}
                      <FunctionGraph diagram={exercise.diagram} />
                      <ExerciseVisual statement={exercise.statement} diagram={exercise.diagram} />
                      <ChapterCourseReminder chapterId={data.id} statement={exercise.statement} diagram={exercise.diagram} reminder={exercise.course_reminder} />
                    </div>
                    <div className="cahier-disclosures">
                      {SHOW_EXERCISE_HINTS && exercise.hint && (
                        <details className="cahier-disclosure">
                          <summary>Voir un indice</summary>
                          <div className="cahier-disclosure-content"><LessonContent body={exercise.hint} /></div>
                        </details>
                      )}
                      <details id={index === 0 ? "premier-corrige" : undefined} className="cahier-disclosure cahier-disclosure-primary">
                        <summary>Voir la correction</summary>
                        <div className="cahier-disclosure-content">
                          <FunctionGraph diagram={exercise.diagram} showReading />
                          <ExerciseVisual statement={exercise.statement} correction />
                          <CorrectionContent body={exercise.correction} steps={exercise.steps} />
                        </div>
                      </details>
                    </div>
                  </article>
                ))}
              </section>
              <section className="cahier-account">
                <h2>Besoin de revoir le cours ?</h2>
                <div className="cahier-actions">
                  <Link className="cahier-text-link" to={`/decouvrir/cours/${data.id}`}>Voir le cours <ArrowRight size={17} aria-hidden="true" /></Link>
                  <Link className="cahier-text-link" to="/inscription">Garder ma progression</Link>
                </div>
              </section>
            </>
          )}
      </main>
      <PublicFooter showFeedback />
    </div>
  );
}
