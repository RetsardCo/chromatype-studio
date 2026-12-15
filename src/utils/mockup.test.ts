import test from 'node:test';
import assert from 'node:assert/strict';
import { BUILTIN_PRESETS } from '../data/presets';
import {
  MOCKUP_TEMPLATES,
  SECTION_CATALOG,
  createDefaultSection,
} from '../data/mockupTemplates';
import type { HeroSplitSection } from '../types/mockup';
import { generateWebsiteMockupSvg } from './mockupSvgExporter';
import { parseStudioProject, serializeStudioProject } from './pngExporter';

test('all 4 starter templates generate valid XML SVG output', () => {
  const academicPreset =
    BUILTIN_PRESETS.find((p) => p.id === 'biscast-academic') ?? BUILTIN_PRESETS[0];

  for (const tpl of MOCKUP_TEMPLATES) {
    const mockup = tpl.createMockup();
    const svg = generateWebsiteMockupSvg(academicPreset, mockup);
    assert.ok(svg.startsWith('<?xml version="1.0" encoding="UTF-8"?>'), `${tpl.id} must have XML header`);
    assert.ok(svg.includes('<svg xmlns="http://www.w3.org/2000/svg"'), `${tpl.id} must have svg root`);
    assert.ok(svg.includes('</svg>'), `${tpl.id} must close svg root`);
    const heightMatch = svg.match(/height="(\d+)"/);
    assert.ok(heightMatch && Number(heightMatch[1]) > 300, `${tpl.id} must have positive height`);
  }
});

test('all 10 section types render safely and escape XML special characters', () => {
  const system = BUILTIN_PRESETS[0];
  const allSections = SECTION_CATALOG.map((item) => createDefaultSection(item.type));
  const hero = allSections.find((s): s is HeroSplitSection => s.type === 'hero-split')!;
  hero.headline = 'Design & Code <2026> "HCI"';
  hero.eyebrow = 'LAB & <STUDIO>';

  const svg = generateWebsiteMockupSvg(system, {
    id: 'all-sections',
    title: 'All Blocks & <Test>',
    templateId: 'custom',
    fidelity: 'high-fi',
    sections: allSections,
  });

  assert.ok(svg.includes('LAB &amp; &lt;STUDIO&gt;'));
  assert.ok(svg.includes('Design &amp; Code &lt;2026&gt;'));
  assert.ok(svg.includes('&quot;HCI&quot;'));
  assert.ok(!svg.includes('<2026>'), 'Raw angle brackets must be XML-escaped');
  assert.ok(!svg.includes(' & '), 'Raw ampersands must be XML-escaped');
});

test('website mockup SVG reflects design system color, font, and wireframe fidelity', () => {
  const baseSystem = BUILTIN_PRESETS[0];
  const customSystem = {
    ...baseSystem,
    palette: { ...baseSystem.palette, accent: '#5B0D18' },
    typography: { ...baseSystem.typography, headingFont: 'Playfair Display' },
  };
  const mockup = MOCKUP_TEMPLATES[0].createMockup();

  const hiFiSvg = generateWebsiteMockupSvg(customSystem, mockup);
  assert.ok(hiFiSvg.includes('#5B0D18'), 'High-fi SVG should use active accent color');
  assert.ok(hiFiSvg.includes('Playfair Display'), 'High-fi SVG should use active heading font');

  const wireSvg = generateWebsiteMockupSvg(customSystem, {
    ...mockup,
    fidelity: 'wireframe',
  });
  assert.ok(!wireSvg.includes('#5B0D18'), 'Wireframe SVG must not use brand accent fill');
  assert.ok(wireSvg.includes('#E5E7EB') || wireSvg.includes('#F4F4F5'), 'Wireframe SVG should use grayscale palette');
});

test('hiding sections reduces SVG height and zero visible sections produce valid fallback artboard', () => {
  const system = BUILTIN_PRESETS[0];
  const mockup = MOCKUP_TEMPLATES[0].createMockup();
  const fullSvg = generateWebsiteMockupSvg(system, mockup);
  const fullHeight = Number(fullSvg.match(/height="(\d+)"/)?.[1] ?? 0);

  const partialMockup = {
    ...mockup,
    sections: mockup.sections.map((s, idx) => (idx > 2 ? { ...s, visible: false } : s)),
  };
  const partialSvg = generateWebsiteMockupSvg(system, partialMockup);
  const partialHeight = Number(partialSvg.match(/height="(\d+)"/)?.[1] ?? 0);

  assert.ok(partialHeight > 0 && partialHeight < fullHeight);

  const emptyMockup = {
    ...mockup,
    sections: mockup.sections.map((s) => ({ ...s, visible: false })),
  };
  const emptySvg = generateWebsiteMockupSvg(system, emptyMockup);
  assert.ok(emptySvg.includes('No visible sections yet'));
});

test('serializeStudioProject and parseStudioProject round-trip cleanly and reject invalid JSON', () => {
  const system = BUILTIN_PRESETS.find((p) => p.id === 'biscast-academic') ?? BUILTIN_PRESETS[0];
  const mockup = MOCKUP_TEMPLATES[0].createMockup();

  const json = serializeStudioProject(system, mockup);
  const restored = parseStudioProject(json);

  assert.equal(restored.version, 1);
  assert.equal(restored.system.id, system.id);
  assert.equal(restored.mockup.sections.length, mockup.sections.length);

  assert.throws(() => parseStudioProject('{not-json'), /Invalid JSON/);
  assert.throws(() => parseStudioProject('{"version": 99}'), /Unrecognized ChromaType Studio/);
});
