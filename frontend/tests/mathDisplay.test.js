import test from 'node:test';
import assert from 'node:assert/strict';
import { autoMathRegex, normalizePlainExponents } from '../src/mathDisplay.js';

const formulas = (text) => [...text.matchAll(autoMathRegex)].map(match => match[0]);

test('powers render in an isolated title or sentence, including signed and multi-digit exponents', () => {
  assert.deepEqual(formulas('Calculer 10^6. Puis calcule 10^-12 et 10^12.'), ['10^6', '10^-12', '10^12']);
  assert.equal(normalizePlainExponents('3 × 10^−12 = 3 × 10^(-12)'), '3 × 10^{-12} = 3 × 10^{-12}');
  assert.equal(normalizePlainExponents('10^6+2'), '10^{6}+2');
});

test('entire affine expressions render without consuming adjacent prose', () => {
  assert.deepEqual(formulas('Une fonction affine est de la forme f(x)=ax+b. Le nombre a est son coefficient.'), ['f(x)=ax+b']);
  assert.deepEqual(formulas('On pose f(x) = -2x + 3 et calcule f(2).'), ['f(x) = -2x + 3']);
  assert.deepEqual(formulas('Écris la somme des puissances avant de conclure.'), []);
  assert.deepEqual(formulas('Le texte abc10^6def reste intact.'), []);
});

test('Unicode superscript runs preserve the sign and every digit', () => {
  assert.deepEqual(formulas('Écris 10⁻², 10⁻³, 10¹² et 10^{+12}.'), ['10⁻²', '10⁻³', '10¹²', '10^{+12}']);
  assert.equal(normalizePlainExponents('10⁻²=1/100=0,01'), '10^{-2}=1/100=0,01');
  assert.equal(normalizePlainExponents('10⁺¹² × 10⁻³ = 10⁹'), '10^{+12} × 10^{-3} = 10^{9}');
  assert.equal(normalizePlainExponents(String.raw`5,1 \times 10^-12 \text{ cm²}`), String.raw`5,1 \times 10^{-12} \text{ cm²}`);
  assert.equal(normalizePlainExponents(String.raw`\sqrt{a^{2}+b^{2}}+90^\circ`), String.raw`\sqrt{a^{2}+b^{2}}+90^\circ`);
});
