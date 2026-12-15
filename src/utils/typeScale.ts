import type { TypographyConfig } from '../types/designSystem';

export interface FontOption {
  name: string;
  family: string;
  category: 'Sans' | 'Serif' | 'Display' | 'Mono';
  vibe: string;
}

export interface FontPairingPreset {
  id: string;
  name: string;
  vibe: string;
  headingFont: string;
  bodyFont: string;
  monoFont: string;
  headingWeight: number;
  headingTrackingEm: number;
  scaleRatio: number;
}

export interface ModularScaleRatio {
  label: string;
  value: number;
  interval: string;
}

export interface TypeScaleStep {
  id: 'display' | 'h1' | 'h2' | 'h3' | 'h4' | 'body' | 'small' | 'caption';
  label: string;
  cssVar: string;
  exponent: number;
  sizePx: number;
  sizeRem: number;
  minPx: number;
  clampCss: string;
  lineHeight: number;
  letterSpacingEm: number;
  role: 'heading' | 'body';
}

export const FONT_OPTIONS: FontOption[] = [
  { name: 'Plus Jakarta Sans', family: '"Plus Jakarta Sans", sans-serif', category: 'Sans', vibe: 'Crisp Apple-grade geometric sans' },
  { name: 'DM Sans', family: '"DM Sans", sans-serif', category: 'Sans', vibe: 'Low-contrast modern UI grotesk' },
  { name: 'Outfit', family: '"Outfit", sans-serif', category: 'Sans', vibe: 'Clean geometric product display' },
  { name: 'Manrope', family: '"Manrope", sans-serif', category: 'Sans', vibe: 'Precision technical sans-serif' },
  { name: 'Public Sans', family: '"Public Sans", sans-serif', category: 'Sans', vibe: 'Neutral civic & editorial clarity' },
  { name: 'Sora', family: '"Sora", sans-serif', category: 'Display', vibe: 'Architectural modern interface sans' },
  { name: 'Bricolage Grotesque', family: '"Bricolage Grotesque", sans-serif', category: 'Display', vibe: 'Expressive studio neo-grotesk' },
  { name: 'Playfair Display', family: '"Playfair Display", serif', category: 'Serif', vibe: 'High-contrast luxury editorial serif' },
  { name: 'Fraunces', family: '"Fraunces", serif', category: 'Serif', vibe: 'Soft organic optical serif' },
  { name: 'Cormorant Garamond', family: '"Cormorant Garamond", serif', category: 'Serif', vibe: 'Refined museum-grade serif' },
  { name: 'Source Serif 4', family: '"Source Serif 4", serif', category: 'Serif', vibe: 'Crisp long-form reading serif' },
  { name: 'Lora', family: '"Lora", serif', category: 'Serif', vibe: 'Balanced calligraphic prose serif' },
  { name: 'JetBrains Mono', family: '"JetBrains Mono", monospace', category: 'Mono', vibe: 'Developer code & tabular metrics' },
  { name: 'IBM Plex Mono', family: '"IBM Plex Mono", monospace', category: 'Mono', vibe: 'Swiss technical monospace' },
];

export const FONT_PAIRINGS: FontPairingPreset[] = [
  {
    id: 'cupertino-clean',
    name: 'Cupertino Geometric',
    vibe: 'Product UI & SaaS',
    headingFont: 'Plus Jakarta Sans',
    bodyFont: 'DM Sans',
    monoFont: 'JetBrains Mono',
    headingWeight: 700,
    headingTrackingEm: -0.025,
    scaleRatio: 1.25,
  },
  {
    id: 'kyoto-editorial',
    name: 'Kyoto Editorial',
    vibe: 'Luxury & Publishing',
    headingFont: 'Playfair Display',
    bodyFont: 'DM Sans',
    monoFont: 'IBM Plex Mono',
    headingWeight: 600,
    headingTrackingEm: -0.02,
    scaleRatio: 1.333,
  },
  {
    id: 'atelier-organic',
    name: 'Atelier Serif',
    vibe: 'Warm Brand & Storytelling',
    headingFont: 'Fraunces',
    bodyFont: 'Public Sans',
    monoFont: 'JetBrains Mono',
    headingWeight: 600,
    headingTrackingEm: -0.025,
    scaleRatio: 1.25,
  },
  {
    id: 'swiss-grotesk',
    name: 'Swiss Architectural',
    vibe: 'Design Systems & Studios',
    headingFont: 'Bricolage Grotesque',
    bodyFont: 'Manrope',
    monoFont: 'IBM Plex Mono',
    headingWeight: 700,
    headingTrackingEm: -0.03,
    scaleRatio: 1.25,
  },
  {
    id: 'nordic-minimal',
    name: 'Nordic Precision',
    vibe: 'Fintech & Dashboards',
    headingFont: 'Outfit',
    bodyFont: 'Plus Jakarta Sans',
    monoFont: 'JetBrains Mono',
    headingWeight: 600,
    headingTrackingEm: -0.02,
    scaleRatio: 1.2,
  },
  {
    id: 'literary-gallery',
    name: 'Gallery Monograph',
    vibe: 'Art & Longform Prose',
    headingFont: 'Cormorant Garamond',
    bodyFont: 'Source Serif 4',
    monoFont: 'IBM Plex Mono',
    headingWeight: 600,
    headingTrackingEm: -0.01,
    scaleRatio: 1.333,
  },
];

