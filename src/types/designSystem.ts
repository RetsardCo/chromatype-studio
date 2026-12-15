export type ColorRoleKey =
  | 'background'
  | 'surface'
  | 'textPrimary'
  | 'textSecondary'
  | 'accent'
  | 'accentSecondary'
  | 'border'
  | 'success'
  | 'warning'
  | 'error';

export interface ColorPalette {
  background: string;
  surface: string;
  textPrimary: string;
  textSecondary: string;
  accent: string;
  accentSecondary: string;
  border: string;
  success: string;
  warning: string;
  error: string;
}

export interface ColorRoleMeta {
  key: ColorRoleKey;
  label: string;
  cssVar: string;
  description: string;
  group: 'surfaces' | 'brand' | 'semantic';
}

export interface TypographyConfig {
  headingFont: string;
  bodyFont: string;
  monoFont: string;
  baseSizePx: number;
  scaleRatio: number;
  headingWeight: number;
  bodyWeight: number;
  headingLineHeight: number;
  bodyLineHeight: number;
  headingTrackingEm: number;
  bodyTrackingEm: number;
  useFluidClamp: boolean;
}

export interface TokenConfig {
  baseRadiusPx: number;
  shadowStrength: number; // 0 to 2 (0 = flat, 1 = subtle macOS, 2 = elevated)
  spacingUnitPx: number; // typically 4
}

export interface DesignSystem {
  id: string;
  name: string;
  description: string;
  palette: ColorPalette;
  typography: TypographyConfig;
  tokens: TokenConfig;
  isCustom?: boolean;
}

export type WorkspaceTab =
  | 'palette'
  | 'typography'
  | 'contrast'
  | 'tokens'
  | 'preview'
  | 'mockup'
  | 'export';

export type HarmonyMode =
  | 'analogous'
  | 'complementary'
  | 'split-complementary'
  | 'triadic'
  | 'monochromatic';

export type ColorBlindnessMode =
  | 'none'
  | 'protanopia'
  | 'deuteranopia'
  | 'tritanopia'
  | 'achromatopsia';

export type SvgExportLayout =
  | 'website-mockup'
  | 'spec-sheet'
  | 'palette-board'
  | 'scale-strip'
  | 'type-poster';

export type CodeExportFormat = 'css' | 'tailwind' | 'scss' | 'json';
