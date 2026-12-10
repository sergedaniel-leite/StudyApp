import ShareChapterButton from '../components/ShareChapterButton';
import React, { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, CheckCircle2, ChevronDown, Lightbulb, RotateCcw, Sparkles } from 'lucide-react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { api } from '../api';
import { SHOW_EXERCISE_HINTS } from '../exerciseFlags';
import { RichText } from '../components/RichContent';
import CorrectionContent from '../components/CorrectionContent';
import ExerciseVisual from '../components/ExerciseVisual';
import FunctionGraph from '../components/FunctionGraph';
import ChapterCourseReminder from '../components/ChapterCourseReminder';
import AnswerCompanion from '../components/AnswerCompanion';

export default function Exercise() {
  const { id } = useParams();
  const location = useLocation();
  const fromSession = new URLSearchParams(location.search).get('from') === 'seance';
  return <ExerciseAttempt key={`${id}:${fromSession}`} id={id} fromSession={fromSession} />;
}

function ExerciseAttempt({ id, fromSession }) {
  const sessionQuery = fromSession ? '?from=seance' : '';
  const [data, setData] = useState(null);
  const [session, setSession] = useState(null);
  const [answer, setAnswer] = useState('');
  const [hintsShown, setHintsShown] = useState(0);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState(null);
  const [sessionUnavailable, setSessionUnavailable] = useState(false);
  const answerForm = useRef(null);
  const sending = useRef(false);

  useEffect(() => {
    let active = true;
    setData(null); setSession(null); setAnswer(''); setHintsShown(0); setError('');
    api(`/exercises/${id}`).then((response) => { if (active) setData(response); }).catch((err) => { if (active) setError(err.message); });
    if (fromSession) api('/daily-session').then((response) => { if (active) setSession(response); }).catch(() => { if (active) setSessionUnavailable(true); });
    return () => { active = false; };
  }, [id, fromSession]);

  if (!data && !error) return <div className="loader-page"><div className="loader" /></div>;
  if (!data) return <div className="alert error">{error}</div>;

  const sessionIndex = session?.exercises.findIndex((exercise) => exercise.id === data.id) ?? -1;
  const ordinal = fromSession && sessionIndex >= 0 ? sessionIndex + 1 : data.sequence_number;
  const total = fromSession && session?.total ? session.total : data.sequence_total;
  const progress = Math.round(((ordinal - 1) / Math.max(1, total)) * 100);
  const upcoming = fromSession
    ? session?.exercises.find((exercise) => !exercise.completed && exercise.id !== data.id)?.id
    : data.next_exercise_id;
  const onward = upcoming ? `/exercice/${upcoming}${sessionQuery}`
    : fromSession ? (sessionUnavailable ? '/seance' : '/seance/bilan') : `/chapitre/${data.chapter_id}#exercices`;
  const onwardLabel = upcoming ? 'Exercice suivant' : fromSession
    ? (sessionUnavailable ? 'Retour à la séance' : 'Voir mon bilan') : 'Retour au chapitre';
  const canContinue = !fromSession || session || sessionUnavailable;
  const retry = () => {
    setResult(null);
    setAnswer('');
    setError('');
    requestAnimationFrame(() => answerForm.current?.querySelector('input')?.focus({ preventScroll: true }));
  };

  const submit = async (event) => {
    event.preventDefault();
    if (!answer.trim() || sending.current || result) return;
    sending.current = true;
    setBusy(true); setError('');
    try {
      const response = await api(`/exercises/${id}/answer`, { method: 'POST', body: JSON.stringify({ answer }) });
      setResult(response);
    } catch (err) { setError(err.message); } finally { sending.current = false; setBusy(false); }
  };

  return (
    <div className="exercise-page v9-workspace">
      <Link className="back" to={fromSession ? '/seance' : `/chapitre/${data.chapter_id}#exercices`}>
        <ArrowLeft size={17} /> {fromSession ? 'Retour à la séance' : 'Retour au chapitre'}
      </Link>
      <div className="v9-run-progress" aria-label={`Exercice ${ordinal} sur ${total}`}>
        <div><strong>Exercice {ordinal} / {total}</strong><span>{fromSession ? 'Séance du jour' : 'Progression dans le chapitre'}</span></div>
        <div className="bar"><span style={{ width: `${progress}%` }} /></div>
      </div>
      <div className="exercise-shell">
        {fromSession && <div className="session-context"><Sparkles size={15} /> Ta séance du jour</div>}
        <div className="exercise-meta"><span>Exercice {ordinal}</span><span>{['Facile', 'Intermédiaire', 'Difficile'][data.difficulty - 1]}</span><span>{data.points} POINTS</span></div>
        <div className="share-chapter-heading exercise-share-heading">
          <h1><RichText text={data.title.replace(/^Exercice \d+\s*[—·-]\s*/, '') || `Exercice ${ordinal}`} /></h1>
          {!fromSession && <ShareChapterButton chapterId={data.chapter_id} kind="exercises" />}
        </div>
        <div className="v9-statement"><RichText text={data.statement} /><ExerciseVisual statement={data.statement} diagram={data.diagram} /></div>
        <FunctionGraph diagram={data.diagram} />
        <ChapterCourseReminder chapterId={data.chapter_id} statement={data.statement} diagram={data.diagram} reminder={data.course_reminder} />

        <form ref={answerForm} onSubmit={submit}>
          {data.exercise_type === 'mcq' ? (
            <fieldset className="v9-fieldset" disabled={busy || !!result}><legend>Choisis une réponse</legend>
              <div className="options">
                {data.options.map((option, index) => (
                  <label className={`option ${answer === option ? 'selected' : ''}`} key={`${index}-${option}`}>
                    <input type="radio" name="answer" value={option} checked={answer === option} onChange={() => setAnswer(option)} />
                    <span><RichText text={option} /></span>
                  </label>
                ))}
              </div>
            </fieldset>
          ) : (
            <label className="answer-label">Ta réponse
              <input className="big-input" readOnly={busy || !!result} value={answer} onChange={(event) => setAnswer(event.target.value)} placeholder="Entre la valeur demandée…" autoComplete="off" />
            </label>
          )}

          {error && <div className="alert error" role="alert">{error}</div>}
          {!result && <div className="exercise-answer-controls">
            <button className="primary answer-button v9-submit" disabled={busy || !answer.trim()}>
              {busy ? 'Vérification…' : <>Vérifier ma réponse <ArrowRight size={18} /></>}
            </button>
            <AnswerCompanion />
          </div>}
          <div className="exercise-answer-status" role="status" aria-atomic="true">
            {result && <div className={`exercise-answer-result ${result.is_correct ? 'is-correct' : 'is-incorrect'}`}>
              {result.is_correct ? <CheckCircle2 size={20} aria-hidden="true" /> : <Lightbulb size={20} aria-hidden="true" />}
              <div><strong>{result.is_correct ? 'Bonne réponse !' : 'Pas encore'}</strong>
                {!result.is_correct && <p>Tu peux réessayer ou regarder la méthode.</p>}</div>
              <AnswerCompanion mood={result.is_correct ? 'success' : 'encourage'} />
            </div>}
          </div>
          {result && <div className="exercise-inline-actions">
            {!result.is_correct && <button type="button" className="secondary" onClick={retry}><RotateCcw size={17} aria-hidden="true" /> Réessayer</button>}
            {result.is_correct && canContinue && <Link className="primary" to={onward}>{onwardLabel} <ArrowRight size={17} aria-hidden="true" /></Link>}
          </div>}
          {SHOW_EXERCISE_HINTS && data.hints?.length > 0 && <div className="v9-hint-panel">
            {hintsShown > 0 && <div className="v9-hint-header"><Lightbulb size={18} /><strong>Indices</strong><span>{hintsShown}/{data.hints.length}</span></div>}
            {(data.hints || []).slice(0, hintsShown).map((hint, index) => (
              <p key={index} className="v9-hint"><b>Étape {index + 1}.</b> <RichText text={hint} /></p>
            ))}
            {hintsShown < (data.hints?.length || 0) && (
              <button type="button" className="v9-hint-reveal" onClick={() => setHintsShown((count) => count + 1)}>
                {hintsShown ? 'Voir l’indice suivant' : 'Voir un indice'} <ChevronDown size={15} />
              </button>
            )}
          </div>}
        </form>
        {result && <details className="exercise-inline-correction">
          <summary>Voir la correction</summary>
          <div className="exercise-inline-solution">
            <p><strong>Réponse attendue :</strong> <RichText text={result.correct_answer} /></p>
            <FunctionGraph diagram={data.diagram} showReading />
            <ExerciseVisual statement={data.statement} correction />
            <CorrectionContent body={result.correction} steps={result.steps} />
            {result.method && <aside className="v9-method"><Sparkles size={20} aria-hidden="true" />
              <div><strong>Méthode à retenir</strong><p><RichText text={result.method} /></p></div>
            </aside>}
            {!result.is_correct && canContinue && <div className="exercise-inline-actions">
              <Link className="secondary" to={onward}>{onwardLabel} <ArrowRight size={17} aria-hidden="true" /></Link>
            </div>}
          </div>
        </details>}
      </div>
    </div>
  );
}
