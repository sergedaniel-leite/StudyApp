const courseFigures = new Map([
  ['Circuits électriques et sécurité', new Map([
    ['Montages en série', 'series'],
    ['Montages en dérivation', 'parallel'],
  ])],
  ['Tension et intensité électrique', new Map([
    ['Grandeurs et appareils', 'meters'],
  ])],
]);

export function electricityCourseFigure(chapter, lessonTitle) {
  if (chapter?.level !== '4e' || chapter?.subject?.slug !== 'physique-chimie') return null;
  return courseFigures.get(chapter.title)?.get(lessonTitle) ?? null;
}

const practiceFigures = new Map([
  ['Dans un circuit en série, le courant suit combien de boucles indépendantes ?', { prompt: 'identify', solution: 'series' }],
  ['Pour mesurer une tension, le voltmètre se branche…', { prompt: 'terminals', solution: 'voltmeter' }],
  ['Deux lampes en dérivation sont soumises à 6 V. Tension sur chaque lampe ? (en V)', { prompt: 'voltages', solution: 'voltagesSolution' }],
]);

export function electricityExerciseFigure(statement, correction = false) {
  const key = String(statement ?? '').normalize('NFC').replace(/\s+/gu, ' ').trim();
  return practiceFigures.get(key)?.[correction ? 'solution' : 'prompt'] ?? null;
}
