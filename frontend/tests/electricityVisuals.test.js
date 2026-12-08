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
