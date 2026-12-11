import test from 'node:test';
import assert from 'node:assert/strict';
import { getDashboardMission } from '../src/dashboardMission.js';

test('resume card exposes subject and chapter without modifying exercise routing', () => {
  const mission = getDashboardMission({
    total: 3, completed: 1, exercises: [
      { id: 41, completed: true },
      { id: 42, order: 2, title: 'Tension aux bornes', subject: { name: 'Physique-chimie' }, chapter: { title: 'Circuits électriques' } },
    ],
  });
  assert.equal(mission.subject, 'Physique-chimie');
  assert.equal(mission.chapter, 'Circuits électriques');
  assert.equal(mission.url, '/exercice/42?from=seance');
  assert.equal(mission.percent, 33);
});

test('missing metadata and finished sessions retain readable fallbacks', () => {
  const mission = getDashboardMission({ total: 1, exercises: [{ id: 42, order: 1, title: 'Exercice test' }] });
  assert.equal(mission.subject, 'Exercice');
  assert.equal(mission.chapter, 'Ta séance');
  assert.equal(getDashboardMission({ total: 1, completed: 1 }).status, 'complete');
});
