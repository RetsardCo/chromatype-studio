import type { CodeExportFormat, DesignSystem, SvgExportLayout } from '../types/designSystem';
import {
  COLOR_ROLE_METADATA,
  evaluateContrast,
  formatOklch,
  generateTintScale,
  getOptimalOnColor,
} from './colorMath';
import { computeTypeScale, getFontFamilyStack } from './typeScale';

export function computeRadiusScale(baseRadiusPx: number) {
  return {
    none: 0,
    sm: Math.max(0, Math.round(baseRadiusPx * 0.5)),
    md: Math.max(0, Math.round(baseRadiusPx)),
    lg: Math.max(0, Math.round(baseRadiusPx * 1.5)),
    xl: Math.max(0, Math.round(baseRadiusPx * 2.1)),
    full: 9999,
  };
}

export function computeShadowScale(strength: number) {
  const s = Math.max(0, Math.min(2, strength));
  if (s === 0) {
    return {
      xs: 'none',
      sm: 'none',
      md: 'none',
      lg: 'none',
    };
  }
  const a1 = (0.04 * s).toFixed(3);
  const a2 = (0.07 * s).toFixed(3);
  const a3 = (0.11 * s).toFixed(3);
  const a4 = (0.16 * s).toFixed(3);
  return {
    xs: `0 1px 2px rgba(0, 0, 0, ${a1})`,
    sm: `0 2px 6px rgba(0, 0, 0, ${a2}), 0 1px 2px rgba(0, 0, 0, ${a1})`,
    md: `0 8px 24px rgba(0, 0, 0, ${a3}), 0 2px 6px rgba(0, 0, 0, ${a1})`,
    lg: `0 20px 44px rgba(0, 0, 0, ${a4}), 0 4px 12px rgba(0, 0, 0, ${a2})`,
  };
}

export function computeSpacingScale(unitPx = 4) {
  const steps = [1, 2, 3, 4, 6, 8, 12, 16, 24];
  return steps.map((multiplier) => ({
    token: `--space-${multiplier}`,
    px: multiplier * unitPx,
    rem: Number(((multiplier * unitPx) / 16).toFixed(3)),
  }));
}

export function generateCssVariables(system: DesignSystem): string {
  const { palette, typography, tokens } = system;
  const accentScale = generateTintScale(palette.accent);
  const typeSteps = computeTypeScale(typography);
  const radii = computeRadiusScale(tokens.baseRadiusPx);
  const shadows = computeShadowScale(tokens.shadowStrength);
  const spaces = computeSpacingScale(tokens.spacingUnitPx);

  const lines: string[] = [
    `/* ${system.name} — Design System Tokens */`,
    `:root {`,
    `  /* Semantic Colors */`,
    ...COLOR_ROLE_METADATA.map((meta) => `  ${meta.cssVar}: ${palette[meta.key]};`),
    `  --color-on-accent: ${getOptimalOnColor(palette.accent)};`,
    ``,
    `  /* Brand Accent Scale (50–950) */`,
    ...accentScale.map((s) => `  --color-accent-${s.step}: ${s.hex};`),
    ``,
    `  /* Typography Families */`,
    `  --font-display: ${getFontFamilyStack(typography.headingFont)};`,
    `  --font-body: ${getFontFamilyStack(typography.bodyFont)};`,
    `  --font-mono: ${getFontFamilyStack(typography.monoFont)};`,
    ``,
    `  /* Modular Type Scale (${typography.scaleRatio} ratio, ${typography.baseSizePx}px base) */`,
    ...typeSteps.map(
      (step) =>
        `  ${step.cssVar}: ${typography.useFluidClamp ? step.clampCss : `${step.sizeRem}rem`}; /* ${step.sizePx}px */`
    ),
    `  --leading-heading: ${typography.headingLineHeight};`,
    `  --leading-body: ${typography.bodyLineHeight};`,
    `  --tracking-heading: ${typography.headingTrackingEm}em;`,
    `  --tracking-body: ${typography.bodyTrackingEm}em;`,
    ``,
    `  /* Border Radius */`,
    `  --radius-sm: ${radii.sm}px;`,
    `  --radius-md: ${radii.md}px;`,
    `  --radius-lg: ${radii.lg}px;`,
    `  --radius-xl: ${radii.xl}px;`,
    `  --radius-full: 9999px;`,
    ``,
    `  /* Elevation Shadows */`,
    `  --shadow-xs: ${shadows.xs};`,
    `  --shadow-sm: ${shadows.sm};`,
    `  --shadow-md: ${shadows.md};`,
    `  --shadow-lg: ${shadows.lg};`,
    ``,
    `  /* Spacing Scale (${tokens.spacingUnitPx}px grid) */`,
    ...spaces.map((sp) => `  ${sp.token}: ${sp.rem}rem; /* ${sp.px}px */`),
    `}`,
  ];

  return lines.join('\n');
}

