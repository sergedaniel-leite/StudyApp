import React from 'react';
import DeclicMascot from './DeclicMascot';

export default function AnswerCompanion({ mood = 'idle' }) {
  // The text beside the mascot already announces the feedback.
  return <div className="answer-companion" aria-hidden="true">
    <DeclicMascot mood={mood} compact inExercise />
  </div>;
}
