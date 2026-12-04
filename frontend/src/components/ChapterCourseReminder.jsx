import React, { useEffect, useState } from 'react';
import { BookOpen } from 'lucide-react';
import { api } from '../api';
import { parseLessonBlocks } from '../contentFormat';
import { LessonContent } from './RichContent';

// Both the public and signed-in exercise use the same public course material.
// Share pending and recently completed reads across exercises from one chapter.
const courses = new Map();
const ttl = 5 * 60 * 1000;

function loadCourse(chapterId) {
  const cached = courses.get(chapterId);
  if (cached && cached.expiresAt > Date.now()) return cached.promise;
  if (courses.size >= 12) courses.delete(courses.keys().next().value);
  const entry = { expiresAt: Infinity };
  entry.promise = api(`/public/chapters/${chapterId}`).then((course) => {
    entry.expiresAt = Date.now() + ttl;
    return course;
  }).catch((error) => {
    if (courses.get(chapterId) === entry) courses.delete(chapterId);
    throw error;
  });
  courses.set(chapterId, entry);
  return entry.promise;
}

function CourseLesson({ lesson }) {
  // Some older fiches put a fully worked numerical example in a formula block.
  // Show the method first so opening the reminder does not reveal it at once.
  const blocks = parseLessonBlocks(lesson.body);
  const extended = (block) => block.type === 'example' || block.type === 'formula';
  const basics = blocks.filter((block) => !extended(block));
  const supplements = blocks.filter(extended);
  return <section className="chapter-course-lesson">
    <p><strong>{lesson.title}</strong></p>
    <LessonContent blocks={basics} />
    {supplements.length > 0 && <details className="chapter-course-supplements">
      <summary>Formules et exemples</summary>
      <LessonContent blocks={supplements} />
    </details>}
  </section>;
}

function ChapterCourse({ chapterId }) {
  const [result, setResult] = useState(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    loadCourse(chapterId).then((course) => { if (active) setResult({ course }); })
      .catch(() => { if (active) setResult({ error: true }); });
    return () => { active = false; };
  }, [chapterId, attempt]);

  if (!result) return <p role="status">Chargement de la fiche de cours…</p>;
  if (result.error) return <div>
    <p role="status">La fiche de cours ne s’est pas chargée.</p>
    <button className="secondary" type="button" onClick={() => { setResult(null); setAttempt((n) => n + 1); }}>Réessayer</button>
  </div>;

  const { title, summary, lessons } = result.course;
  const fiches = lessons.filter((lesson) => String(lesson.body || '').trim());
  return <>
    <p className="chapter-course-title"><strong>{title}</strong></p>
    {fiches.length ? fiches.map((lesson) => <CourseLesson key={lesson.id} lesson={lesson} />) : <>
      {summary && <p>{summary}</p>}
      <p>La fiche détaillée n’est pas encore disponible pour ce chapitre.</p>
    </>}
  </>;
}

export default function ChapterCourseReminder({ chapterId, children }) {
  const [opened, setOpened] = useState(false);

  return <details className="chapter-course-reminder" onToggle={(event) => setOpened(event.currentTarget.open)}>
    <summary><BookOpen size={18} aria-hidden="true" /> Rappel de cours</summary>
    {opened && <div className="chapter-course-copy">
      {children}
      <ChapterCourse key={chapterId} chapterId={chapterId} />
    </div>}
  </details>;
}
