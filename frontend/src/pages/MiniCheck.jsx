import React, { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, ClipboardCheck } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { api } from '../api';
import { LessonContent } from '../components/RichContent';
import CorrectionContent from '../components/CorrectionContent';
import './miniCheck.css';

export default function MiniCheck() {
  const { id } = useParams();
  return <MiniCheckSession key={id} id={id} />;
}

function MiniCheckSession({ id }) {
  const [questions, setQuestions] = useState(null);
  const [loadError, setLoadError] = useState(false);
  const [loadVersion, setLoadVersion] = useState(0);
  const [answers, setAnswers] = useState([]);
  const [index, setIndex] = useState(0);
  const [result, setResult] = useState(null);
  const [sending, setSending] = useState(false);
  const [submitError, setSubmitError] = useState(false);
  const heading = useRef(null);
  const busy = useRef(false);

  useEffect(() => {
    let active = true;
    api('/chapters/' + id + '/mini-check').then(({ questions: items }) => {
      if (!active) return;
      setAnswers(items.map(() => ''));
      setQuestions(items);
    }).catch(() => { if (active) setLoadError(true); });
    return () => { active = false; };
  }, [id, loadVersion]);

  useEffect(() => {
    heading.current?.focus();
  }, [questions, index, result]);

  async function next(event) {
    event.preventDefault();
    if (busy.current) return;
    if (index < questions.length - 1) {
      setIndex(index + 1);
      return;
    }
    busy.current = true;
    setSending(true);
    setSubmitError(false);
    try {
      setResult(await api('/chapters/' + id + '/mini-check', {
        method: 'POST', body: JSON.stringify({ answers }),
      }));
    } catch {
      setSubmitError(true);
    } finally {
      busy.current = false;
      setSending(false);
    }
  }

  function restart() {
    setAnswers(questions.map(() => ''));
    setSubmitError(false);
    setIndex(0);
    setResult(null);
  }

  const question = questions?.[index];
  const passed = result?.results.filter(item => item.correct) ?? [];
  const review = result?.results.filter(item => !item.correct) ?? [];
  return (
    <div className="mini-check">
      <Link className="back" to={'/chapitre/' + id}><ArrowLeft size={17} aria-hidden="true" /> Retour au chapitre</Link>
      <header className="mini-check-header">
        <span className="eyebrow">MATHÉMATIQUES · 5e</span>
        <h1>Mini-contrôle : fractions</h1>
        <p>Sans chrono. Les corrections s’affichent à la fin et ce test ne modifie pas ta progression.</p>
      </header>
      {loadError ? (
        <section className="panel mini-check-panel">
          <p role="alert">Le mini-contrôle n’a pas pu se charger.</p>
          <button type="button" className="secondary" onClick={() => { setLoadError(false); setLoadVersion(loadVersion + 1); }}>Réessayer</button>
        </section>
      ) : !questions ? <p role="status">Chargement du mini-contrôle…</p> : result ? (
        <>
          <section className="panel mini-check-panel">
            <h2 tabIndex={-1} ref={heading}><ClipboardCheck size={23} aria-hidden="true" /> Ton bilan : {result.score} sur {questions.length}</h2>
            {passed.length > 0 && <><h3>Réussi dans ce test</h3><ul>{passed.map(item => <li key={item.id}>{item.skill}</li>)}</ul></>}
            {review.length > 0 && <><h3>À retravailler</h3><ul>{review.map(item => <li key={item.id}>{item.skill}</li>)}</ul></>}
            <div className="mini-check-actions">
              <Link className="primary" to={'/chapitre/' + id + '#exercices'}>Reprendre les exercices</Link>
              <button type="button" className="secondary" onClick={restart}>Refaire le mini-contrôle</button>
            </div>
          </section>
          <section className="panel mini-check-panel" aria-label="Corrections du mini-contrôle">
            <h2>Les corrections</h2>
            {result.results.map((item, position) => (
              <details key={item.id} className="mini-check-result">
                <summary>Question {position + 1} · {item.correct ? 'Réussie' : item.answer ? 'À revoir' : 'Sans réponse'}</summary>
                <div className="mini-check-result-content">
                  <LessonContent body={item.statement} />
                  <p>Ta réponse : <strong>{item.answer || 'non renseignée'}</strong></p>
                  <CorrectionContent body={item.correction} steps={item.steps} />
                </div>
              </details>
            ))}
          </section>
        </>
      ) : (
        <section className="panel mini-check-panel">
          <h2 tabIndex={-1} ref={heading}>Question {index + 1} sur {questions.length}</h2>
          <LessonContent body={question.statement} />
          <form onSubmit={next} className="mini-check-form">
            <label htmlFor="mini-check-answer">Ta réponse</label>
            <input id="mini-check-answer" type="text" value={answers[index]} maxLength={120} autoComplete="off"
              aria-describedby="mini-check-format" disabled={sending}
              onChange={event => {
                const value = event.target.value;
                setAnswers(items => items.map((item, position) => position === index ? value : item));
              }} />
            <small id="mini-check-format">Pour une fraction, écris par exemple 2/5.</small>
            {submitError && <p role="alert">Ton bilan n’a pas pu se charger. Tes réponses sont toujours là, tu peux réessayer.</p>}
            <div className="mini-check-actions">
              {index > 0 && <button type="button" className="secondary" disabled={sending} onClick={() => setIndex(index - 1)}>
                <ArrowLeft size={17} aria-hidden="true" /> Précédente
              </button>}
              <button type="submit" className="primary" disabled={sending}>
                {sending ? 'Correction en cours…' : index === questions.length - 1 ? 'Voir mon bilan' : answers[index].trim() ? 'Suivante' : 'Passer la question'}
                <ArrowRight size={17} aria-hidden="true" />
              </button>
            </div>
          </form>
        </section>
      )}
    </div>
  );
}
