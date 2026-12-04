/** Présentation : ne modifie ni le calcul ni la réponse validée par le serveur. */
export function correctionToSteps(steps = [], correction = '') {
  if (Array.isArray(steps) && steps.some((step) => String(step || '').trim())) {
    return steps.map((step) => String(step || '').trim()).filter(Boolean);
  }
  const original = String(correction || '').trim();
  if (!original) return ['Relis l’énoncé et reprends le raisonnement.'];
  // Les délimiteurs LaTeX sont atomiques : on ne coupe jamais une expression entre ses accolades.
  const parts = original.split(/(\\\[[\s\S]*?\\\]|\\\([\s\S]*?\\\))/g);
  const result = [];
  for (const part of parts) {
    if (!part) continue;
    if (/^\\\[|^\\\(/.test(part)) { result.push(part.trim()); continue; }
    result.push(...part.split(/(?:\r?\n+|;\s*|,\s+(?=donc\b)|\.\s+(?=[A-ZÀ-ÖØ-Ý]))/u)
      .map((item) => item.trim()).filter(Boolean));
  }
  return result.length ? result : [original];
}

const calculations = /[=≈≤≥<>]/;
const separator = /\\q?quad\b|\\qquad\b|\s+et\s+|\s*[,;]\s*(?=donc\s)|\s*;\s*/giu;

// Split only separate equations. Keep chained equalities, decimal commas,
// and separators inside LaTeX groups intact.
export function splitCalculationLines(text, isFormula = false) {
  const source = String(text ?? '');
  const protectedSpans = [...source.matchAll(/\\\([\s\S]*?\\\)|\\\[[\s\S]*?\\\]/g)];
  const outsideGroups = position => {
    if (protectedSpans.some(span => position > span.index && position < span.index + span[0].length)) return false;
    let depth = 0;
    for (let i = 0; i < position; i++) {
      if (source[i] === '\\') i++;
      else if (source[i] === '{') depth++;
      else if (source[i] === '}') depth = Math.max(0, depth - 1);
    }
    return depth === 0;
  };
  const boundaries = [...source.matchAll(separator)].filter(match => outsideGroups(match.index));
  const result = [];
  let start = 0;
  for (const [i, split] of boundaries.entries()) {
    const left = source.slice(start, split.index).trim();
    const right = source.slice(split.index + split[0].length, boundaries[i + 1]?.index).trim();
    if (!calculations.test(left) || !calculations.test(right)) continue;
    if (!isFormula && /^et\s*$/i.test(split[0].trim()) && !asEquation(right)) continue;
    result.push(left);
    start = split.index + split[0].length;
  }
  return [...result, source.slice(start).trim()].filter(Boolean);
}

function asEquation(text) {
  const raw = text.trim().replace(/[.!?]$/u, '').trim();
  if (/^\\\([\s\S]*\\\)$|^\\\[[\s\S]*\\\]$/u.test(raw)) return raw.slice(2, -2);
  if (!calculations.test(raw) || !/^[a-z0-9πρ√²³⁰⁻¹⁴⁵⁶⁷⁸⁹.,=≈≤≥<>+×÷−*\/()^{}\-\s]+$/iu.test(raw)
    || /[a-z]{3,}/i.test(raw)) return null;
  return raw;
}

export function formatCorrectionBlock(block) {
  if (block.type !== 'paragraph' && block.type !== 'formula') return [block];
  const formula = block.type === 'formula';
  return splitCalculationLines(block.content, formula).map(line => {
    if (formula) return { type: 'formula', content: line };
    const relation = asEquation(line);
    if (relation) return { type: 'formula', content: relation };
    const conclusion = line.match(/^(donc|ainsi)\s+(.+)$/iu);
    const calculation = conclusion && asEquation(conclusion[2]);
    return { type: 'paragraph', content: calculation ? `${conclusion[1][0].toUpperCase()}${conclusion[1].slice(1)} \\(${calculation}\\).` : line };
  });
}
