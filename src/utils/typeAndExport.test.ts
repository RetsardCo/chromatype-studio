import test from 'node:test';
import assert from 'node:assert/strict';
import { BUILTIN_PRESETS } from '../data/presets';
import { buildFluidClamp, computeTypeScale } from './typeScale';
import {
  generateCssVariables,
  generateDesignSystemSvg,
  generateDesignTokensJson,
  generateTailwindV4Theme,
} from './exporters';

test('computeTypeScale calculates modular steps in descending order', () => {
  const system = BUILTIN_PRESETS[0];
  const steps = computeTypeScale(system.typography);
  assert.equal(steps.length, 8);
  assert.equal(steps[0].id, 'display');
  assert.equal(steps[5].id, 'body');
  assert.equal(steps[5].sizePx, system.typography.baseSizePx);

  for (let i = 1; i < steps.length; i++) {
    assert.ok(steps[i].sizePx < steps[i - 1].sizePx, `Step ${steps[i].id} should be smaller than ${steps[i - 1].id}`);
  }
});

test('buildFluidClamp returns valid CSS clamp syntax', () => {
  const clampExpr = buildFluidClamp(24, 48);
  assert.match(clampExpr, /^clamp\(1\.5rem, [0-9.]+vw [+-] [0-9.]+rem, 3rem\)$/);
});

test('CSS, Tailwind v4, and JSON exporters include active colors and type tokens', () => {
  const system = BUILTIN_PRESETS[0];

  const css = generateCssVariables(system);
  assert.ok(css.includes('--color-accent: #0071E3;'));
  assert.ok(css.includes('--color-accent-500:'));
  assert.ok(css.includes('--text-display: clamp('));

  const tw = generateTailwindV4Theme(system);
  assert.ok(tw.includes('@theme {'));
  assert.ok(tw.includes('--color-accent: #0071E3;'));

  const json = JSON.parse(generateDesignTokensJson(system));
  assert.equal(json.name, system.name);
  assert.equal(json.color.semantic.accent.$value, '#0071E3');
});

test('SVG exporter outputs valid XML with escaped system names across all 4 layouts', () => {
  const system = {
    ...BUILTIN_PRESETS[0],
    name: 'Studio & Co <2026>',
  };

  for (const layout of ['spec-sheet', 'palette-board', 'scale-strip', 'type-poster'] as const) {
    const svg = generateDesignSystemSvg(system, layout);
    assert.ok(svg.startsWith('<?xml version="1.0" encoding="UTF-8"?>'));
    assert.ok(svg.includes('<svg xmlns="http://www.w3.org/2000/svg"'));
    assert.ok(svg.includes('</svg>'));
    assert.ok(svg.includes('Studio &amp; Co &lt;2026&gt;'), `Layout ${layout} must XML-escape system name`);
    assert.ok(!svg.includes('<2026>'), `Layout ${layout} must not contain raw unescaped angle brackets`);
  }
});
