import test from 'node:test';
import assert from 'node:assert/strict';
import { makeSection, project, sectionModes, sectionRanges, solidLessonKind, solids } from '../src/solidCourse.js';

test('3e only, Volumes and Sections with typographic title variants', () => {
  const ch = {level:'3e',title:'Géométrie dans l’espace'};
  assert.equal(solidLessonKind(ch,'Volumes'),'volumes');
  assert.equal(solidLessonKind(ch,'Sections'),'section');
  assert.equal(solidLessonKind(ch,'Unités'),null);
  assert.equal(solidLessonKind({...ch,level:'4e'},'Volumes'),null);
  assert.equal(solidLessonKind({...ch,title:'Pythagore'},'Volumes'),null);
});
test('dimension labels match the edges, radii and altitudes drawn in 3D', () => {
  for (const solid of Object.values(solids)) {
    for (const {a,b,text} of solid.dimensions) {
      assert.equal(Math.hypot(...a.map((v,i)=>v-b[i])), Number(text.match(/(\d+) cm/)[1]), solid.name);
    }
  }
});
test('rotating a 3D point changes its projection; center is stable', () => {
  assert.notDeepEqual(project([2,0,1],0,0,25),project([2,0,1],1,.6,25));
  assert.deepEqual(project([0,0,0],1,.6,25),[180,135,0]);
});

test('all six volume choices have a single symbolic formula and worked volume', () => {
  const volumeSolids = Object.values(solids);
  assert.equal(volumeSolids.length, 6);
  assert.equal(new Set(volumeSolids.map(solid => solid.formula)).size, 6);
  assert.ok(volumeSolids.every(solid => solid.formula.startsWith('V = ') && solid.calculation.endsWith('cm³')));
});

test('pavé and cylinder cuts keep their area and dimensions as the plane moves', () => {
  for (const [mode,expected] of [['box', /12 cm²/], ['cylinder', /16π cm²/]]) {
    const low = makeSection(mode, -1.5);
    const high = makeSection(mode, 2);
    assert.deepEqual(high.cut.map(([x, , z]) => [x, z]), low.cut.map(([x, , z]) => [x, z]));
    assert.ok(high.plane.every(([, y]) => y === 2));
    assert.ok(low.cut.every(([, y]) => y === -1.5));
    assert.equal(high.calculation, low.calculation);
    assert.match(high.calculation, expected);
  }
});

test('sphere: center is maximal, symmetric cuts match and both ends are tangent', () => {
  assert.deepEqual(sectionModes, ['cylinder', 'box', 'sphere']);
  const sphere = y => makeSection('sphere', y);
  assert.match(sphere(0).rule, /5 cm/);
  assert.match(sphere(0).calculation, /25π/);
  assert.match(sphere(3).rule, /4 cm/);
  assert.match(sphere(3).calculation, /16π/);
  assert.match(sphere(2.5).rule, /≈ 4,33 cm/);
  assert.equal(sphere(-3).calculation, sphere(3).calculation);
  const end = sectionRanges.sphere;
  assert.deepEqual(sphere(end).tangent, [0, end, 0]);
  assert.deepEqual(sphere(-end).tangent, [0, -end, 0]);
  assert.match(sphere(-end).calculation, /0 cm²/);
});
