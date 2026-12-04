import React, { useState } from 'react';
import { ArrowDown, CheckCircle2 } from 'lucide-react';
import { Formula } from './RichContent';
import CorrectionContent from './CorrectionContent';
import AnswerCompanion from './AnswerCompanion';
import ChapterCourseReminder from './ChapterCourseReminder';
import { checkFractionAnswer } from '../fractionPractice';
import { SHOW_EXERCISE_HINTS } from '../exerciseFlags';

const feedbackMessages = {
  format: 'Écris ta réponse sous la forme d’une fraction, comme 1/2.',
  zero: 'Le dénominateur ne peut pas être zéro.',
  retry: SHOW_EXERCISE_HINTS ? 'Pas encore. Tu peux modifier ta réponse ou ouvrir un indice.' : 'Pas encore. Tu peux modifier ta réponse ou consulter le rappel de cours.',
  correct: 'Bravo, ta réponse est juste !',
};

export default function PublicFractionPractice({ chapterId }) {
  const [answer, setAnswer] = useState('');
  const [result, setResult] = useState(null);
  const [showMethod, setShowMethod] = useState(false);

  const submit = (event) => {
    event.preventDefault();
    setResult(checkFractionAnswer(answer));
    setShowMethod(false);
  };
  const error = result === 'format' || result === 'zero';
  return <section id="exercice-interactif" className="fraction-practice" aria-labelledby="fraction-practice-title">
    <p className="eyebrow">À TOI DE JOUER · SANS COMPTE</p>
    <h2 id="fraction-practice-title">Entraîne-toi sur les fractions</h2>
    <p>Calcule cette somme et donne le résultat sous forme de fraction.</p>
    <div role="math" aria-label="Trois quarts plus un sixième"><Formula value={String.raw`\frac{3}{4} + \frac{1}{6}`} /></div>
    <ChapterCourseReminder chapterId={chapterId} statement="Additionner deux fractions" />
    <form onSubmit={submit}>
      <label htmlFor="fraction-response">Ta réponse</label>
      <div className="fraction-practice-controls">
        <input id="fraction-response" type="text" value={answer} maxLength={24}
          autoComplete="off" autoCapitalize="none" spellCheck={false} placeholder="Ex. : 1/2"
          aria-invalid={error || undefined} aria-describedby="fraction-feedback"
          onChange={(event) => { setAnswer(event.target.value); setResult(null); setShowMethod(false); }} />
        <button className="primary" type="submit">Vérifier ma réponse</button>
      </div>
    </form>
    <div id="fraction-feedback" className={`fraction-feedback is-${result || 'idle'}`} role="status" aria-atomic="true">
      {result === 'correct' && <CheckCircle2 size={18} aria-hidden="true" />}
      {result && <span>{feedbackMessages[result]}</span>}
      {(result === 'correct' || result === 'retry') && <AnswerCompanion mood={result === 'correct' ? 'success' : 'encourage'} />}
    </div>
    {result === 'correct' ? <div className="fraction-practice-next">
      <button className="secondary" type="button" aria-expanded={showMethod} aria-controls="fraction-method"
        onClick={() => setShowMethod((value) => !value)}>{showMethod ? 'Masquer la méthode' : 'Voir la méthode'}</button>
      <a className="cahier-text-link" href="#exercices-libres">Exercice suivant <ArrowDown size={16} aria-hidden="true" /></a>
    </div> : SHOW_EXERCISE_HINTS && <details className="cahier-disclosure">
      <summary>Voir un indice pour cet exercice</summary>
      <p>Quel est le plus petit nombre divisible à la fois par 4 et par 6 ? Réécris les deux fractions avec ce dénominateur.</p>
    </details>}
    <div className="fraction-method" id="fraction-method" hidden={!showMethod}>
      <CorrectionContent steps={[
        'On choisit 12 comme dénominateur commun de 4 et 6.',
        String.raw`On réécrit les fractions : \(\frac{3}{4}=\frac{9}{12}\) et \(\frac{1}{6}=\frac{2}{12}\).`,
        String.raw`On additionne les numérateurs : \(\frac{9}{12}+\frac{2}{12}=\frac{11}{12}\).`,
      ]} />
    </div>
  </section>;
}
