import test from 'node:test';
import assert from 'node:assert/strict';
import { serializeLessonBlocks } from '../src/contentFormat.js';
import { courseReminder } from '../src/courseReminder.js';

const lesson = (title, ...blocks) => ({ title, body: serializeLessonBlocks(blocks) });
const paragraph = content => ({ type: 'paragraph', content });

test('Pythagoras shows the definition and a method without revealing the side name', () => {
  const page = { title: 'Théorème de Pythagore' };
  const definition = courseReminder(page, { statement: 'ABC rectangle en A : quelle est l’hypoténuse ?' });
  assert.equal(definition[0], 'L’hypoténuse est le côté en face de l’angle droit.');
  assert.equal(definition.length, 2);
  assert.match(courseReminder(page, { statement: 'Un triangle a des côtés 3,4,5 cm. Est-il rectangle ?' })[0], /côté le plus long/);
});

test('a volume in cubic decimeters is not necessarily a unit conversion', () => {
  const page = { title: 'Volumes de solides' };
  assert.match(courseReminder(page, { statement: 'Quel est le volume du cube, en dm³ ?' }).join(' '), /arête × arête/);
  assert.match(courseReminder(page, { statement: 'Combien de litres vaut 2 dm³ ?' })[0], /1 dm³ = 1 L/);
});

test('other courses get short paragraphs from the relevant lesson, not its worked examples', () => {
  const page = { title: 'Mouvement', lessons: [
    lesson('Trajectoire', paragraph('La trajectoire correspond à l’ensemble des positions successives d’un objet.')),
    lesson('Vitesse moyenne',
      { type: 'example', content: 'On obtient une vitesse de 25 mètres par seconde.' },
      { type: 'formula', content: 'v = 50 / 2 = 25' },
      paragraph('La vitesse moyenne se calcule en divisant la distance parcourue par la durée. Utilise des unités cohérentes.')),
  ] };
  assert.deepEqual(courseReminder(page, { statement: 'Quelle est la vitesse moyenne ?' }), ['La vitesse moyenne se calcule en divisant la distance parcourue par la durée.', 'Utilise des unités cohérentes.']);
});
