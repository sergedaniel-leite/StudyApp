import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { electricityCourseFigure, electricityExerciseFigure } from '../src/electricityVisuals.js';

const { chapters } = JSON.parse(readFileSync(new URL('../../backend/content/4e_2026_v10_5_refresh.json', import.meta.url), 'utf8'));
const circuits = chapters.find(c => c.title === 'Circuits électriques et sécurité');
const measurements = chapters.find(c => c.title === 'Tension et intensité électrique');
const course = c => ({ ...c, subject: { slug: c.subject } });

test('the three course figures match the authored fourth-year physics lessons only', () => {
  assert.deepEqual(circuits.lessons.map(l => electricityCourseFigure(course(circuits), l.title)), [null, 'series', 'parallel']);
  assert.deepEqual(measurements.lessons.map(l => electricityCourseFigure(course(measurements), l.title)), ['meters', null, null]);
  assert.equal(electricityCourseFigure({ ...course(circuits), level: '3e' }, circuits.lessons[1].title), null);
  assert.equal(electricityCourseFigure({ ...course(circuits), subject: { slug: 'mathematiques' } }, circuits.lessons[1].title), null);
});

test('each exercise figure matches an exercise in the public selection with a separate solution', () => {
  assert.deepEqual(circuits.exercises.slice(0, 5).map(e => electricityExerciseFigure(e.statement)), [null, 'identify', null, null, null]);
  assert.deepEqual(measurements.exercises.slice(0, 5).map(e => electricityExerciseFigure(e.statement)), [null, null, 'terminals', null, 'voltages']);
  assert.equal(electricityExerciseFigure(measurements.exercises[2].statement, true), 'voltmeter');
  assert.equal(electricityExerciseFigure(measurements.exercises[4].statement, true), 'voltagesSolution');
  assert.equal(electricityExerciseFigure(measurements.exercises[4].statement.replace('6 V', '9 V')), null);
});

test('electricity diagrams extend from sixth-year switches through third-year Ohm’s law', () => {
  const fixtures = {
    '6e': {'Premiers circuits électriques': ['closedSwitch', 'openSwitch', null]},
    '5e': {'Circuits en série et dérivation': [null, 'series', 'parallel'], 'Mesurer la tension et l’intensité': ['ammeter', 'voltmeter', null]},
    '3e': {'Circuits électriques : tension et intensité': ['meters', 'series', 'parallel'], 'Loi d’Ohm et puissance électrique': [null, 'ohmCourse', null]},
  };
  const expectedPrompts = {
    'Premiers circuits électriques': [null, 'switchExercise', null, null, null],
    'Circuits en série et dérivation': ['identify', null, 'identifyParallel', 'branchExercise', null],
    'Mesurer la tension et l’intensité': [null, null, null, 'terminals', null],
    'Loi d’Ohm et puissance électrique': [null, null, 'ohmExercise', null, null],
    'Circuits électriques : tension et intensité': [null, null, null, null, null],
  };
  for (const [level, selected] of Object.entries(fixtures)) {
    const { chapters } = JSON.parse(readFileSync(new URL(`../../backend/content/${level}_2026_v10_5_refresh.json`, import.meta.url), 'utf8'));
    for (const [title, kinds] of Object.entries(selected)) {
      const c = chapters.find(c => c.title === title && c.subject === 'physique-chimie');
      assert.deepEqual(c.lessons.map(l => electricityCourseFigure(course(c), l.title)), kinds);
      assert.deepEqual(c.exercises.slice(0, 5).map(e => electricityExerciseFigure(e.statement)), expectedPrompts[title]);
    }
  }
  assert.equal(electricityExerciseFigure('R=20 Ω, I=0,5 A. U en V ?', true), 'ohmSolution');
  assert.equal(electricityExerciseFigure('R=20 Ω, I=0,25 A. U en V ?'), null);
});
