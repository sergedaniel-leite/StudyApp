const normalize = (value) => String(value ?? '').normalize('NFD')
  .replace(/\p{Diacritic}/gu, '').replace(/[’‘]/g, "'").trim().toLowerCase();

export function solidLessonKind(chapter, lessonTitle) {
  if (chapter?.level !== '3e' || normalize(chapter?.title) !== "geometrie dans l'espace") return null;
  const title = normalize(lessonTitle);
  return title === 'volumes' ? 'volumes' : title === 'sections' ? 'section' : null;
}

const rings = (r, y, steps = 40) => Array.from({ length: steps }, (_, k) => {
  const a = k / steps * 2 * Math.PI;
  return [r * Math.cos(a), y, r * Math.sin(a)];
});

function cylinder(r, low, high, shade = 'body') {
  const bottom = rings(r, low), top = rings(r, high);
  return [
    ...top.map((p, i) => {
      const j = (i + 1) % top.length;
      return { points: [bottom[i], p, top[j], bottom[j]], tone: i, shade };
    }),
    { points: [...bottom].reverse(), shade, cap: true, tone: 34 },
    { points: top, shade, cap: true, tone: 10 },
  ];
}

const vertices = [[-2,-2.5,-1.5],[2,-2.5,-1.5],[2,2.5,-1.5],[-2,2.5,-1.5],
  [-2,-2.5,1.5],[2,-2.5,1.5],[2,2.5,1.5],[-2,2.5,1.5]];
const boxFaces = (corners) =>
  [[0,1,2,3],[5,4,7,6],[4,0,3,7],[1,5,6,2],[3,2,6,7],[4,5,1,0]]
    .map((indexes, i) => ({ points: indexes.map(k => corners[k]), tone: i * 7, cap: true }));
const coneBase = rings(3,-3);
const squareBase = [[-2,-3,-1.5],[2,-3,-1.5],[2,-3,1.5],[-2,-3,1.5]];
export const solids = {
  box: {
    name: 'Pavé droit', scale: 30,
    formula: String.raw`V = L\times \ell \times h`, calculation: '4 × 3 × 5 = 60 cm³',
    faces: boxFaces(vertices),
    dimensions: [
      { a:[-2,-2.5,1.5], b:[2,-2.5,1.5], offset:[0,-.8,.5], text:'L = 4 cm' },
      { a:[-2,-2.5,-1.5], b:[-2,-2.5,1.5], offset:[-.7,-.48,0], text:'ℓ = 3 cm' },
      { a:[2,-2.5,1.5], b:[2,2.5,1.5], offset:[.78,0,.24], text:'h = 5 cm' },
    ],
  },
  cube: {
    name:'Cube', scale:32,
    formula: String.raw`V = c^3`, calculation:'4³ = 64 cm³',
    faces:boxFaces(vertices.map(([x,y,z])=>[x,y*.8,z*4/3])),
    dimensions:[{a:[-2,-2,2],b:[2,-2,2],offset:[0,-.7,.45],text:'c = 4 cm'}],
  },
  cylinder: {
    name:'Cylindre', scale:27,
    formula: String.raw`V = \pi r^2 h`, calculation: 'π × 3² × 5 = 45π cm³',
    faces:cylinder(3,-2.5,2.5),
    dimensions: [
      { a:[0,2.5,0], b:[3,2.5,0], offset:[0,.52,0], text:'r = 3 cm', center:true },
      { a:[3,-2.5,0], b:[3,2.5,0], offset:[.8,0,0], text:'h = 5 cm' },
    ],
  },
  cone: {
    name:'Cône', scale:26,
    formula: String.raw`V = \frac{\pi r^2 h}{3}`, calculation:'π × 3² × 6 ÷ 3 = 18π cm³',
    faces:[{points:coneBase, tone:30, cap:true}, ...coneBase.map((p,i) =>
      ({points:[p,[0,3,0],coneBase[(i+1)%coneBase.length]],tone:i}))],
    dimensions:[
      {a:[0,-3,0],b:[0,-3,3],offset:[0,-.5,0],text:'r = 3 cm',center:true},
      {a:[0,-3,0],b:[0,3,0],offset:[3.65,0,0],text:'h = 6 cm'},
    ],
  },
  pyramid: {
    name:'Pyramide', scale:29,
    formula: String.raw`V = \frac{\mathcal A_{\mathrm{base}}\times h}{3}`, calculation:'(4 × 3) × 6 ÷ 3 = 24 cm³',
    faces:[{points:squareBase,tone:30,cap:true}, ...squareBase.map((p,i) =>
      ({points:[p,[0,3,0],squareBase[(i+1)%squareBase.length]],tone:i*8,cap:true}))],
    dimensions:[
      {a:[-2,-3,1.5],b:[2,-3,1.5],offset:[0,-.7,.45],text:'L = 4 cm'},
      {a:[-2,-3,-1.5],b:[-2,-3,1.5],offset:[-.7,-.3,0],text:'ℓ = 3 cm'},
      {a:[0,-3,0],b:[0,3,0],offset:[2.85,0,0],text:'h = 6 cm'},
    ],
  },
  sphere: {
    name:'Boule', scale:29,
    formula: String.raw`V = \frac{4}{3}\pi r^3`, calculation: '4/3 × π × 3³ = 36π cm³',
    radius:3,
    dimensions: [{ a:[0,0,0], b:[3,0,0], offset:[0,0,0], text:'r = 3 cm', center:true, screenRadius:true }],
  },

};