export const MODULAR_SCALE_RATIOS: ModularScaleRatio[] = [
  { label: 'Minor Second', value: 1.067, interval: '15:16' },
  { label: 'Major Second', value: 1.125, interval: '8:9' },
  { label: 'Minor Third', value: 1.2, interval: '5:6' },
  { label: 'Major Third', value: 1.25, interval: '4:5' },
  { label: 'Perfect Fourth', value: 1.333, interval: '3:4' },
  { label: 'Augmented Fourth', value: 1.414, interval: '1:√2' },
  { label: 'Perfect Fifth', value: 1.5, interval: '2:3' },
  { label: 'Golden Ratio', value: 1.618, interval: 'φ' },
];

export function getFontFamilyStack(fontName: string): string {
  const found = FONT_OPTIONS.find((f) => f.name === fontName);
  return found ? found.family : `"${fontName}", sans-serif`;
}

/**
 * Generates CSS clamp(minRem, preferred, maxRem) between 375px and 1280px viewports
 */
export function buildFluidClamp(minPx: number, maxPx: number, minVw = 375, maxVw = 1280): string {
  const minRem = Number((minPx / 16).toFixed(3));
  const maxRem = Number((maxPx / 16).toFixed(3));
  if (Math.abs(maxPx - minPx) < 0.5) {
    return `${maxRem}rem`;
  }
  const slope = (maxPx - minPx) / (maxVw - minVw);
  const yAxisIntersection = -minVw * slope + minPx;
  const interceptRem = Number((yAxisIntersection / 16).toFixed(3));
  const slopeVw = Number((slope * 100).toFixed(3));
  const sign = interceptRem >= 0 ? '+' : '-';
  return `clamp(${minRem}rem, ${slopeVw}vw ${sign} ${Math.abs(interceptRem)}rem, ${maxRem}rem)`;
}

export function computeTypeScale(config: TypographyConfig): TypeScaleStep[] {
  const defs: Array<{
    id: TypeScaleStep['id'];
    label: string;
    cssVar: string;
    exponent: number;
    role: 'heading' | 'body';
    mobileFactor: number;
    lhOffset: number;
    trackingMul: number;
  }> = [
    { id: 'display', label: 'Display', cssVar: '--text-display', exponent: 4, role: 'heading', mobileFactor: 0.68, lhOffset: -0.06, trackingMul: 1.2 },
    { id: 'h1', label: 'Heading 1', cssVar: '--text-h1', exponent: 3, role: 'heading', mobileFactor: 0.74, lhOffset: -0.03, trackingMul: 1.0 },
    { id: 'h2', label: 'Heading 2', cssVar: '--text-h2', exponent: 2, role: 'heading', mobileFactor: 0.82, lhOffset: 0.02, trackingMul: 0.8 },
    { id: 'h3', label: 'Heading 3', cssVar: '--text-h3', exponent: 1, role: 'heading', mobileFactor: 0.9, lhOffset: 0.08, trackingMul: 0.5 },
    { id: 'h4', label: 'Heading 4', cssVar: '--text-h4', exponent: 0.5, role: 'heading', mobileFactor: 0.95, lhOffset: 0.14, trackingMul: 0.25 },
    { id: 'body', label: 'Body Base', cssVar: '--text-body', exponent: 0, role: 'body', mobileFactor: 1.0, lhOffset: 0, trackingMul: 1.0 },
    { id: 'small', label: 'Body Small', cssVar: '--text-sm', exponent: -0.75, role: 'body', mobileFactor: 1.0, lhOffset: -0.05, trackingMul: 1.0 },
    { id: 'caption', label: 'Caption', cssVar: '--text-xs', exponent: -1.35, role: 'body', mobileFactor: 1.0, lhOffset: -0.1, trackingMul: 1.1 },
  ];

  return defs.map((def) => {
    const rawPx = config.baseSizePx * Math.pow(config.scaleRatio, def.exponent);
    const sizePx = Number(Math.max(11, Math.min(96, rawPx)).toFixed(1));
    const sizeRem = Number((sizePx / 16).toFixed(3));
    const minPx = Number(Math.max(11, sizePx * def.mobileFactor).toFixed(1));
    const clampCss = buildFluidClamp(minPx, sizePx);

    const baseLh = def.role === 'heading' ? config.headingLineHeight : config.bodyLineHeight;
    const lineHeight = Number(Math.max(1.02, Math.min(1.85, baseLh + def.lhOffset)).toFixed(2));
    const baseTracking = def.role === 'heading' ? config.headingTrackingEm : config.bodyTrackingEm;
    const letterSpacingEm = Number((baseTracking * def.trackingMul).toFixed(3));

    return {
      id: def.id,
      label: def.label,
      cssVar: def.cssVar,
      exponent: def.exponent,
      sizePx,
      sizeRem,
      minPx,
      clampCss,
      lineHeight,
      letterSpacingEm,
      role: def.role,
    };
  });
}
