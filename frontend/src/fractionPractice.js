// Fixed public example: 3/4 + 1/6. Compare fractions exactly, including equivalents.
export function checkFractionAnswer(raw) {
  const match = raw.trim().match(/^([+-]?\d{1,8})\s*[/⁄∕]\s*([+-]?\d{1,8})$/u);
  if (!match) return 'format';
  const numerator = Number(match[1]);
  const denominator = Number(match[2]);
  if (denominator === 0) return 'zero';
  return numerator * 12 === denominator * 11 ? 'correct' : 'retry';
}
