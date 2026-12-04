import React from 'react';
import { parseLessonBlocks } from '../contentFormat';
import { formatCorrectionBlock } from '../correctionSteps';
import { LessonContent } from './RichContent';

export default function CorrectionContent({ body }) {
  const blocks = parseLessonBlocks(body).flatMap(formatCorrectionBlock);
  return <div className="correction-content"><LessonContent blocks={blocks} /></div>;
}
