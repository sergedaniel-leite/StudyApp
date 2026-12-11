import React from 'react';
import { electricityCourseFigure } from '../electricityVisuals';
import { opticsCourseFigure } from '../opticsVisuals';
import ElectricityFigure from './ElectricityFigure';
import OpticsFigure from './OpticsFigure';
import SolidCourseFigure from './SolidCourseFigure';
import { solidLessonKind } from '../solidCourse';
import { LessonContent } from './RichContent';
import { courseLessonBlocks, parseLessonBlocks } from '../contentFormat';
import CollegeCourseVisuals from './CollegeCourseVisuals';
import CollegeScienceFigures from './CollegeScienceFigures';
import LyceeCourseVisuals from './LyceeCourseVisuals';
import TerminaleCourseFigures from './TerminaleCourseFigures';
import { DilutionSeconde, ResistorSeconde } from './SecondeCourseFigures';
import { ScreenWaves, DopplerFronts } from './WaveLessonFigures';
import { Titration, HalfLife, WaveSpacing, SourceVoltage, Telescope, Dispersion } from './LyceeScienceFigures';
import SpaceLinesLessonFigure from './SpaceLinesLessonFigure';
import MoleculeLessonFigure from './MoleculeLessonFigure';
import { FunctionReadingLessonFigure, SoundReadingLessonFigure } from './CourseReadingGraphs';

import ProportionalityLessonTable from "./ProportionalityLessonTable";
import { IsometriesLessonFigure, HomothetyLessonFigure } from "./TransformationLessonFigures";

import { AtomStructureFigure, IonChargeFigure, MoleculeReadingFigure } from "./AtomesLessonFigures";

import ReactionInventoryFigure from './ReactionInventoryFigure';
import { AcidityScaleFigure, MotionPositionsFigure } from './PcAcidesMouvementFigures';

import { BalancedForcesLessonFigure, UniverseDistancesLessonFigure } from "./ForcesUniversLessonFigures";

import { EnergyBalance3eFigure, SignalPeriod3eFigure } from "./EnergySignals3eFigures";

const learningFigures = [
  ['2nde', 'Corps purs, mélanges et solutions aqueuses', 'Préparer et doser une solution', DilutionSeconde],
  ['2nde', 'Circuits électriques et capteurs', 'Loi d’Ohm et capteurs', ResistorSeconde],
  ['tle', 'Lunette astronomique et photons', 'Former et observer une image à l’infini', Telescope],
  ['2nde', 'Mesures, unités et incertitudes', 'Moyenne, dispersion et incertitude', Dispersion],
  ['tle', 'Acides, bases et analyses', 'Analyser par spectre, conductivité ou titrage', Titration],
  ['tle', 'Cinétique chimique et radioactivité', 'Décroissance radioactive', HalfLife],
  ['1re', 'Ondes mécaniques progressives', 'Période et longueur d’onde', WaveSpacing],
  ['1re', 'Énergie électrique et sources réelles', 'Source réelle de tension', SourceVoltage],
  ['tle', 'Diffraction, interférences et effet Doppler', 'Ouverture et superposition', ScreenWaves],
  ['tle', 'Diffraction, interférences et effet Doppler', 'Décalage Doppler et niveau sonore', DopplerFronts],
  ['3e', 'Énergie, puissance et conversions', 'Conservation', EnergyBalance3eFigure],
  ['3e', 'Signaux sonores et lumineux', 'Signal', SignalPeriod3eFigure],
  ["3e", "Forces, poids et gravitation", "Équilibre", BalancedForcesLessonFigure],
  ["3e", "Univers, gravitation et ordres de grandeur", "Distances", UniverseDistancesLessonFigure],
  ['3e', 'Transformations chimiques et conservation', 'Équation', ReactionInventoryFigure],
  ['3e', 'Acides, bases et pH', 'Échelle', AcidityScaleFigure],
  ['3e', 'Mouvement et vitesse', 'Évolution', MotionPositionsFigure],
  ["3e", "Atomes, ions et molécules", "Atome", AtomStructureFigure],
  ["3e", "Atomes, ions et molécules", "Ions", IonChargeFigure],
  ["3e", "Atomes, ions et molécules", "Molécules", MoleculeReadingFigure],
  ["3e", "Transformations et homothéties", "Isométries", IsometriesLessonFigure],
  ["3e", "Transformations et homothéties", "Homothétie", HomothetyLessonFigure],
  ["3e", "Proportionnalité, pourcentages et vitesses", "Compléter un tableau", ProportionalityLessonTable],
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
  // The new Ohm figure incorporates the same circuit next to its graph.
  const replacesElectricityFigure = chapter?.level === '3e'
    && chapter?.title === 'Loi d’Ohm et puissance électrique'
    && lesson.title === "Loi d'Ohm";
  const figure = <>
    {!replacesElectricityFigure && <LessonFigure chapter={chapter} lessonTitle={lesson.title} />}
    <CollegeCourseVisuals chapter={chapter} lessonTitle={lesson.title} />
    <CollegeScienceFigures chapter={chapter} lessonTitle={lesson.title} />
    <LyceeCourseVisuals chapter={chapter} lessonTitle={lesson.title} />
    <TerminaleCourseFigures chapter={chapter} lessonTitle={lesson.title} />
  </>;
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
  return <LessonContent blocks={courseLessonBlocks(parseLessonBlocks(lesson.body))} afterFirstBlock={figure} />;
}