export function generateTailwindV4Theme(system: DesignSystem): string {
  const { palette, typography, tokens } = system;
  const accentScale = generateTintScale(palette.accent);
  const typeSteps = computeTypeScale(typography);
  const radii = computeRadiusScale(tokens.baseRadiusPx);
  const shadows = computeShadowScale(tokens.shadowStrength);

  return [
    `/* ${system.name} — Tailwind CSS v4 @theme */`,
    `@import "tailwindcss";`,
    ``,
    `@theme {`,
    `  /* Semantic Colors */`,
    `  --color-canvas: ${palette.background};`,
    `  --color-surface: ${palette.surface};`,
    `  --color-border: ${palette.border};`,
    `  --color-ink: ${palette.textPrimary};`,
    `  --color-ink-muted: ${palette.textSecondary};`,
    `  --color-accent: ${palette.accent};`,
    `  --color-accent-secondary: ${palette.accentSecondary};`,
    `  --color-success: ${palette.success};`,
    `  --color-warning: ${palette.warning};`,
    `  --color-error: ${palette.error};`,
    ``,
    `  /* Accent Ramp */`,
    ...accentScale.map((s) => `  --color-accent-${s.step}: ${s.hex};`),
    ``,
    `  /* Fonts */`,
    `  --font-display: ${getFontFamilyStack(typography.headingFont)};`,
    `  --font-sans: ${getFontFamilyStack(typography.bodyFont)};`,
    `  --font-mono: ${getFontFamilyStack(typography.monoFont)};`,
    ``,
    `  /* Type Scale */`,
    ...typeSteps.map(
      (step) => `  ${step.cssVar}: ${typography.useFluidClamp ? step.clampCss : `${step.sizeRem}rem`};`
    ),
    ``,
    `  /* Radii & Shadows */`,
    `  --radius-sm: ${radii.sm}px;`,
    `  --radius-md: ${radii.md}px;`,
    `  --radius-lg: ${radii.lg}px;`,
    `  --radius-xl: ${radii.xl}px;`,
    `  --shadow-sm: ${shadows.sm};`,
    `  --shadow-md: ${shadows.md};`,
    `  --shadow-lg: ${shadows.lg};`,
    `}`,
  ].join('\n');
}

export function generateScssVariables(system: DesignSystem): string {
  const { palette, typography, tokens } = system;
  const accentScale = generateTintScale(palette.accent);
  const typeSteps = computeTypeScale(typography);
  const radii = computeRadiusScale(tokens.baseRadiusPx);

  return [
    `// ${system.name} — SCSS Design Tokens`,
    ...COLOR_ROLE_METADATA.map((meta) => `$${meta.cssVar.replace(/^--/, '')}: ${palette[meta.key]};`),
    ...accentScale.map((s) => `$color-accent-${s.step}: ${s.hex};`),
    ``,
    `$font-display: ${getFontFamilyStack(typography.headingFont)};`,
    `$font-body: ${getFontFamilyStack(typography.bodyFont)};`,
    `$font-mono: ${getFontFamilyStack(typography.monoFont)};`,
    ``,
    ...typeSteps.map(
      (step) =>
        `$${step.cssVar.replace(/^--/, '')}: ${typography.useFluidClamp ? step.clampCss : `${step.sizeRem}rem`};`
    ),
    ``,
    `$radius-sm: ${radii.sm}px;`,
    `$radius-md: ${radii.md}px;`,
    `$radius-lg: ${radii.lg}px;`,
    `$radius-xl: ${radii.xl}px;`,
  ].join('\n');
}

