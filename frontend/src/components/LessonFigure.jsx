import React from 'react';
import { electricityCourseFigure } from '../electricityVisuals';
import { opticsCourseFigure } from '../opticsVisuals';
import ElectricityFigure from './ElectricityFigure';
import OpticsFigure from './OpticsFigure';
import SolidCourseFigure from './SolidCourseFigure';
import { solidLessonKind } from '../solidCourse';
import { LessonContent } from './RichContent';

export default function LessonFigure({ chapter, lessonTitle }) {
  const electrical = electricityCourseFigure(chapter, lessonTitle);
  if (electrical) return <ElectricityFigure kind={electrical} />;
  const optical = opticsCourseFigure(chapter, lessonTitle);
  return optical ? <OpticsFigure kind={optical} /> : <SolidCourseFigure chapter={chapter} lessonTitle={lessonTitle} />;
}

export function ChapterLessonContent({ chapter, lesson }) {
  const figure = <LessonFigure chapter={chapter} lessonTitle={lesson.title} />;
  if (solidLessonKind(chapter, lesson.title) === 'volumes') {
    // The interactive figure replaces the static formula list and the old
    // fixed cylinder example; each of the six solids has its own worked calculation.
    return <div className="lesson-content">
      <p>Pour calculer un volume, exprime toutes les longueurs dans la même unité.</p>
      {figure}
    </div>;
  }
  return <LessonContent body={lesson.body} afterFirstBlock={figure} />;
}
