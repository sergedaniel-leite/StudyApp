import React, { useEffect, useState } from 'react';
import { BookOpen } from 'lucide-react';
import { api } from '../api';
import { courseReminder } from '../courseReminder';
import { RichText } from './RichContent';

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

function ChapterCourse({ chapterId, statement, diagram }) {
  const [result, setResult] = useState(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    loadCourse(chapterId).then((course) => { if (active) setResult({ course }); })
      .catch(() => { if (active) setResult({ error: true }); });
    return () => { active = false; };
  }, [chapterId, attempt]);

  if (!result) return <p role="status">Chargement du rappel…</p>;
  if (result.error) return <div>
    <p role="status">Le rappel ne s’est pas chargé.</p>
    <button className="secondary" type="button" onClick={() => { setResult(null); setAttempt((n) => n + 1); }}>Réessayer</button>
  </div>;

  const lines = courseReminder(result.course, { statement, diagram });
  return lines.length ? lines.map((line) => <p key={line}><RichText text={line} /></p>)
    : <p>Aucun rappel court n’est disponible pour ce chapitre.</p>;
}

export default function ChapterCourseReminder({ chapterId, statement, diagram, reminder }) {
  const [opened, setOpened] = useState(false);

  return <details className="chapter-course-reminder" onToggle={(event) => setOpened(event.currentTarget.open)}>
    <summary><BookOpen size={18} aria-hidden="true" /> Rappel de cours</summary>
    {opened && <div className="chapter-course-copy">
      {reminder ? <p><RichText text={reminder} /></p>
        : <ChapterCourse key={chapterId} chapterId={chapterId} statement={statement} diagram={diagram} />}
    </div>}
  </details>;
}
