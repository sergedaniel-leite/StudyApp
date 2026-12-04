// Only format recognisable maths. Treat ordinary words as plain text.
const exponent = String.raw`\^(?:\([A-Za-z0-9+−-]+\)|[+−-]?\d+|[A-Za-z])`;
const number = String.raw`\d+(?:[.,]\d+)?`;
const operand = String.raw`(?:[A-Za-z](?:\([A-Za-z0-9+−-]+\))?|${number})(?:${exponent}|[²³])?`;
const variable = String.raw`(?:[A-Za-z]|[abc][xyz])(?:${exponent}|[²³])?`;
const term = String.raw`(?:${number}(?:\s*${variable})?|${variable})`;
const fn = String.raw`[A-Za-z]\([A-Za-z0-9+−-]+\)\s*=\s*[+−-]?\s*${term}(?:\s*[+−-]\s*${term})*`;
const boundary = String.raw`[\p{L}\p{N}_]`;
export const autoMathRegex = new RegExp(
  String.raw`(?<!${boundary})(?:${fn}|${operand}(?:\s*[=≈×]\s*${operand})+|(?:${number}|[A-Za-z])${exponent}|[A-Z]{2}[²³])(?!${boundary})`, 'gu',
);

export function normalizePlainExponents(value) {
  return value
    .replace(/−/g, '-')
    .replace(/\^\(([^)]+)\)/g, '^{$1}')
    .replace(/\^([+-]?\d+|[A-Za-z])/g, '^{$1}');
}
