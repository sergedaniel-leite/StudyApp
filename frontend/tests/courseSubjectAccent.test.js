import test from 'node:test';
import assert from 'node:assert/strict';
import { courseSubjectAccent } from '../src/courseSubjectAccent.js';

test('course accents are based on the subject and cover every grade', () => {
  for (const level of ['6e', '5e', '4e', '3e', '2nde', '1re', 'tle']) {
    assert.equal(courseSubjectAccent({ title: 'Un cours', level, subject: { slug: 'mathematiques' } }), 'mathematiques');
    assert.equal(courseSubjectAccent({ title: 'Un autre cours', level, subject: { slug: 'physique-chimie' } }), 'physique-chimie');
  }
  assert.equal(courseSubjectAccent({ subject: { slug: 'anglais' } }), null);
  assert.equal(courseSubjectAccent(null), null);
});
