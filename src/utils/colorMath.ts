import type { ColorBlindnessMode, ColorPalette, ColorRoleMeta, HarmonyMode } from '../types/designSystem';

export interface RgbColor {
  r: number; // 0..255
  g: number; // 0..255
  b: number; // 0..255
}

export interface HslColor {
  h: number; // 0..360
  s: number; // 0..100
  l: number; // 0..100
}

export interface OklchColor {
  l: number; // 0..1
  c: number; // 0..0.4
  h: number; // 0..360
}

export interface ContrastResult {
  ratio: number;
  aaNormal: boolean; // >= 4.5
  aaLarge: boolean; // >= 3.0
  aaaNormal: boolean; // >= 7.0
  aaaLarge: boolean; // >= 4.5
  grade: 'AAA' | 'AA' | 'AA Large' | 'Fail';
}

export interface ScaleStep {
  step: number;
  hex: string;
  hsl: HslColor;
  textOnStep: '#FFFFFF' | '#111113';
  contrastWithText: number;
}

export const COLOR_ROLE_METADATA: ColorRoleMeta[] = [
  {
    key: 'background',
    label: 'Canvas Background',
    cssVar: '--color-bg',
    description: 'Primary page viewport background (60% budget)',
    group: 'surfaces',
  },
  {
    key: 'surface',
    label: 'Card Surface',
    cssVar: '--color-surface',
    description: 'Elevated cards, sidebars, and panels (30% budget)',
    group: 'surfaces',
  },
  {
    key: 'border',
    label: 'Hairline Border',
    cssVar: '--color-border',
    description: 'Subtle dividers, input outlines, and card edges',
    group: 'surfaces',
  },
  {
    key: 'textPrimary',
    label: 'Primary Ink',
    cssVar: '--color-text-primary',
    description: 'Headings, body copy, and primary UI labels',
    group: 'surfaces',
  },
  {
    key: 'textSecondary',
    label: 'Secondary Ink',
    cssVar: '--color-text-secondary',
    description: 'Muted metadata, captions, and supporting copy',
    group: 'surfaces',
  },
  {
    key: 'accent',
    label: 'Primary Accent',
    cssVar: '--color-accent',
    description: 'Primary buttons, focus rings, and active links (10% budget)',
    group: 'brand',
  },
  {
    key: 'accentSecondary',
    label: 'Secondary Accent',
    cssVar: '--color-accent-secondary',
    description: 'Hover states, chart accents, and supporting highlights',
    group: 'brand',
  },
  {
    key: 'success',
    label: 'Success',
    cssVar: '--color-success',
    description: 'Positive confirmations, completed checks, and growth',
    group: 'semantic',
  },
  {
    key: 'warning',
    label: 'Warning',
    cssVar: '--color-warning',
    description: 'Caution notices, approaching limits, and attention',
    group: 'semantic',
  },
  {
    key: 'error',
    label: 'Destructive',
    cssVar: '--color-error',
    description: 'Validation errors, failed checks, and destructive actions',
    group: 'semantic',
  },
];

export function clamp(val: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, val));
}

