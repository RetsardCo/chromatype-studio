import test from 'node:test';
import assert from 'node:assert/strict';
import {
  autoFixContrast,
  evaluateContrast,
  generateHarmonyPalette,
  generateTintScale,
  getContrastRatio,
  hexToHsl,
  hexToOklch,
  hexToRgb,
  hslToHex,
  normalizeHex,
  simulateColorBlindness,
} from './colorMath';
import { BUILTIN_PRESETS } from '../data/presets';

test('normalizeHex expands 3-digit hex and validates 6-digit hex', () => {
  assert.equal(normalizeHex('#0af'), '#00AAFF');
  assert.equal(normalizeHex('  1d1d1f '), '#1D1D1F');
  assert.equal(normalizeHex('not-a-color'), null);
});

test('RGB / HSL / OKLCH conversions stay consistent', () => {
  const rgb = hexToRgb('#0071E3');
  assert.deepEqual(rgb, { r: 0, g: 113, b: 227 });

  const hsl = hexToHsl('#0071E3');
  assert.equal(hsl.h, 210);
  assert.equal(hsl.s, 100);
  assert.equal(hsl.l, 45);

  const backToHex = hslToHex(hsl);
  assert.equal(hexToHsl(backToHex).h, 210);

  const oklch = hexToOklch('#FFFFFF');
  assert.equal(oklch.l, 1);
  assert.equal(oklch.c, 0);
});

test('WCAG 2.1 contrast ratio calculates standard edge cases accurately', () => {
  assert.equal(getContrastRatio('#000000', '#FFFFFF'), 21);
  assert.equal(getContrastRatio('#FFFFFF', '#FFFFFF'), 1);

  const appleBlueOnWhite = evaluateContrast('#0071E3', '#FFFFFF');
  assert.equal(appleBlueOnWhite.aaNormal, true);
  assert.equal(appleBlueOnWhite.aaLarge, true);
  assert.equal(appleBlueOnWhite.grade, 'AA');

  const darkInkOnLight = evaluateContrast('#1D1D1F', '#F5F5F7');
  assert.equal(darkInkOnLight.aaaNormal, true);
  assert.equal(darkInkOnLight.grade, 'AAA');
});

test('autoFixContrast brings failing colors up to AA (4.5:1) and AAA (7.0:1)', () => {
  const failingLightGray = '#A3A3A3';
  const fixedAA = autoFixContrast(failingLightGray, '#FFFFFF', 4.5);
  assert.ok(getContrastRatio(fixedAA, '#FFFFFF') >= 4.5, `Expected >= 4.5, got ${getContrastRatio(fixedAA, '#FFFFFF')}`);

  const fixedAAA = autoFixContrast('#38BDF8', '#FFFFFF', 7.0);
  assert.ok(getContrastRatio(fixedAAA, '#FFFFFF') >= 7.0, `Expected >= 7.0, got ${getContrastRatio(fixedAAA, '#FFFFFF')}`);

  // Dark background auto-fix should brighten foreground
  const fixedOnDark = autoFixContrast('#2563EB', '#141416', 4.5);
  assert.ok(getContrastRatio(fixedOnDark, '#141416') >= 4.5);
});

test('generateTintScale produces 11 monotonically darkening steps from 50 to 950', () => {
  const scale = generateTintScale('#0071E3');
  assert.equal(scale.length, 11);
  assert.equal(scale[0].step, 50);
  assert.equal(scale[10].step, 950);

  for (let i = 1; i < scale.length; i++) {
    assert.ok(scale[i].hsl.l < scale[i - 1].hsl.l, `Step ${scale[i].step} should be darker than ${scale[i - 1].step}`);
  }
});

test('generateHarmonyPalette respects locked roles and produces accessible ink contrast', () => {
  const base = BUILTIN_PRESETS[0].palette;
  const locked = new Set<keyof typeof base>(['background', 'accent']);
  const next = generateHarmonyPalette('#7C3AED', 'complementary', false, base, locked);

  assert.equal(next.background, base.background);
  assert.equal(next.accent, base.accent);
  assert.ok(getContrastRatio(next.textPrimary, next.background) >= 7.0);
});

test('simulateColorBlindness transforms colors deterministically', () => {
  assert.equal(simulateColorBlindness('#0071E3', 'none'), '#0071E3');
  const achrom = simulateColorBlindness('#DC2626', 'achromatopsia');
  const rgb = hexToRgb(achrom);
  assert.equal(rgb.r, rgb.g);
  assert.equal(rgb.g, rgb.b);
});
