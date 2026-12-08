import test from 'node:test';
import assert from 'node:assert/strict';
import { project, solidLessonKind, solids } from '../src/solidCourse.js';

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
