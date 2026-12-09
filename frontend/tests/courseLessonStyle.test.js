import test from 'node:test';
import assert from 'node:assert/strict';
import { courseLessonBlocks, parseLessonBlocks } from '../src/contentFormat.js';

test('remove only duplicated recaps, retaining substantive details and worked examples', () => {
  const paragraph = { type: 'paragraph', content: 'L’intensité se mesure en ampères.' };
  const duplicate = { type: 'note', content: " l'intensité  se mesure en ampères! " };
  const note = { type: 'note', content: 'Convertis les mA en A avant de calculer.' };
  const math = { type: 'formula', content: 'U=RI' };
  const example = { type: 'example', content: '100 Ω × 0,06 A = 6 V' };
  const body = [paragraph, duplicate, math, note, example, note];
  assert.deepEqual(courseLessonBlocks(body), [paragraph, math, { ...note, type: 'paragraph' }, example]);
  assert.equal(note.type, 'note');
});

test('legacy lesson notes remain readable without a stand-alone callout', () => {
  const blocks = parseLessonBlocks('P=m×g. Sur Terre, le poids varie.');
  const result = courseLessonBlocks(blocks);
  assert.ok(result.some(block => block.type === 'paragraph' && block.content.includes('9,8 N/kg')));
  assert.ok(result.every(block => block.type !== 'note'));
});