export const sectionModes = ['cylinder', 'box', 'sphere'];
export const sectionRanges = { cylinder: 2.5, box: 2.5, sphere: 5 };

const formatCm = new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 2 }).format;
const sphereLines = (radius) => {
  const edge = (points) => ({ points, shade: 'section-wire', line: true, tone: 0 });
  const point = (latitude, longitude) => [
    radius * Math.cos(latitude) * Math.cos(longitude), radius * Math.sin(latitude),
    radius * Math.cos(latitude) * Math.sin(longitude),
  ];
  return [
    ...[-Math.PI / 4, 0, Math.PI / 4].map(y => edge([...rings(radius * Math.cos(y), radius * Math.sin(y)), point(y, 0)])),
    ...[0, Math.PI / 3, 2 * Math.PI / 3].map(lon =>
      edge(Array.from({ length: 41 }, (_, i) => point(i * Math.PI / 20, lon)))),
  ];
};
const sphereWireframe = sphereLines(5);
const sectionCylinderWireframe = cylinder(4, -2.5, 2.5);
const rectangleAt = (y, x, z) => [[-x,y,-z],[x,y,-z],[x,y,z],[-x,y,z]];
const boxWireframe = boxFaces(vertices);

export function makeSection(solid, requestedHeight) {
  const bound = sectionRanges[solid];
  const y = Math.max(-bound, Math.min(bound, requestedHeight));
  const absHeight = formatCm(Math.abs(y));
  if (solid === 'box') return {
    scale: 29, shell: boxWireframe,
    cut: rectangleAt(y,2,1.5), plane: rectangleAt(y,2.7,2.2),
    rule: 'Rectangle de 4 cm sur 3 cm',
    calculation: 'Aire : 4 × 3 = 12 cm².',
    insight: 'Une coupe parallèle à la base garde les mêmes dimensions.',
    dimensions: [
      { a:[-2,y,1.5], b:[2,y,1.5], offset:[0,0,.4], text:'4 cm' },
      { a:[2,y,-1.5], b:[2,y,1.5], offset:[.4,0,0], text:'3 cm' },
    ],
  };
  if (solid === 'cylinder') return {
    scale: 24, shell: sectionCylinderWireframe,
    cut: rings(4,y), plane: rectangleAt(y,4.55,4.55),
    rule: 'Disque de rayon 4 cm',
    calculation: 'Aire : π × 4² = 16π cm².',
    insight: 'Le rayon reste le même quand la coupe est parallèle aux bases.',
    dimensions: [{ a:[0,y,0], b:[4,y,0], offset:[0,0,.2], text:'r = 4 cm', center:true }],
  };
  const squareRadius = 25 - y ** 2;
  const radius = Math.sqrt(squareRadius);
  const approx = Number.isInteger(radius) ? '=' : '≈';
  return {
    scale: 20, shell: sphereWireframe, shellRadius: 5,
    cut: rings(radius,y), plane: rectangleAt(y,5.25,5.25), tangent: radius === 0 ? [0,y,0] : null,
    rule: radius === 0 ? 'Un seul point : le plan touche la boule' : `Disque : r ${approx} ${formatCm(radius)} cm`,
    calculation: radius === 0 ? 'Aire : 0 cm².' : `Aire : π × (5² − ${absHeight}²) = ${formatCm(squareRadius)}π cm².`,
    insight: y === 0 ? 'Au centre, le disque atteint son rayon maximal : 5 cm.' : radius === 0 ? 'La coupe est à 5 cm du centre : le plan est tangent.' : `Par Pythagore : r² + ${absHeight}² = 5².`,
    dimensions: radius === 0 ? [] : [{ a:[0,y,0], b:[radius,y,0], offset:[0,0,.17],
      text:`r ${approx} ${formatCm(radius)} cm`, center:true }],
  };
}

export function project([x,y,z], yaw, pitch, scale) {
  const cx = Math.cos(yaw), sx = Math.sin(yaw);
  const cy = Math.cos(pitch), sy = Math.sin(pitch);
  const u = cx*x + sx*z, q = -sx*x + cx*z;
  const v = cy*y - sy*q, depth = sy*y + cy*q;
  return [180 + scale*u, 135 - scale*v, depth];
}