export function generateDesignTokensJson(system: DesignSystem): string {
  const { palette, typography, tokens } = system;
  const accentScale = generateTintScale(palette.accent);
  const typeSteps = computeTypeScale(typography);
  const radii = computeRadiusScale(tokens.baseRadiusPx);
  const shadows = computeShadowScale(tokens.shadowStrength);

  const payload = {
    $schema: 'https://tr.designtokens.org/format/',
    name: system.name,
    color: {
      semantic: Object.fromEntries(
        COLOR_ROLE_METADATA.map((m) => [
          m.key,
          { $type: 'color', $value: palette[m.key], $description: m.description, oklch: formatOklch(palette[m.key]) },
        ])
      ),
      accentScale: Object.fromEntries(
        accentScale.map((s) => [String(s.step), { $type: 'color', $value: s.hex }])
      ),
    },
    typography: {
      fontFamily: {
        display: { $type: 'fontFamily', $value: typography.headingFont },
        body: { $type: 'fontFamily', $value: typography.bodyFont },
        mono: { $type: 'fontFamily', $value: typography.monoFont },
      },
      scale: Object.fromEntries(
        typeSteps.map((step) => [
          step.id,
          {
            $type: 'dimension',
            $value: typography.useFluidClamp ? step.clampCss : `${step.sizeRem}rem`,
            px: step.sizePx,
            lineHeight: step.lineHeight,
            letterSpacing: `${step.letterSpacingEm}em`,
          },
        ])
      ),
    },
    radius: {
      sm: { $type: 'dimension', $value: `${radii.sm}px` },
      md: { $type: 'dimension', $value: `${radii.md}px` },
      lg: { $type: 'dimension', $value: `${radii.lg}px` },
      xl: { $type: 'dimension', $value: `${radii.xl}px` },
    },
    shadow: {
      sm: { $type: 'shadow', $value: shadows.sm },
      md: { $type: 'shadow', $value: shadows.md },
      lg: { $type: 'shadow', $value: shadows.lg },
    },
  };

  return JSON.stringify(payload, null, 2);
}

export function generateCodeByFormat(system: DesignSystem, format: CodeExportFormat): string {
  switch (format) {
    case 'css':
      return generateCssVariables(system);
    case 'tailwind':
      return generateTailwindV4Theme(system);
    case 'scss':
      return generateScssVariables(system);
    case 'json':
      return generateDesignTokensJson(system);
  }
}

function escapeXml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

/**
 * Generates clean, Figma/Illustrator-ready standalone vector SVG exports
 */
