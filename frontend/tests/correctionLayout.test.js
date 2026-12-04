import test from 'node:test';
import assert from 'node:assert/strict';
import { parseLessonBlocks } from '../src/contentFormat.js';
import { formatCorrectionBlock } from '../src/correctionSteps.js';

const format = body => parseLessonBlocks(body).flatMap(formatCorrectionBlock);

test('the two equalities in a Pythagoras comparison are stacked', () => {
  assert.deepEqual(format('5²=25 et 3²+4²=25.').map(x => x.content), ['5²=25', '3²+4²=25']);
});
test('a deduction moves to its own line, preserving the connective and root', () => {
  assert.deepEqual(format('10²−6²=64, donc √64=8.').map(x => x.content), ['10²−6²=64', String.raw`Donc \(√64=8\).`]);
});
test('decimal commas, equality chains and explanatory prose are preserved', () => {
  assert.deepEqual(format('x=5/2=2,5.').map(x => x.content), ['x=5/2=2,5']);
  assert.deepEqual(format('Comparer les côtés qui correspondent et vérifier les valeurs.').map(x => x.content),
    ['Comparer les côtés qui correspondent et vérifier les valeurs.']);
  assert.equal(format(String.raw`\(\frac{3}{2}=1,5\) et \(x=3\)`).length, 2);
});
