import test from 'node:test';
import assert from 'node:assert/strict';
import { exerciseVisual } from '../src/exerciseVisuals.js';

test('a visual matches the authored exercise but not changed measurements', () => {
  const shape = exerciseVisual('  Pavé 2 cm × 3 cm × 4 cm :  volume ? (en cm³)  ');
  assert.deepEqual(shape.edges, ['4 cm', '3 cm', '2 cm']);
  assert.equal(exerciseVisual('Pavé 2 cm × 3 cm × 7 cm : volume ? (en cm³)'), null);
  assert.equal(exerciseVisual('Combien de litres vaut 2 dm³ ?'), null);
});
test('Pythagoras distinguishes a given right angle from the converse', () => {
  assert.equal(exerciseVisual('Un triangle a des côtés 3,4,5 cm. Est-il rectangle ?').right, false);
  assert.deepEqual(exerciseVisual('Triangle rectangle : côtés de l’angle droit 3 cm et 4 cm. Hypoténuse ? (en cm)').labels, ['3 cm', '4 cm', '?']);
});
