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
    if (diagram.variant === 'image') return ['Pars de la valeur sur l’axe horizontal, monte ou descends jusqu’à la courbe, puis lis la hauteur sur l’axe vertical.'];
    if (diagram.variant === 'antecedents') return ['Pars de la valeur sur l’axe vertical. À chaque intersection avec la courbe, lis la valeur sur l’axe horizontal.'];
  }
  if (title.includes('pythagore')) {
    if (/est[- ]il rectangle|reciproque|triangle rectangle ou non/.test(question)) {
      return ['Compare le carré du plus grand côté à la somme des carrés des deux autres. S’ils sont égaux, le triangle est rectangle.'];
    }
    const definition = 'L’hypoténuse est le côté en face de l’angle droit.';
    if (/quelle est l.hypotenuse|identifi[ez].*hypotenuse/.test(question)) return [definition];
    return [definition, 'Son carré est la somme des carrés des deux autres côtés.'];
  }
  if (title.includes('thales')) {
    return ['Vérifie l’alignement des points et le parallélisme.', 'Compare les longueurs correspondantes dans le même ordre : petit triangle sur grand triangle.'];
  }
  if (title.includes('masse volumique') && /masse volumique|rho/.test(question)) {
    return ['La masse volumique est la masse divisée par le volume. Vérifie que les unités sont cohérentes.'];
  }
  if (title.includes('volume') && !title.includes('masse')) {
    if (/\bdm(?:³|3)(?![a-z0-9])/.test(question) && /\blitres?\b/.test(question)) return ['Pour passer des décimètres cubes aux litres, garde le même nombre : 1 dm³ = 1 L.'];
    if (/cylindre/.test(question)) return ['Volume du cylindre = aire du disque de base × hauteur.', String.raw`L’aire du disque se calcule avec \(\pi r^2\), où r est le rayon.`];
    if (/cube/.test(question)) return ['Volume du cube = arête × arête × arête.'];
    if (/pave|prisme|aire de base/.test(question)) return ['Volume = aire de la base × hauteur.', 'Pour une base rectangulaire, multiplie sa longueur par sa largeur.'];
  }
  if (title.includes('fraction')) {
    if (/somme|addition|soustra|\+/.test(question)) return ['Mets les fractions au même dénominateur, puis additionne ou soustrais les numérateurs. Garde le dénominateur commun.'];
    if (/egale|equivalen/.test(question)) return ['Multiplier ou diviser le numérateur et le dénominateur par un même nombre non nul ne change pas la fraction.'];
  }
  if (title.includes('probabilit') && /probabilite|equilibr|equiprobab/.test(question)) {
    return ['Si les résultats sont aussi probables les uns que les autres, divise le nombre d’issues favorables par le nombre total d’issues.'];
  }
  if (title.includes('calcul litteral')) {
    if (/pour [a-z]\s*=|valeur de l.expression/.test(question)) return ['Remplace la lettre par la valeur donnée, puis effectue les multiplications avant les additions et les soustractions.'];
    if (/re[dt]uis|reduction/.test(question)) return ['Regroupe les termes de même nature : les termes en x avec ceux en x, les nombres avec les nombres.'];
  }

  // Other chapters: one short rule from the existing lesson most related to
  // the exercise, without displaying a complete fiche or worked examples.
  const query = words(statement);
  const candidates = (course.lessons ?? []).flatMap((lesson, index) =>
    parseLessonBlocks(lesson.body).flatMap(block => {
      const text = block.type === 'paragraph' ? block.content : '';
      if (typeof text !== 'string' || /\b(exemple|supposons|application)\b/i.test(text)) return [];
      const sentence = text.trim().split(/(?<=[.!?])\s+(?=\p{Lu})/u).find(part =>
        part.length >= 30 && part.length <= 190 && !part.endsWith(':') && !/\\[([]/.test(part)
      );
      return sentence ? [{
        text: sentence,
        score: 3 * similarity(query, words(lesson.title)) + similarity(query, words(sentence)),
        index,
      }] : [];
    }));
  candidates.sort((a, b) => b.score - a.score || a.index - b.index);
  if (candidates.length) return [candidates[0].text];
  return [];
}
