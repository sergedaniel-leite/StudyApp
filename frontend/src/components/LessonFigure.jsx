import React from 'react';
import { electricityCourseFigure } from '../electricityVisuals';
import { opticsCourseFigure } from '../opticsVisuals';
import ElectricityFigure from './ElectricityFigure';
import OpticsFigure from './OpticsFigure';
import SolidCourseFigure from './SolidCourseFigure';
import { solidLessonKind } from '../solidCourse';
import { LessonContent } from './RichContent';
import SpaceLinesLessonFigure from './SpaceLinesLessonFigure';
import MoleculeLessonFigure from './MoleculeLessonFigure';
import { FunctionReadingLessonFigure, SoundReadingLessonFigure } from './CourseReadingGraphs';

const learningFigures = [
  ['3e', 'Fonctions : images et antécédents', 'Tableau et graphique', FunctionReadingLessonFigure],
  ['2nde', 'Sons, fréquence et perception', 'Lire et reconnaître un son', SoundReadingLessonFigure],
  ['1re', 'Structure, polarité et solubilité', 'Lewis, géométrie et polarité', MoleculeLessonFigure],
  ['tle', 'Vecteurs, droites et plans de l’espace', 'Plan et vecteur normal', SpaceLinesLessonFigure],
];

export default function LessonFigure({ chapter, lessonTitle }) {
  const learningFigure = learningFigures.find(([level, title, lesson]) =>
    chapter?.level === level && chapter?.title === title && lessonTitle === lesson);
  if (learningFigure) {
    const Figure = learningFigure[3];
    return <Figure />;
  }
  const electrical = electricityCourseFigure(chapter, lessonTitle);
  if (electrical) return <ElectricityFigure kind={electrical} />;
  const optical = opticsCourseFigure(chapter, lessonTitle);
  return optical ? <OpticsFigure kind={optical} /> : <SolidCourseFigure chapter={chapter} lessonTitle={lessonTitle} />;
}

export function ChapterLessonContent({ chapter, lesson }) {
  const figure = <LessonFigure chapter={chapter} lessonTitle={lesson.title} />;
  const solidKind = solidLessonKind(chapter, lesson.title);
  if (solidKind === 'section') {
    return <div className="lesson-content">
      <p>Une section est la figure obtenue quand on coupe un solide par un plan.</p>
      {figure}
    </div>;
  }
  if (solidKind === 'volumes') {
    // The interactive figure replaces the static formula list and the old
    // fixed cylinder example; each of the six solids has its own worked calculation.
    return <div className="lesson-content">
      <p>Pour calculer un volume, exprime toutes les longueurs dans la même unité.</p>
      {figure}
    </div>;
  }
  return <LessonContent body={lesson.body} afterFirstBlock={figure} />;
}