export function normalizeHex(input: string): string | null {
  const cleaned = input.trim().replace(/^#/, '');
  if (/^[0-9a-fA-F]{3}$/.test(cleaned)) {
    const expanded = cleaned
      .split('')
      .map((ch) => ch + ch)
      .join('');
    return `#${expanded.toUpperCase()}`;
  }
  if (/^[0-9a-fA-F]{6}$/.test(cleaned)) {
    return `#${cleaned.toUpperCase()}`;
  }
  return null;
}

export function hexToRgb(hex: string): RgbColor {
  const normalized = normalizeHex(hex) ?? '#000000';
  const raw = normalized.slice(1);
  return {
    r: parseInt(raw.slice(0, 2), 16),
    g: parseInt(raw.slice(2, 4), 16),
    b: parseInt(raw.slice(4, 6), 16),
  };
}

export function rgbToHex({ r, g, b }: RgbColor): string {
  const toHex = (n: number) => clamp(Math.round(n), 0, 255).toString(16).padStart(2, '0');
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`.toUpperCase();
}

export function rgbToHsl({ r, g, b }: RgbColor): HslColor {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const delta = max - min;
  const l = (max + min) / 2;

  let h = 0;
  let s = 0;

  if (delta !== 0) {
    s = delta / (1 - Math.abs(2 * l - 1));
    switch (max) {
      case rn:
        h = ((gn - bn) / delta) % 6;
        break;
      case gn:
        h = (bn - rn) / delta + 2;
        break;
      default:
        h = (rn - gn) / delta + 4;
        break;
    }
    h *= 60;
    if (h < 0) h += 360;
  }

  return {
    h: Math.round(h),
    s: Math.round(s * 100),
    l: Math.round(l * 100),
  };
}

export function hslToRgb({ h, s, l }: HslColor): RgbColor {
  const hn = ((h % 360) + 360) % 360;
  const sn = clamp(s, 0, 100) / 100;
  const ln = clamp(l, 0, 100) / 100;

  const c = (1 - Math.abs(2 * ln - 1)) * sn;
  const x = c * (1 - Math.abs(((hn / 60) % 2) - 1));
  const m = ln - c / 2;

  let r1 = 0;
  let g1 = 0;
  let b1 = 0;

  if (hn < 60) [r1, g1, b1] = [c, x, 0];
  else if (hn < 120) [r1, g1, b1] = [x, c, 0];
  else if (hn < 180) [r1, g1, b1] = [0, c, x];
  else if (hn < 240) [r1, g1, b1] = [0, x, c];
  else if (hn < 300) [r1, g1, b1] = [x, 0, c];
  else [r1, g1, b1] = [c, 0, x];

  return {
    r: Math.round((r1 + m) * 255),
    g: Math.round((g1 + m) * 255),
    b: Math.round((b1 + m) * 255),
  };
}

export function hexToHsl(hex: string): HslColor {
  return rgbToHsl(hexToRgb(hex));
}

export function hslToHex(hsl: HslColor): string {
  return rgbToHex(hslToRgb(hsl));
}

function srgbToLinear(channel: number): number {
  const c = channel / 255;
  return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
}

/**
 * Convert Hex color to perceptual OKLCH (Björn Ottosson's Oklab transform)
 */
export function hexToOklch(hex: string): OklchColor {
  const { r, g, b } = hexToRgb(hex);
  const lr = srgbToLinear(r);
  const lg = srgbToLinear(g);
  const lb = srgbToLinear(b);

  const l_ = Math.cbrt(0.4122214708 * lr + 0.5363325363 * lg + 0.0514459929 * lb);
  const m_ = Math.cbrt(0.2119034982 * lr + 0.6806995451 * lg + 0.1073969566 * lb);
  const s_ = Math.cbrt(0.0883024619 * lr + 0.2817188376 * lg + 0.6299787005 * lb);

  const L = 0.2104542553 * l_ + 0.793617785 * m_ - 0.0040720468 * s_;
  const a = 1.9779984951 * l_ - 2.428592205 * m_ + 0.4505937099 * s_;
  const bVal = 0.0259040371 * l_ + 0.7827717662 * m_ - 0.808675766 * s_;

  const C = Math.sqrt(a * a + bVal * bVal);
  let H = (Math.atan2(bVal, a) * 180) / Math.PI;
  if (H < 0) H += 360;

  return {
    l: Number(clamp(L, 0, 1).toFixed(3)),
    c: Number(clamp(C, 0, 0.4).toFixed(3)),
    h: C < 0.001 ? 0 : Math.round(H),
  };
}

export function formatOklch(hex: string): string {
  const { l, c, h } = hexToOklch(hex);
  return `oklch(${(l * 100).toFixed(1)}% ${c.toFixed(3)} ${h})`;
}

export function formatRgb(hex: string): string {
  const { r, g, b } = hexToRgb(hex);
  return `rgb(${r}, ${g}, ${b})`;
}

export function formatHsl(hex: string): string {
  const { h, s, l } = hexToHsl(hex);
  return `hsl(${h}, ${s}%, ${l}%)`;
}

/**
 * WCAG 2.1 Relative Luminance (0..1)
 */
export function getRelativeLuminance(hex: string): number {
  const { r, g, b } = hexToRgb(hex);
  const rLin = srgbToLinear(r);
  const gLin = srgbToLinear(g);
  const bLin = srgbToLinear(b);
  return 0.2126 * rLin + 0.7152 * gLin + 0.0722 * bLin;
}

/**
 * WCAG 2.1 Contrast Ratio (1..21)
 */
export function getContrastRatio(hex1: string, hex2: string): number {
  const l1 = getRelativeLuminance(hex1);
  const l2 = getRelativeLuminance(hex2);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return Number(((lighter + 0.05) / (darker + 0.05)).toFixed(2));
}

export function evaluateContrast(fgHex: string, bgHex: string): ContrastResult {
  const ratio = getContrastRatio(fgHex, bgHex);
  const aaLarge = ratio >= 3.0;
  const aaNormal = ratio >= 4.5;
  const aaaLarge = ratio >= 4.5;
  const aaaNormal = ratio >= 7.0;

  let grade: ContrastResult['grade'] = 'Fail';
  if (aaaNormal) grade = 'AAA';
  else if (aaNormal) grade = 'AA';
  else if (aaLarge) grade = 'AA Large';

  return { ratio, aaNormal, aaLarge, aaaNormal, aaaLarge, grade };
}

/**
 * Picks crisp accessible text color (#FFFFFF or #111113) for a given fill surface
 */
export function getOptimalOnColor(bgHex: string): '#FFFFFF' | '#111113' {
  const whiteRatio = getContrastRatio('#FFFFFF', bgHex);
  const darkRatio = getContrastRatio('#111113', bgHex);
  return whiteRatio >= darkRatio ? '#FFFFFF' : '#111113';
}

/**
 * Automatically adjusts a foreground color's lightness while preserving its hue/saturation
 * to achieve at least `targetRatio` (e.g., 4.5 for AA or 7.0 for AAA) against `bgHex`.
 */
export function autoFixContrast(fgHex: string, bgHex: string, targetRatio = 4.5): string {
  const current = getContrastRatio(fgHex, bgHex);
  if (current >= targetRatio) return normalizeHex(fgHex) ?? fgHex;

  const bgLum = getRelativeLuminance(bgHex);
  const fgHsl = hexToHsl(fgHex);

  // Try moving toward darker (if bg is light) or lighter (if bg is dark)
  const preferDarker = bgLum > 0.179;
  const directions = preferDarker ? [-1, 1] : [1, -1];

  let bestHex = normalizeHex(fgHex) ?? fgHex;
  let bestRatio = current;

  for (const dir of directions) {
    for (let step = 1; step <= 100; step++) {
      const nextL = clamp(fgHsl.l + dir * step, 0, 100);
      // Slightly tame saturation at extreme lightness to keep colors sophisticated
      const satFactor = nextL < 15 || nextL > 92 ? Math.min(fgHsl.s, 75) : fgHsl.s;
      const candidate = hslToHex({ h: fgHsl.h, s: satFactor, l: nextL });
      const ratio = getContrastRatio(candidate, bgHex);
      if (ratio > bestRatio) {
        bestRatio = ratio;
        bestHex = candidate;
      }
      if (ratio >= targetRatio) {
        return candidate;
      }
      if (nextL === 0 || nextL === 100) break;
    }
  }

  return bestHex;
}

/**
 * Generates an 11-step Tailwind-compatible tint/shade scale (50..950) from any base color
 */
export function generateTintScale(baseHex: string): ScaleStep[] {
  const { h, s } = hexToHsl(baseHex);
  const targets: Array<{ step: number; l: number; sMul: number }> = [
    { step: 50, l: 97, sMul: 0.55 },
    { step: 100, l: 94, sMul: 0.72 },
    { step: 200, l: 86, sMul: 0.85 },
    { step: 300, l: 75, sMul: 0.94 },
    { step: 400, l: 62, sMul: 0.98 },
    { step: 500, l: 50, sMul: 1.0 },
    { step: 600, l: 41, sMul: 1.0 },
    { step: 700, l: 33, sMul: 0.96 },
    { step: 800, l: 25, sMul: 0.9 },
    { step: 900, l: 17, sMul: 0.82 },
    { step: 950, l: 10, sMul: 0.75 },
  ];

  return targets.map(({ step, l, sMul }) => {
    const adjustedS = clamp(Math.round(s * sMul), 0, 100);
    const hsl: HslColor = { h, s: adjustedS, l };
    const hex = hslToHex(hsl);
    const textOnStep = getOptimalOnColor(hex);
    const contrastWithText = getContrastRatio(textOnStep, hex);
    return { step, hex, hsl, textOnStep, contrastWithText };
  });
}

/**
 * Generates a cohesive full ColorPalette from a base accent color and harmony mode.
 * Respects locked roles so designers can lock specific swatches while exploring.
 */
export function generateHarmonyPalette(
  baseAccentHex: string,
  mode: HarmonyMode,
  darkTheme: boolean,
  currentPalette?: ColorPalette,
  lockedRoles?: Set<keyof ColorPalette>
): ColorPalette {
  const baseHsl = hexToHsl(baseAccentHex);
  const hue = baseHsl.h;
  const sat = clamp(baseHsl.s, 42, 92);
  const accentL = darkTheme ? clamp(baseHsl.l, 52, 66) : clamp(baseHsl.l, 38, 52);

  let secondaryHue = hue;
  switch (mode) {
    case 'analogous':
      secondaryHue = (hue + 28) % 360;
      break;
    case 'complementary':
      secondaryHue = (hue + 180) % 360;
      break;
    case 'split-complementary':
      secondaryHue = (hue + 150) % 360;
      break;
    case 'triadic':
      secondaryHue = (hue + 120) % 360;
      break;
    case 'monochromatic':
      secondaryHue = hue;
      break;
  }

  // Sophisticated neutral tint (<5% saturation) harmonized to the brand hue
  const neutralSat = darkTheme ? 6 : 4;

  const accent = hslToHex({ h: hue, s: sat, l: accentL });
  const accentSecondary = hslToHex({
    h: secondaryHue,
    s: mode === 'monochromatic' ? clamp(sat - 16, 20, 85) : clamp(sat - 6, 36, 86),
    l: mode === 'monochromatic' ? (darkTheme ? clamp(accentL + 14, 62, 78) : clamp(accentL - 12, 24, 42)) : accentL,
  });

  const background = darkTheme
    ? hslToHex({ h: hue, s: neutralSat, l: 8 })
    : hslToHex({ h: hue, s: neutralSat, l: 97 });

  const surface = darkTheme
    ? hslToHex({ h: hue, s: neutralSat, l: 13 })
    : '#FFFFFF';

  const border = darkTheme
    ? hslToHex({ h: hue, s: neutralSat, l: 23 })
    : hslToHex({ h: hue, s: neutralSat + 2, l: 88 });

  const textPrimary = darkTheme
    ? hslToHex({ h: hue, s: 4, l: 95 })
    : hslToHex({ h: hue, s: 8, l: 12 });

  const textSecondary = darkTheme
    ? hslToHex({ h: hue, s: 5, l: 67 })
    : hslToHex({ h: hue, s: 6, l: 40 });

  const generated: ColorPalette = {
    background,
    surface,
    border,
    textPrimary,
    textSecondary,
    accent,
    accentSecondary,
    success: darkTheme ? '#30D158' : '#15803D',
    warning: darkTheme ? '#FF9F0A' : '#B45309',
    error: darkTheme ? '#FF453A' : '#DC2626',
  };

  if (currentPalette && lockedRoles && lockedRoles.size > 0) {
    (Object.keys(generated) as Array<keyof ColorPalette>).forEach((role) => {
      if (lockedRoles.has(role)) {
        generated[role] = currentPalette[role];
      }
    });
  }

  return generated;
}

/**
 * Simulates color vision deficiency using Brettel/Machado-inspired sRGB linear matrices.
 */
export function simulateColorBlindness(hex: string, mode: ColorBlindnessMode): string {
  if (mode === 'none') return normalizeHex(hex) ?? hex;

  const { r, g, b } = hexToRgb(hex);
  const matrices: Record<Exclude<ColorBlindnessMode, 'none'>, number[][]> = {
    protanopia: [
      [0.567, 0.433, 0.0],
      [0.558, 0.442, 0.0],
      [0.0, 0.242, 0.758],
    ],
    deuteranopia: [
      [0.625, 0.375, 0.0],
      [0.7, 0.3, 0.0],
      [0.0, 0.3, 0.7],
    ],
    tritanopia: [
      [0.95, 0.05, 0.0],
      [0.0, 0.433, 0.567],
      [0.0, 0.475, 0.525],
    ],
    achromatopsia: [
      [0.299, 0.587, 0.114],
      [0.299, 0.587, 0.114],
      [0.299, 0.587, 0.114],
    ],
  };

  const m = matrices[mode];
  return rgbToHex({
    r: r * m[0][0] + g * m[0][1] + b * m[0][2],
    g: r * m[1][0] + g * m[1][1] + b * m[1][2],
    b: r * m[2][0] + g * m[2][1] + b * m[2][2],
  });
}

export function simulatePaletteVision(palette: ColorPalette, mode: ColorBlindnessMode): ColorPalette {
  if (mode === 'none') return palette;
  const result = { ...palette };
  (Object.keys(palette) as Array<keyof ColorPalette>).forEach((key) => {
    result[key] = simulateColorBlindness(palette[key], mode);
  });
  return result;
}
