import { levels } from './schoolLevels.js';

const aliases = {
  sixieme: '6e', '6eme': '6e', cinquieme: '5e', '5eme': '5e',
  quatrieme: '4e', '4eme': '4e', troisieme: '3e', '3eme': '3e',
  seconde: '2nde', '2de': '2nde', premiere: '1re', '1ere': '1re', terminale: 'tle',
};
const ignored = new Set(['a', 'au', 'aux', 'avec', 'd', 'de', 'des', 'du', 'en', 'et', 'l', 'la', 'le', 'les', 'sur', 'cours', 'fiche', 'fiches', 'exercice', 'exercices', 'corrige', 'corriges']);
const levelKeys = new Set(levels);

function words(value) {
  return String(value ?? '').normalize('NFD').replace(/\p{M}/gu, '')
    .toLowerCase().replace(/œ/g, 'oe').match(/[a-z0-9]+/g) ?? [];
}

function distance(a, b) {
  if (Math.abs(a.length - b.length) > 2) return Infinity;
  let previous = Array.from({ length: b.length + 1 }, (_, i) => i);
  let twoAgo = previous;
  for (let i = 1; i <= a.length; i++) {
    const row = [i];
    for (let j = 1; j <= b.length; j++) {
      row[j] = Math.min(row[j - 1] + 1, previous[j] + 1, previous[j - 1] + (a[i - 1] !== b[j - 1] ? 1 : 0));
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
        row[j] = Math.min(row[j], twoAgo[j - 2] + 1);
      }
    }
    twoAgo = previous;
    previous = row;
  }
  return previous[b.length];
}

function similarity(needle, word) {
  if (needle === word) return 12;
  if (needle.length >= 2 && word.startsWith(needle)) return 8;
  if (word.length >= 4 && needle === `${word}s`) return 8;
  if (needle.length < 4 || word.length < 4) return 0;
  const edits = distance(needle, word);
  return edits === 1 ? 5 : edits === 2 && needle.length >= 8 && word.length >= 7 ? 2 : 0;
}

export function prepareChapterCatalog(subjects) {
  return (Array.isArray(subjects) ? subjects : []).flatMap((subject) =>
    (subject.chapters ?? []).filter((chapter) => chapter.lesson_count > 0 || chapter.exercise_count > 0)
      .map((chapter) => ({
        ...chapter,
        subjectName: subject.slug === 'mathematiques' ? 'Maths' : subject.name,
        titleWords: words(chapter.title),
        contextWords: words([subject.slug, subject.name, subject.slug === 'mathematiques' ? 'math maths' : '', chapter.track].join(' ')),
      })));
}

export function searchChapters(catalog, query) {
  const tokens = words(query).filter((token) => !ignored.has(token)).slice(0, 10);
  if (!tokens.length) return [];
  const selectedLevels = new Set(tokens.map((token) => Object.hasOwn(aliases, token) ? aliases[token] : token)
    .filter((token) => levelKeys.has(token)));
  const terms = [...new Set(tokens.filter((token) => !levelKeys.has(token) && !Object.hasOwn(aliases, token)))];

  const matches = catalog.flatMap((chapter) => {
    if (selectedLevels.size && !selectedLevels.has(chapter.level)) return [];
    let score = 0;
    let approximate = false;
    for (const term of terms) {
      const titleScore = Math.max(0, ...chapter.titleWords.map((word) => similarity(term, word)));
      const contextScore = chapter.contextWords.some((word) => word === term) ? 4 : 0;
      const best = Math.max(titleScore, contextScore);
      if (!best) return [];
      score += best;
      approximate ||= titleScore < 8 && !contextScore;
    }
    return [{ chapter, score, approximate }];
  });
  const direct = matches.filter(({ approximate }) => !approximate);
  return (direct.length ? direct : matches).sort((a, b) => b.score - a.score || levels.indexOf(a.chapter.level) - levels.indexOf(b.chapter.level) || a.chapter.id - b.chapter.id)
    .map(({ chapter }) => chapter);
}
