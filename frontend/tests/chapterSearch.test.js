import test from 'node:test';
import assert from 'node:assert/strict';
import { prepareChapterCatalog, searchChapters } from '../src/chapterSearch.js';

const subject = (slug, name, chapters) => ({ slug, name, chapters });
const chapter = (id, title, level, flags = {}) => ({ id, title, level, lesson_count: 1, exercise_count: 1, ...flags });
const data = prepareChapterCatalog([
  subject('mathematiques', 'Mathématiques', [
    chapter(35, 'Théorème de Pythagore', '3e'),
    chapter(34, 'Théorème de Pythagore', '4e'),
    chapter(11, 'Fractions', '6e'),
    chapter(12, 'Fractions et proportionnalité', '5e'),
    chapter(14, 'Fonctions linéaires', '3e'),
    chapter(13, 'Fractions', '4e', { lesson_count: 0, exercise_count: 0 }),
  ]),
  subject('physique-chimie', 'Physique-Chimie', [
    chapter(69, 'Mélanges homogènes et hétérogènes', '6e'),
    chapter(129, 'Signaux sonores', '2nde', { exercise_count: 0 }),
  ]),
]);
const ids = (query) => searchChapters(data, query).map((result) => result.id);

test('finds Pythagore by title, partial spelling, typo and transposition', () => {
  for (const q of ['Pythagore', 'pytha', 'Pithagore', 'pythgaore']) assert.deepEqual(ids(q), [34, 35]);
});
test('folds accents and handles French class names and common filler words', () => {
  assert.deepEqual(ids('cours mélanges en 6ème'), [69]);
  assert.deepEqual(ids('melanges'), [69]);
  assert.deepEqual(ids('exercices Pithagore quatrième'), [34]);
  assert.deepEqual(ids('son 2de'), [129]);
});
test('keeps levels and subjects distinct and ignores unpublished empty chapters', () => {
  assert.deepEqual(ids('maths fractions'), [11, 12]);
  assert.deepEqual(ids('physique 6e'), [69]);
  assert.deepEqual(ids('fractions 4e'), []);
});
test('ranks title matches before loose matches and produces no guess on unrelated requests', () => {
  assert.deepEqual(ids('fractions'), [11, 12]);
  assert.deepEqual(ids('astronomie chaussons'), []);
  assert.deepEqual(ids(''), []);
  assert.deepEqual(ids('cours'), []);
});
