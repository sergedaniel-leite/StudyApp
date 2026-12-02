import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { api } from '../api';
import { setPageSeo } from '../seo';
import CahierHeader from '../components/CahierHeader';
import PublicFooter from '../components/PublicFooter';
import { LessonContent } from '../components/RichContent';

export default function PublicExercisesChapter() {
  const { id } = useParams();
  const [result, setResult] = useState(null);

  useEffect(() => {
    let current = true;
    api(`/public/exercises/${id}`).then((chapter) => {
      if (!current) return;
      setResult({ id, chapter });
      setPageSeo({
        title: `${chapter.title} ${chapter.level} : exercices corrigés gratuits | ExoDéclic`,
        description: `Exercices corrigés gratuits sur ${chapter.title} en ${chapter.level}. Entraîne-toi en ${chapter.subject.name} avec ExoDéclic.`,
        pathname: `/decouvrir/exercices/${id}`,
      });
    }).catch(() => { if (current) setResult({ id, error: true }); });
    return () => { current = false; };
  }, [id]);

  const data = result?.id === id ? result.chapter : null;
  const error = result?.id === id && result.error;

  return (
    <div className="public-page cahier">
      <CahierHeader />
      <main className="cahier-main">
        <Link className="cahier-text-link" to="/decouvrir/exercices"><ArrowLeft size={17} aria-hidden="true" /> Tous les exercices</Link>
        {error ? <p role="status">Ce chapitre ne se charge pas. Réessaie ou choisis un autre chapitre.</p>
          : !data ? <p role="status">Chargement des exercices…</p> : (
            <>
              <header className="cahier-exercise-intro">
                <p className="cahier-eyebrow">{data.subject.name} / {data.level}</p>
                <h1><span className="cahier-highlight">{data.title}</span></h1>
                <p className="cahier-lead">{data.summary}</p>
                <p className="cahier-exercise-count">{data.exercises.length} / {data.exercise_count} en accès libre</p>
              </header>
              <section aria-label="Exercices en accès libre" className="cahier-exercise-list">
                {data.exercises.length === 0 && <p>Aucun exercice n’est disponible pour ce chapitre.</p>}
                {data.exercises.map((exercise, index) => (
                  <article className="cahier-exercise" key={exercise.id}>
                    <div className="cahier-paper">
                      <h2><span>EXERCICE {String(index + 1).padStart(2, '0')}</span></h2>
                      <LessonContent body={exercise.statement} />
                    </div>
                    <div className="cahier-disclosures">
                      {exercise.hint && (
                        <details className="cahier-disclosure">
                          <summary>Voir un indice</summary>
                          <div className="cahier-disclosure-content"><LessonContent body={exercise.hint} /></div>
                        </details>
                      )}
                      <details className="cahier-disclosure cahier-disclosure-primary">
                        <summary>Voir la correction</summary>
                        <div className="cahier-disclosure-content"><LessonContent body={exercise.correction} /></div>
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
      <PublicFooter />
    </div>
  );
}
