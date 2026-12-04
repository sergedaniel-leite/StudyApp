import React from 'react';
import { numberedCorrectionSteps } from '../correctionSteps';
import { LessonContent } from './RichContent';

export default function CorrectionContent({ body, steps }) {
  const blocks = numberedCorrectionSteps(body, steps);
  if (!blocks.length) return null;
  return <ol className="correction-content" role="list" aria-label="Étapes de la correction">
    {blocks.map((step, index) => <li className="correction-step" key={index}>
      <span className="correction-step-number" aria-hidden="true">{index + 1}</span>
      <LessonContent blocks={step} />
    </li>)}
  </ol>;
}
