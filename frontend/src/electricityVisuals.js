const courseFigures = {
  '6e': {
    'Premiers circuits électriques': {
      'Comprendre : Premiers circuits électriques': 'closedSwitch',
      'Circuit ouvert': 'openSwitch',
    },
  },
  '5e': {
    'Circuits en série et dérivation': { Série: 'series', Dérivation: 'parallel' },
    'Mesurer la tension et l’intensité': {
      'Comprendre : Mesurer la tension et l’intensité': 'ammeter',
      Voltmètre: 'voltmeter',
    },
  },
  '4e': {
    'Circuits électriques et sécurité': { 'Montages en série': 'series', 'Montages en dérivation': 'parallel' },
    'Tension et intensité électrique': { 'Grandeurs et appareils': 'meters' },
  },
  '3e': {
    'Circuits électriques : tension et intensité': { Mesures: 'meters', Série: 'series', Dérivation: 'parallel' },
    'Loi d’Ohm et puissance électrique': { "Loi d'Ohm": 'ohmCourse' },
  },
};

export function electricityCourseFigure(chapter, lessonTitle) {
  if (chapter?.subject?.slug !== 'physique-chimie') return null;
  const figures = Object.hasOwn(courseFigures, chapter.level) ? courseFigures[chapter.level] : null;
  const lessons = figures && Object.hasOwn(figures, chapter.title) ? figures[chapter.title] : null;
  return lessons && Object.hasOwn(lessons, lessonTitle) ? lessons[lessonTitle] : null;
}

const practiceFigures = new Map([
  ['Un interrupteur ouvert est placé en série avec une lampe. Que se passe-t-il ?', { prompt: 'switchExercise', solution: 'openSwitch' }],
  ['Deux lampes sont dans une seule boucle. Quel montage est-ce ?', { prompt: 'identify', solution: 'series' }],
  ['Un circuit possède deux branches contenant chacune une lampe. Quel montage ?', { prompt: 'identifyParallel', solution: 'parallel' }],
  ['Dans un montage en dérivation, une branche est ouverte. Une autre branche fermée peut-elle rester alimentée ?', { prompt: 'branchExercise', solution: 'branchSolution' }],
  ['Comment branche-t-on un voltmètre ?', { prompt: 'terminals', solution: 'voltmeter' }],
  ['R=20 Ω, I=0,5 A. U en V ?', { prompt: 'ohmExercise', solution: 'ohmSolution' }],
  ['Dans un circuit en série, le courant suit combien de boucles indépendantes ?', { prompt: 'identify', solution: 'series' }],
  ['Pour mesurer une tension, le voltmètre se branche…', { prompt: 'terminals', solution: 'voltmeter' }],
  ['Deux lampes en dérivation sont soumises à 6 V. Tension sur chaque lampe ? (en V)', { prompt: 'voltages', solution: 'voltagesSolution' }],
]);

export function electricityExerciseFigure(statement, correction = false) {
  const key = String(statement ?? '').normalize('NFC').replace(/\s+/gu, ' ').trim();
  return practiceFigures.get(key)?.[correction ? 'solution' : 'prompt'] ?? null;
}
