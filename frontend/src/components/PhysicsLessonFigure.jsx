import React from 'react';
import { electricityCourseFigure } from '../electricityVisuals';
import { opticsCourseFigure } from '../opticsVisuals';
import ElectricityFigure from './ElectricityFigure';
import OpticsFigure from './OpticsFigure';

export default function PhysicsLessonFigure({ chapter, lessonTitle }) {
  const electrical = electricityCourseFigure(chapter, lessonTitle);
  if (electrical) return <ElectricityFigure kind={electrical} />;
  const optical = opticsCourseFigure(chapter, lessonTitle);
  return optical ? <OpticsFigure kind={optical} /> : null;
}
