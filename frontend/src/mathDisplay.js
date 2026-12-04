// Only format recognisable maths. Treat ordinary words as plain text.
const exponent = String.raw`(?:\^(?:\([A-Za-z0-9+−-]+\)|\{[A-Za-z0-9+−-]+\}|[+−-]?\d+|[A-Za-z])|[⁺⁻]?[⁰¹²³⁴⁵⁶⁷⁸⁹]+)`;
const number = String.raw`\d+(?:[.,]\d+)?`;
const operand = String.raw`(?:[A-Za-z](?:\([A-Za-z0-9+−-]+\))?|${number})${exponent}?`;
const variable = String.raw`(?:[A-Za-z]|[abc][xyz])${exponent}?`;
const term = String.raw`(?:${number}(?:\s*${variable})?|${variable})`;
const fn = String.raw`[A-Za-z]\([A-Za-z0-9+−-]+\)\s*=\s*[+−-]?\s*${term}(?:\s*[+−-]\s*${term})*`;
const boundary = String.raw`[\p{L}\p{N}_]`;
export const autoMathRegex = new RegExp(
  String.raw`(?<!${boundary})(?:${fn}|${operand}(?:\s*[=≈×]\s*${operand})+|(?:${number}|[A-Za-z])${exponent}|[A-Z]{2}[²³])(?!${boundary})`, 'gu',
);

const superscriptDigits = '⁰¹²³⁴⁵⁶⁷⁸⁹';
const textArgument = /(\\(?:text|textnormal|textrm|textsf|texttt|textit|textbf|operatorname)\s*\{(?:[^{}]|\{[^{}]*\})*\})/g;

export function normalizePlainExponents(value) {
  // A run of superscript glyphs represents one exponent, not successive
  // powers. Leave natural-language LaTeX arguments unchanged (e.g. cm²).
  return value.split(textArgument).map((part, index) => {
    if (index % 2) return part;
    return part
      .replace(/−/g, '-')
      .replace(/\^?([⁺⁻]?[⁰¹²³⁴⁵⁶⁷⁸⁹]+)/g, (_, glyphs) => {
        const exponentText = [...glyphs].map(glyph =>
          glyph === '⁻' ? '-' : glyph === '⁺' ? '+' : superscriptDigits.indexOf(glyph)
        ).join('');
        return `^{${exponentText}}`;
      })
      .replace(/\^\(([^)]+)\)/g, '^{$1}')
      .replace(/\^([+-]?\d+|[A-Za-z])/g, '^{$1}');
  }).join('');
}
