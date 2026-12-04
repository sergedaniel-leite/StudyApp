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

test('numbering follows the displayed blocks with no empty or duplicate steps', async () => {
  const { numberedCorrectionBlocks } = await import('../src/correctionSteps.js');
  const blocks = numberedCorrectionBlocks('Une ancienne correction', [' ', '3²+4²=25, donc √25=5.', 'La longueur est 5 cm.']);
  assert.deepEqual(blocks.map(x => x.content), ['3²+4²=25', String.raw`Donc \(√25=5\).`, 'La longueur est 5 cm.']);
  assert.deepEqual(numberedCorrectionBlocks(' ', ['', null]), []);
  assert.equal(numberedCorrectionBlocks('Calculer.\n\nComparer.\n\nVérifier.\n\nConclure.').length, 4);
});

test('a short introduction and the calculation it introduces share one number', async () => {
  const { numberedCorrectionSteps } = await import('../src/correctionSteps.js');
  const steps = numberedCorrectionSteps('', ['Choisis le dénominateur commun.', String.raw`Réécris : \(a=1\) et \(b=2\).`, String.raw`Additionne : \(a+b=3\).`]);
  assert.deepEqual(steps.map(step => step.length), [1, 2, 1, 2]);
});
