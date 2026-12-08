import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { opticsCourseFigure, opticsExerciseFigure } from '../src/opticsVisuals.js';

function getChapter(pack, title) {
  const chapters = JSON.parse(readFileSync(new URL('../../backend/content/' + pack + '.json', import.meta.url))).chapters;
  const chapter = chapters.find((item) => item.title === title && item.subject === 'physique-chimie');
  assert.ok(chapter, title);
  return { ...chapter, subject: { slug: chapter.subject } };
}

test('maps five concept lessons using exact subject, class, chapter and lesson', () => {
  const matches = [
    ['6e_2026_v10_5_refresh', 'Lumière, ombres et sources', ['shadow']],
    ['5e_2026_v10_5_refresh', 'Propagation de la lumière', ['shadow']],
    ['4e_2026_v10_5_refresh', 'Lumière et propagation', ['shadowComparison']],
    ['seconde_physique', 'Lumière, réfraction et images', ['refraction', 'lensImage']],
  ];
  for (const [pack, title, figures] of matches) {
    const chapter = getChapter(pack, title);
    assert.deepEqual(chapter.lessons.map(({ title }) => opticsCourseFigure(chapter, title)).filter(Boolean), figures);
    assert.equal(opticsCourseFigure({ ...chapter, subject: { slug: 'mathematiques' } }, chapter.lessons[0].title), null);
  }
  assert.equal(opticsCourseFigure(null, 'Ombre'), null);
});

test('maps intended optics prompts and uses separate correction illustrations', () => {
  const packs = [
    ['6e_2026_v10_5_refresh', 'Lumière, ombres et sources', [[3, 'materialQuestion', 'shadow'], [6, 'shadowQuestion', 'shadow']]],
    ['5e_2026_v10_5_refresh', 'Propagation de la lumière', [[5, 'poleQuestion', 'poleShadow']]],
    ['4e_2026_v10_5_refresh', 'Lumière et propagation', [[4, 'materialQuestion', 'shadow'], [8, 'shadowComparisonQuestion', 'shadowComparison']]],
    ['seconde_physique', 'Lumière, réfraction et images', [[2, 'reflectionQuestion', 'reflection'], [4, 'refractionQuestion', 'refraction'], [6, 'lensQuestion', 'lens']]],
  ];
  for (const [pack, title, expected] of packs) {
    const chapter = getChapter(pack, title);
    const matches = chapter.exercises.map(({ statement }, i) => [i + 1, opticsExerciseFigure(statement), opticsExerciseFigure(statement, true)]).filter(([, prompt]) => prompt);
    assert.deepEqual(matches, expected);
  }
});

test('does not replace authored diagrams or label a different angle', () => {
  const chapter = getChapter('seconde_physique', 'Lumière, réfraction et images');
  const authored = chapter.exercises.filter((exercise) => exercise.diagram);
  assert.ok(authored.length > 0);
  for (const exercise of authored) assert.equal(opticsExerciseFigure(exercise.statement), null);
  const statement = chapter.exercises[1].statement;
  assert.equal(opticsExerciseFigure(statement.replace('37°', '42°')), null);
  assert.equal(opticsExerciseFigure('  ' + statement.replace(' ray', '\n ray') + '  '), 'reflectionQuestion');
});

