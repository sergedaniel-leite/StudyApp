const courseFigures = new Map([
  ['6e|Lumière, ombres et sources|Ombre', 'shadow'],
  ['5e|Propagation de la lumière|Milieux', 'shadow'],
  ['4e|Lumière et propagation|Propagation rectiligne', 'shadowComparison'],
  ['2nde|Lumière, réfraction et images|Réflexion et réfraction', 'refraction'],
  ['2nde|Lumière, réfraction et images|Former une image avec une lentille convergente', 'lensImage'],
]);

function normalize(value) {
  return String(value ?? '').normalize('NFC').replace(/\s+/gu, ' ').trim();
}

export function opticsCourseFigure(chapter, lessonTitle) {
  if (chapter?.subject?.slug !== 'physique-chimie') return null;
  return courseFigures.get([chapter.level, chapter.title, lessonTitle].map(normalize).join('|')) ?? null;
}

const practiceFigures = new Map([
  ['Quel objet forme une ombre nette lorsqu’il intercepte un faisceau ?', ['materialQuestion', 'shadow']],
  ['Pour produire une ombre, l’obstacle doit être…', ['materialQuestion', 'shadow']],
  ['Un écran placé derrière un objet opaque par rapport à une lampe présente quoi ?', ['shadowQuestion', 'shadow']],
  ['Pourquoi un poteau opaque forme-t-il une ombre ?', ['poleQuestion', 'poleShadow']],
  ['Quand une source ponctuelle se rapproche d’un objet, son ombre sur l’écran peut…', ['shadowComparisonQuestion', 'shadowComparison']],
  ['Un rayon arrive sur un miroir avec un angle de 37° par rapport à la normale. Quel est l’angle de réflexion en degrés ?', ['reflectionQuestion', 'reflection']],
  ['Un rayon arrive obliquement de l’air, d’indice 1,00, vers l’eau, d’indice 1,33. Le rayon réfracté se rapproche-t-il ou s’éloigne-t-il de la normale ?', ['refractionQuestion', 'refraction']],
  ['Un rayon arrive sur une lentille convergente parallèlement à l’axe optique. Par quel point particulier passe-t-il après la lentille ?', ['lensQuestion', 'lens']],
]);

export function opticsExerciseFigure(statement, correction = false) {
  return practiceFigures.get(normalize(statement))?.[correction ? 1 : 0] ?? null;
}

