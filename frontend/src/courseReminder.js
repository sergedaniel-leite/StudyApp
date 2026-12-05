import { parseLessonBlocks } from './contentFormat.js';

const fold = (text = '') => String(text ?? '').normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
const stopWords = new Set(('quel quelle quels quelles donne dans pour avec entre plus moins comme donc dans quand dont vaut sont tous toute tout peut une des les sur aux par qui est ses son ces tel valeur trouve calcule calcul calculer determine calcules ecris repere exercice chapitre').split(' '));
const words = text => new Set((fold(text).match(/[a-z]{3,}/g) ?? [])
  .map(word => word.replace(/[sx]$/, ''))
  .filter(word => word.length > 2 && !stopWords.has(word)));
const similarity = (a, b) => [...a].filter(word => b.has(word)).length;

export function courseReminder(course, { statement = '', diagram } = {}) {
  const title = fold(course.title);
  const question = fold(statement);
  if (diagram?.type === 'function_graph') {
    if (diagram.variant === 'image') return ['Une image, c’est la valeur de la fonction pour une abscisse donnée.', 'Pars de la valeur sur l’axe horizontal. Va verticalement jusqu’à la courbe, puis horizontalement jusqu’à l’axe des ordonnées.'];
    if (diagram.variant === 'antecedents') return ['Un antécédent est une abscisse qui donne l’image cherchée.', 'Pars de l’image sur l’axe vertical, puis lis l’abscisse de chaque intersection avec la courbe. Il peut y en avoir plusieurs.'];
  }
  if (title.includes('pythagore')) {
    if (/est[- ]il rectangle|reciproque|triangle rectangle ou non/.test(question)) {
      return ['Repère d’abord le côté le plus long. Compare son carré à la somme des carrés des deux autres côtés.', 'Si les résultats sont égaux, le triangle est rectangle. Sinon, il ne l’est pas.'];
    }
    const definition = 'L’hypoténuse est le côté en face de l’angle droit.';
    if (/quelle est l.hypotenuse|identifi[ez].*hypotenuse/.test(question)) return [definition, 'Repère le sommet de l’angle droit : les deux autres côtés touchent ce sommet, mais pas l’hypoténuse.'];
    return [definition, String.raw`Pour un triangle rectangle, \(c^2=a^2+b^2\), où c est l’hypoténuse.`,
      /troisieme cote|autre cote.*calcule|cote de l.angle droit.*cherch/.test(question)
        ? 'Pour trouver un côté de l’angle droit, soustrais les carrés connus, puis prends la racine carrée.'
        : 'Pour trouver une longueur, isole le carré du côté cherché, puis prends sa racine carrée.'];
  }
  if (title.includes('thales')) {
    return ['Repère le sommet commun et vérifie que les côtés indiqués sont parallèles.',
      'Chaque rapport compare des côtés placés sur la même droite, ou les deux côtés parallèles. Garde le même ordre, du petit triangle vers le grand.',
      'Écris deux rapports égaux, puis isole la longueur cherchée.'];
  }
  if (title.includes('masse volumique') && /masse volumique|rho/.test(question)) {
    return ['La masse volumique est la masse divisée par le volume.', String.raw`Formule : \(\rho=\frac{m}{V}\). Si tu utilises des grammes et des centimètres cubes, le résultat est en g/cm³.`];
  }
  if (title.includes('volume') && !title.includes('masse')) {
    if (/\bdm(?:³|3)(?![a-z0-9])/.test(question) && /\blitres?\b/.test(question)) return ['1 dm³ = 1 L et 1 cm³ = 1 mL.', 'Choisis l’équivalence qui correspond à l’unité de départ. Le nombre ne change pas quand tu passes de dm³ à L.'];
    if (/cylindre/.test(question)) return ['Volume du cylindre = aire du disque de base × hauteur.', String.raw`L’aire du disque vaut \(\pi r^2\). Attention : r est le rayon, pas le diamètre.`, 'Mets le rayon et la hauteur dans la même unité avant de calculer.'];
    if (/cube/.test(question)) return ['Les trois dimensions d’un cube ont la même longueur.', 'Volume = arête × arête × arête. Si l’arête est donnée en cm, le résultat est en cm³.'];
    if (/pave|prisme|aire de base/.test(question)) return ['Volume = aire de la base × hauteur.', 'Si l’aire de la base est déjà donnée, utilise-la directement. Sinon, pour un rectangle, calcule longueur × largeur.', 'Avec une aire en cm² et une hauteur en cm, le volume est en cm³.'];
  }
  if (title.includes('fraction')) {
    if (/somme|addition|soustra|\+/.test(question)) return ['Choisis un dénominateur commun et réécris chaque fraction sans changer sa valeur.', 'Additionne ou soustrais seulement les numérateurs. Garde le dénominateur commun, puis simplifie si possible.'];
    if (/egale|equivalen/.test(question)) return ['Multiplier ou diviser le numérateur et le dénominateur par un même nombre non nul ne change pas la fraction.', 'Pour comparer deux fractions, tu peux aussi les mettre au même dénominateur et comparer leurs numérateurs.'];
  }
  if (course.level === '2nde' && /probabilit|frequen/.test(title) && /sachant|parmi|condition|sous.groupe/.test(question)) {
    return ['Le groupe indiqué après « sachant que » devient le nouveau total.',
      'Dans ce groupe, compte les cas qui réalisent l’événement demandé, puis divise par l’effectif du groupe.'];
  }
  if (title.includes('probabilit') && /probabilite|equilibr|equiprobab/.test(question)) {
    return ['Repère d’abord toutes les issues possibles et celles qui réalisent l’événement demandé.', 'Si elles sont toutes aussi probables, divise le nombre d’issues favorables par le nombre total d’issues.'];
  }
  if (title.includes('calcul litteral')) {
    if (/pour [a-z]\s*=|valeur de l.expression/.test(question)) return ['Remplace la lettre par la valeur donnée. Un coefficient écrit devant la lettre signifie une multiplication.', String.raw`Exemple différent : pour \(b=2\), \(4b+1\) devient \(4\times2+1\). Fais la multiplication avant l’addition.`];
    if (/re[dt]uis|reduction/.test(question)) return ['Regroupe les termes de même nature, par exemple les termes en x ensemble et les nombres ensemble.', 'Additionne les coefficients des termes qui ont la même lettre et le même exposant.'];
  }

  // Other chapters: use a short excerpt from the best matched lesson, not the fiche.
  const query = words(statement);
  const candidates = (course.lessons ?? []).flatMap((lesson, index) =>
    parseLessonBlocks(lesson.body).flatMap(block => {
      const text = block.type === 'paragraph' ? block.content : '';
      if (typeof text !== 'string' || /\b(exemple|supposons|application)\b/i.test(text)) return [];
      return text.trim().split(/(?<=[.!?])\s+(?=\p{Lu})/u)
        .filter(part => part.length >= 25 && part.length <= 195 && !part.endsWith(':'))
        .map(sentence => ({
          text: sentence,
          score: 3 * similarity(query, words(lesson.title)) + similarity(query, words(sentence)),
          index,
        }));
    }));
  const best = [...candidates].sort((a, b) => b.score - a.score || a.index - b.index)[0];
  if (best) {
    const lines = [...new Set(candidates.filter(candidate => candidate.index === best.index).map(candidate => candidate.text))].slice(0, 3);
    return lines;
  }
  return [];
}
