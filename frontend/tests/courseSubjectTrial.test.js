import test from 'node:test';
import assert from 'node:assert/strict';
import { courseSubjectTrial } from '../src/courseSubjectTrial.js';

test('only the two approved 5e course pilots receive a subject accent', () => {
  const fractions = { title: 'Additionner des fractions', level: '5e', subject: { slug: 'mathematiques' } };
  const mixtures = { title: 'Séparer les mélanges', level: '5e', subject: { slug: 'physique-chimie' } };
  assert.equal(courseSubjectTrial(fractions), 'mathematiques');
  assert.equal(courseSubjectTrial(mixtures), 'physique-chimie');
  assert.equal(courseSubjectTrial({ ...fractions, level: '4e' }), null);
  assert.equal(courseSubjectTrial({ ...mixtures, title: 'Mélanges homogènes et hétérogènes' }), null);
  assert.equal(courseSubjectTrial({ ...fractions, subject: { slug: 'physique-chimie' } }), null);
});