export function generateDesignSystemSvg(system: DesignSystem, layout: SvgExportLayout): string {
  const { palette, typography, tokens } = system;
  const accentScale = generateTintScale(palette.accent);
  const typeSteps = computeTypeScale(typography);
  const onAccent = getOptimalOnColor(palette.accent);
  const primaryContrast = evaluateContrast(palette.textPrimary, palette.background);
  const accentBtnContrast = evaluateContrast(onAccent, palette.accent);
  const safeName = escapeXml(system.name);
  const cleanHeadingName = escapeXml(typography.headingFont);
  const cleanBodyName = escapeXml(typography.bodyFont);
  const cleanMonoName = escapeXml(typography.monoFont);
  const headingStack = getFontFamilyStack(typography.headingFont);
  const bodyStack = getFontFamilyStack(typography.bodyFont);
  const headingFallback = headingStack.includes('serif') && !headingStack.includes('sans-serif') ? 'Georgia, serif' : '-apple-system, BlinkMacSystemFont, sans-serif';
  const bodyFallback = bodyStack.includes('serif') && !bodyStack.includes('sans-serif') ? 'Georgia, serif' : '-apple-system, BlinkMacSystemFont, sans-serif';
  const safeHeadingFont = `${cleanHeadingName}, ${headingFallback}`;
  const safeBodyFont = `${cleanBodyName}, ${bodyFallback}`;
  const safeMonoFont = `${cleanMonoName}, ui-monospace, monospace`;
  const r = Math.min(20, Math.max(4, tokens.baseRadiusPx));

  if (layout === 'palette-board') {
    const width = 1200;
    const height = 680;
    const roles = COLOR_ROLE_METADATA;
    const cardW = 208;
    const cardH = 216;
    const gap = 20;
    const startX = 40;
    const startY = 148;

    const swatchCards = roles
      .map((meta, idx) => {
        const col = idx % 5;
        const row = Math.floor(idx / 5);
        const x = startX + col * (cardW + gap);
        const y = startY + row * (cardH + gap);
        const hex = palette[meta.key];
        const fg = getOptimalOnColor(hex);
        const ratio = evaluateContrast(fg, hex).ratio;
        return `
    <g transform="translate(${x}, ${y})">
      <rect width="${cardW}" height="${cardH}" rx="${r}" fill="${palette.surface}" stroke="${palette.border}" stroke-width="1" />
      <rect x="10" y="10" width="${cardW - 20}" height="122" rx="${Math.max(2, r - 4)}" fill="${hex}" stroke="${palette.border}" stroke-opacity="0.4" />
      <text x="22" y="116" fill="${fg}" font-family="${safeMonoFont}" font-size="12" font-weight="600">${hex}</text>
      <text x="14" y="158" fill="${palette.textPrimary}" font-family="${safeHeadingFont}" font-size="14" font-weight="600">${escapeXml(meta.label)}</text>
      <text x="14" y="178" fill="${palette.textSecondary}" font-family="${safeMonoFont}" font-size="11">${meta.cssVar}</text>
      <text x="14" y="198" fill="${palette.textSecondary}" font-family="${safeMonoFont}" font-size="11">Contrast ${ratio.toFixed(2)}:1</text>
    </g>`;
      })
      .join('');

    return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}">
  <rect width="${width}" height="${height}" fill="${palette.background}" />
  <text x="40" y="64" fill="${palette.textPrimary}" font-family="${safeHeadingFont}" font-size="34" font-weight="${typography.headingWeight}">${safeName}</text>
  <text x="40" y="94" fill="${palette.textSecondary}" font-family="${safeBodyFont}" font-size="15">Semantic Color Palette · WCAG Text ${primaryContrast.ratio.toFixed(2)}:1 (${primaryContrast.grade}) · Button ${accentBtnContrast.ratio.toFixed(2)}:1 (${accentBtnContrast.grade})</text>
  <line x1="40" y1="118" x2="${width - 40}" y2="118" stroke="${palette.border}" stroke-width="1" />
  ${swatchCards}
</svg>`;
  }

  if (layout === 'scale-strip') {
    const width = 1200;
    const height = 420;
    const stripW = Math.floor((width - 80) / accentScale.length);
    const bars = accentScale
      .map((s, idx) => {
        const x = 40 + idx * stripW;
        return `
    <g transform="translate(${x}, 128)">
      <rect width="${stripW - 8}" height="196" rx="${Math.max(4, Math.min(12, r))}" fill="${s.hex}" />
      <text x="10" y="28" fill="${s.textOnStep}" font-family="${safeMonoFont}" font-size="13" font-weight="600">${s.step}</text>
      <text x="10" y="178" fill="${s.textOnStep}" font-family="${safeMonoFont}" font-size="11">${s.hex}</text>
      <text x="10" y="218" fill="${palette.textSecondary}" font-family="${safeMonoFont}" font-size="10">${s.contrastWithText.toFixed(1)}:1</text>
    </g>`;
      })
      .join('');

    return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}">
  <rect width="${width}" height="${height}" fill="${palette.background}" />
  <text x="40" y="64" fill="${palette.textPrimary}" font-family="${safeHeadingFont}" font-size="30" font-weight="${typography.headingWeight}">${safeName} — 50–950 Accent Ramp</text>
  <text x="40" y="92" fill="${palette.textSecondary}" font-family="${safeBodyFont}" font-size="14">Base Accent ${palette.accent} · ${escapeXml(formatOklch(palette.accent))}</text>
  ${bars}
</svg>`;
  }

  if (layout === 'type-poster') {
    const width = 1200;
    const height = 820;
    let cursorY = 176;
    const rows = typeSteps
      .map((step) => {
        const displaySize = Math.min(54, Math.max(12, step.sizePx));
        const fontFam = step.role === 'heading' ? safeHeadingFont : safeBodyFont;
        const fontWeight = step.role === 'heading' ? typography.headingWeight : typography.bodyWeight;
        const rowY = cursorY;
        cursorY += Math.max(54, displaySize * 1.45);
        return `
    <g transform="translate(40, ${rowY})">
      <text x="0" y="0" fill="${palette.textSecondary}" font-family="${safeMonoFont}" font-size="12">${escapeXml(step.label)} · ${step.sizePx}px / ${step.sizeRem}rem · LH ${step.lineHeight}</text>
      <text x="290" y="4" fill="${palette.textPrimary}" font-family="${fontFam}" font-size="${displaySize}" font-weight="${fontWeight}">Design systems built with precision</text>
      <line x1="0" y1="20" x2="${width - 80}" y2="20" stroke="${palette.border}" stroke-width="1" stroke-opacity="0.7" />
    </g>`;
      })
      .join('');

    return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}">
  <rect width="${width}" height="${height}" fill="${palette.background}" />
  <text x="40" y="66" fill="${palette.textPrimary}" font-family="${safeHeadingFont}" font-size="34" font-weight="${typography.headingWeight}">${safeName} — Typography Specimen</text>
  <text x="40" y="96" fill="${palette.textSecondary}" font-family="${safeBodyFont}" font-size="15">Heading: ${cleanHeadingName} · Body: ${cleanBodyName} · Mono: ${cleanMonoName} · Scale Ratio ${typography.scaleRatio} (${typography.baseSizePx}px base)</text>
  <line x1="40" y1="120" x2="${width - 40}" y2="120" stroke="${palette.border}" stroke-width="1" />
  ${rows}
