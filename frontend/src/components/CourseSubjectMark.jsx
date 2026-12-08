import React from 'react';
import SubjectGlyph from './SubjectGlyph';
import { levelLabel, trackLabel } from '../schoolLevels';
import './CourseSubjectMark.css';

export default function CourseSubjectMark({ chapter, accent }) {
  return (
    <span className={accent ? 'subject-pill course-subject-mark' : 'subject-pill'} data-course-subject={accent || undefined}>
      {accent ? <SubjectGlyph subject={accent} size={16} /> : chapter.subject.emoji}
      {' '}{chapter.subject.name}{accent ? ' · ' : ' • '}{levelLabel(chapter.level)}
      {chapter.track ? ' · ' + trackLabel(chapter.track) : ''}
    </span>
  );
}