</svg>`;
  }

  // Default: Full Spec Sheet (Palette + Ramp + Typography + Tokens)
  const width = 1280;
  const height = 940;

  const coreRoles = COLOR_ROLE_METADATA.slice(0, 7);
  const coreSwatches = coreRoles
    .map((meta, idx) => {
      const w = 160;
      const x = 44 + idx * (w + 12);
      const hex = palette[meta.key];
      const onHex = getOptimalOnColor(hex);
      return `
    <g transform="translate(${x}, 152)">
      <rect width="${w}" height="88" rx="${Math.max(4, r - 2)}" fill="${hex}" stroke="${palette.border}" stroke-width="1" />
      <text x="12" y="72" fill="${onHex}" font-family="${safeMonoFont}" font-size="11" font-weight="600">${hex}</text>
      <text x="2" y="108" fill="${palette.textPrimary}" font-family="${safeHeadingFont}" font-size="12" font-weight="600">${escapeXml(meta.label)}</text>
      <text x="2" y="124" fill="${palette.textSecondary}" font-family="${safeMonoFont}" font-size="10">${meta.cssVar}</text>
    </g>`;
    })
    .join('');

  const rampStepW = Math.floor((width - 88) / accentScale.length);
  const rampSwatches = accentScale
    .map((s, idx) => {
      const x = 44 + idx * rampStepW;
      return `
    <g transform="translate(${x}, 324)">
      <rect width="${rampStepW - 6}" height="52" rx="6" fill="${s.hex}" />
      <text x="8" y="20" fill="${s.textOnStep}" font-family="${safeMonoFont}" font-size="10" font-weight="600">${s.step}</text>
      <text x="8" y="42" fill="${s.textOnStep}" font-family="${safeMonoFont}" font-size="9">${s.hex}</text>
    </g>`;
    })
    .join('');

  let typeY = 468;
  const typePreviewRows = typeSteps.slice(0, 6).map((step) => {
    const size = Math.min(40, Math.max(13, step.sizePx));
    const fam = step.role === 'heading' ? safeHeadingFont : safeBodyFont;
    const weight = step.role === 'heading' ? typography.headingWeight : typography.bodyWeight;
    const y = typeY;
    typeY += Math.max(44, size * 1.45);
    return `
    <g transform="translate(44, ${y})">
      <text x="0" y="0" fill="${palette.textSecondary}" font-family="${safeMonoFont}" font-size="11">${escapeXml(step.label.padEnd(10, ' '))} ${step.sizePx}px / ${step.sizeRem}rem</text>
      <text x="230" y="2" fill="${palette.textPrimary}" font-family="${fam}" font-size="${size}" font-weight="${weight}">Sphinx of black quartz, judge my vow</text>
    </g>`;
  });

  const radii = computeRadiusScale(tokens.baseRadiusPx);

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}">
  <rect width="${width}" height="${height}" fill="${palette.background}" />
  <rect x="24" y="24" width="${width - 48}" height="${height - 48}" rx="${Math.max(8, r + 4)}" fill="${palette.surface}" stroke="${palette.border}" stroke-width="1" />

  <text x="44" y="76" fill="${palette.textPrimary}" font-family="${safeHeadingFont}" font-size="32" font-weight="${typography.headingWeight}">${safeName}</text>
  <text x="44" y="102" fill="${palette.textSecondary}" font-family="${safeBodyFont}" font-size="14">Design System Specification · ${cleanHeadingName} + ${cleanBodyName} · Modular Ratio ${typography.scaleRatio} · Radius ${tokens.baseRadiusPx}px</text>

  <rect x="${width - 266}" y="54" width="222" height="44" rx="${r}" fill="${palette.accent}" />
  <text x="${width - 155}" y="81" text-anchor="middle" fill="${onAccent}" font-family="${safeHeadingFont}" font-size="13" font-weight="600">Primary CTA · ${accentBtnContrast.ratio.toFixed(2)}:1 ${accentBtnContrast.grade}</text>

  <line x1="44" y1="126" x2="${width - 44}" y2="126" stroke="${palette.border}" stroke-width="1" />
  <text x="44" y="144" fill="${palette.textSecondary}" font-family="${safeHeadingFont}" font-size="12" font-weight="600">Core Semantic Palette</text>
  ${coreSwatches}

  <text x="44" y="310" fill="${palette.textSecondary}" font-family="${safeHeadingFont}" font-size="12" font-weight="600">Accent Tint &amp; Shade Scale (50–950)</text>
  ${rampSwatches}

  <line x1="44" y1="406" x2="${width - 44}" y2="406" stroke="${palette.border}" stroke-width="1" />
  <text x="44" y="432" fill="${palette.textSecondary}" font-family="${safeHeadingFont}" font-size="12" font-weight="600">Typography Scale (${typography.baseSizePx}px Base · Ratio ${typography.scaleRatio})</text>
  ${typePreviewRows.join('')}

  <line x1="44" y1="816" x2="${width - 44}" y2="816" stroke="${palette.border}" stroke-width="1" />
  <text x="44" y="848" fill="${palette.textSecondary}" font-family="${safeMonoFont}" font-size="12">WCAG Body Contrast: ${primaryContrast.ratio.toFixed(2)}:1 (${primaryContrast.grade})   ·   Radii: sm ${radii.sm}px / md ${radii.md}px / lg ${radii.lg}px   ·   Grid: ${tokens.spacingUnitPx}px</text>
  <text x="44" y="876" fill="${palette.textSecondary}" font-family="${safeMonoFont}" font-size="11">Semantic Accents: Success ${palette.success} · Warning ${palette.warning} · Error ${palette.error}</text>
</svg>`;
}
