import { useState } from 'react';
import { Check, Copy } from 'lucide-react';
import type { ColorPalette, TypographyConfig } from '../types/designSystem';
import {
  FONT_OPTIONS,
  FONT_PAIRINGS,
  MODULAR_SCALE_RATIOS,
  computeTypeScale,
  getFontFamilyStack,
} from '../utils/typeScale';

interface TypographyViewProps {
  typography: TypographyConfig;
  palette: ColorPalette;
  onUpdateTypography: (patch: Partial<TypographyConfig>) => void;
  onNotify: (message: string) => void;
}

export function TypographyView({
  typography,
  palette,
  onUpdateTypography,
  onNotify,
}: TypographyViewProps) {
  const [sampleText, setSampleText] = useState('Clarity through intentional scale and proportion');
  const [copiedStep, setCopiedStep] = useState<string | null>(null);

  const steps = computeTypeScale(typography);
  const headingStack = getFontFamilyStack(typography.headingFont);
  const bodyStack = getFontFamilyStack(typography.bodyFont);
  const monoStack = getFontFamilyStack(typography.monoFont);

  const displayFonts = FONT_OPTIONS.filter((f) => f.category !== 'Mono');
  const monoFonts = FONT_OPTIONS.filter((f) => f.category === 'Mono');

  const copyCssRule = async (text: string, id: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedStep(id);
      onNotify(`Copied CSS rule for ${id}`);
      setTimeout(() => setCopiedStep(null), 1500);
    } catch {
      onNotify('Copied CSS rule');
    }
  };

  return (
    <div className="space-y-8">
      {/* Curated Font Pairings Strip */}
      <section className="space-y-3" aria-label="Curated font pairings">
        <div className="flex items-center justify-between">
          <h2 className="font-studio-display text-sm font-semibold text-[#1D1D1F] dark:text-[#F5F5F7]">
            Curated Type Pairings
          </h2>
          <span className="text-xs text-[#6E6E73] dark:text-[#8E8E93]">
            One-click display, prose, and monospace harmonies
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3">
          {FONT_PAIRINGS.map((pairing) => {
            const isActive =
              typography.headingFont === pairing.headingFont &&
              typography.bodyFont === pairing.bodyFont;
            return (
              <button
                key={pairing.id}
                type="button"
                onClick={() => {
                  onUpdateTypography({
                    headingFont: pairing.headingFont,
                    bodyFont: pairing.bodyFont,
                    monoFont: pairing.monoFont,
                    headingWeight: pairing.headingWeight,
                    headingTrackingEm: pairing.headingTrackingEm,
                    scaleRatio: pairing.scaleRatio,
                  });
                  onNotify(`Applied ${pairing.name} pairing`);
                }}
                className={`p-4 rounded-xl text-left bg-white dark:bg-[#232326] border transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0071E3] ${
                  isActive
                    ? 'border-[#0071E3] dark:border-[#0A84FF] ring-2 ring-[#0071E3]/20'
                    : 'border-black/[0.08] dark:border-white/[0.08] hover:border-black/20 dark:hover:border-white/20'
                }`}
              >
                <div
                  className="text-lg text-[#1D1D1F] dark:text-[#F5F5F7] truncate"
                  style={{
                    fontFamily: getFontFamilyStack(pairing.headingFont),
                    fontWeight: pairing.headingWeight,
                  }}
                >
                  {pairing.name}
                </div>
                <div className="mt-1.5 flex items-center gap-1.5 text-xs text-[#6E6E73] dark:text-[#A1A1A6]">
                  <span className="truncate">{pairing.headingFont}</span>
                  <span aria-hidden="true">·</span>
                  <span className="truncate">{pairing.bodyFont}</span>
                </div>
                <div className="mt-1 text-[11px] text-[#8E8E93]">
                  {pairing.vibe} · Ratio {pairing.scaleRatio}
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Main Controls + Live Type Specimen */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Controls Column */}
        <section
          aria-label="Typography controls"
          className="xl:col-span-4 p-5 rounded-2xl bg-white dark:bg-[#232326] border border-black/[0.08] dark:border-white/[0.08] space-y-5"
        >
          <h2 className="font-studio-display text-sm font-semibold text-[#1D1D1F] dark:text-[#F5F5F7]">
            Scale &amp; Family Controls
          </h2>

          <div className="space-y-3.5">
            <div>
              <label
                htmlFor="heading-font-select"
                className="block text-xs font-medium text-[#6E6E73] dark:text-[#A1A1A6] mb-1"
              >
                Display / Heading Family
              </label>
              <select
                id="heading-font-select"
                value={typography.headingFont}
                onChange={(e) => onUpdateTypography({ headingFont: e.target.value })}
                className="w-full px-3 py-2 rounded-lg text-sm bg-[#F5F5F7] dark:bg-[#1C1C1E] border border-black/10 dark:border-white/10 text-[#1D1D1F] dark:text-[#F5F5F7] focus:outline-none focus:ring-2 focus:ring-[#0071E3]"
              >
                {displayFonts.map((f) => (
                  <option key={f.name} value={f.name}>
                    {f.name} ({f.category})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="body-font-select"
                className="block text-xs font-medium text-[#6E6E73] dark:text-[#A1A1A6] mb-1"
              >
                Body Prose Family
              </label>
              <select
                id="body-font-select"
                value={typography.bodyFont}
                onChange={(e) => onUpdateTypography({ bodyFont: e.target.value })}
                className="w-full px-3 py-2 rounded-lg text-sm bg-[#F5F5F7] dark:bg-[#1C1C1E] border border-black/10 dark:border-white/10 text-[#1D1D1F] dark:text-[#F5F5F7] focus:outline-none focus:ring-2 focus:ring-[#0071E3]"
              >
                {displayFonts.map((f) => (
                  <option key={f.name} value={f.name}>
                    {f.name} ({f.category})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="mono-font-select"
                className="block text-xs font-medium text-[#6E6E73] dark:text-[#A1A1A6] mb-1"
              >
                Monospace / Data Family
              </label>
              <select
                id="mono-font-select"
                value={typography.monoFont}
                onChange={(e) => onUpdateTypography({ monoFont: e.target.value })}
                className="w-full px-3 py-2 rounded-lg text-sm bg-[#F5F5F7] dark:bg-[#1C1C1E] border border-black/10 dark:border-white/10 text-[#1D1D1F] dark:text-[#F5F5F7] focus:outline-none focus:ring-2 focus:ring-[#0071E3]"
              >
                {monoFonts.map((f) => (
                  <option key={f.name} value={f.name}>
                    {f.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="modular-ratio-select"
                className="block text-xs font-medium text-[#6E6E73] dark:text-[#A1A1A6] mb-1"
              >
                Modular Scale Ratio
              </label>
              <select
                id="modular-ratio-select"
                value={typography.scaleRatio}
                onChange={(e) => onUpdateTypography({ scaleRatio: Number(e.target.value) })}
                className="w-full px-3 py-2 rounded-lg text-sm font-mono tabular-nums bg-[#F5F5F7] dark:bg-[#1C1C1E] border border-black/10 dark:border-white/10 text-[#1D1D1F] dark:text-[#F5F5F7] focus:outline-none focus:ring-2 focus:ring-[#0071E3]"
              >
                {MODULAR_SCALE_RATIOS.map((r) => (
                  <option key={r.label} value={r.value}>
                    {r.value.toFixed(3)} — {r.label} ({r.interval})
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Numeric Sliders */}
          <div className="pt-4 border-t border-black/[0.08] dark:border-white/[0.08] space-y-4">
            <div>
              <div className="flex justify-between text-xs mb-1.5">
                <label htmlFor="base-size-slider" className="font-medium text-[#3A3A3C] dark:text-[#D1D1D6]">
                  Base Body Size
                </label>
                <span className="font-mono tabular-nums text-[#6E6E73] dark:text-[#A1A1A6]">
                  {typography.baseSizePx}px ({(typography.baseSizePx / 16).toFixed(2)}rem)
                </span>
              </div>
              <input
                id="base-size-slider"
                type="range"
                min={14}
                max={20}
                step={1}
                value={typography.baseSizePx}
                onChange={(e) => onUpdateTypography({ baseSizePx: Number(e.target.value) })}
                className="w-full mac-slider bg-black/15 dark:bg-white/20"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs mb-1.5">
                <label htmlFor="heading-lh-slider" className="font-medium text-[#3A3A3C] dark:text-[#D1D1D6]">
                  Heading Line Height
                </label>
                <span className="font-mono tabular-nums text-[#6E6E73] dark:text-[#A1A1A6]">
                  {typography.headingLineHeight.toFixed(2)}
                </span>
              </div>
              <input
                id="heading-lh-slider"
                type="range"
                min={1.0}
                max={1.45}
                step={0.02}
                value={typography.headingLineHeight}
                onChange={(e) => onUpdateTypography({ headingLineHeight: Number(e.target.value) })}
                className="w-full mac-slider bg-black/15 dark:bg-white/20"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs mb-1.5">
                <label htmlFor="body-lh-slider" className="font-medium text-[#3A3A3C] dark:text-[#D1D1D6]">
                  Body Line Height
                </label>
                <span className="font-mono tabular-nums text-[#6E6E73] dark:text-[#A1A1A6]">
                  {typography.bodyLineHeight.toFixed(2)}
                </span>
              </div>
              <input
                id="body-lh-slider"
                type="range"
                min={1.35}
                max={1.85}
                step={0.05}
                value={typography.bodyLineHeight}
                onChange={(e) => onUpdateTypography({ bodyLineHeight: Number(e.target.value) })}
                className="w-full mac-slider bg-black/15 dark:bg-white/20"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs mb-1.5">
                <label htmlFor="heading-tracking-slider" className="font-medium text-[#3A3A3C] dark:text-[#D1D1D6]">
                  Heading Tracking
                </label>
                <span className="font-mono tabular-nums text-[#6E6E73] dark:text-[#A1A1A6]">
                  {typography.headingTrackingEm.toFixed(3)}em
                </span>
              </div>
              <input
                id="heading-tracking-slider"
                type="range"
                min={-0.05}
                max={0.04}
                step={0.005}
                value={typography.headingTrackingEm}
                onChange={(e) => onUpdateTypography({ headingTrackingEm: Number(e.target.value) })}
                className="w-full mac-slider bg-black/15 dark:bg-white/20"
              />
            </div>
          </div>

          {/* Fluid Clamp Toggle */}
          <div className="pt-4 border-t border-black/[0.08] dark:border-white/[0.08] flex items-center justify-between gap-3">
            <div>
              <div className="text-xs font-semibold text-[#1D1D1F] dark:text-[#F5F5F7]">
                Responsive Fluid clamp()
              </div>
              <div className="text-[11px] text-[#6E6E73] dark:text-[#A1A1A6]">
                Scale automatically between 375px &amp; 1280px
              </div>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={typography.useFluidClamp}
              aria-label="Enable responsive fluid clamp typography"
              onClick={() => onUpdateTypography({ useFluidClamp: !typography.useFluidClamp })}
              className={`relative w-10 h-6 rounded-full transition-colors duration-150 shrink-0 ${
                typography.useFluidClamp ? 'bg-[#0071E3]' : 'bg-black/20 dark:bg-white/20'
              }`}
            >
              <span
                className="block w-5 h-5 rounded-full bg-white shadow-xs transition-transform duration-150"
                style={{
                  transform: typography.useFluidClamp ? 'translateX(18px)' : 'translateX(2px)',
                }}
              />
            </button>
          </div>
        </section>

        {/* Live Editable Specimen Column */}
        <section
          aria-label="Live type scale specimen"
          className="xl:col-span-8 p-6 rounded-2xl border border-black/[0.08] dark:border-white/[0.08] space-y-6"
          style={{
            backgroundColor: palette.surface,
            color: palette.textPrimary,
          }}
        >
          <div
            className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b"
            style={{ borderColor: palette.border }}
          >
            <div className="flex-1 min-w-[220px]">
              <label htmlFor="specimen-sample-input" className="sr-only">
                Live specimen preview text
              </label>
              <input
                id="specimen-sample-input"
                type="text"
                value={sampleText}
                onChange={(e) => setSampleText(e.target.value)}
                placeholder="Type custom preview headline..."
                className="w-full px-3 py-1.5 rounded-lg text-xs border focus:outline-none focus:ring-2 focus:ring-[#0071E3]"
                style={{
                  backgroundColor: palette.background,
                  borderColor: palette.border,
                  color: palette.textPrimary,
                }}
              />
            </div>
            <div
              className="text-xs font-mono tabular-nums"
              style={{ color: palette.textSecondary, fontFamily: monoStack }}
            >
              {typography.headingFont} / {typography.bodyFont}
            </div>
          </div>

          <div className="divide-y" style={{ borderColor: palette.border }}>
            {steps.map((step) => {
              const isHeading = step.role === 'heading';
              const cssSnippet = `font-size: ${
                typography.useFluidClamp ? step.clampCss : `${step.sizeRem}rem`
              }; line-height: ${step.lineHeight}; letter-spacing: ${step.letterSpacingEm}em;`;

              return (
                <div
                  key={step.id}
                  data-testid={`type-step-${step.id}`}
                  className="py-5 first:pt-1 last:pb-1 space-y-2"
                  style={{ borderColor: palette.border }}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono tabular-nums">
                    <div
                      className="flex flex-wrap items-center gap-2"
                      style={{ color: palette.textSecondary, fontFamily: monoStack }}
                    >
                      <span className="font-semibold" style={{ color: palette.accent }}>
                        {step.label}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>
                        {step.sizePx}px / {step.sizeRem}rem
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>LH {step.lineHeight}</span>
                      <span aria-hidden="true">·</span>
                      <span>{step.letterSpacingEm}em</span>
                    </div>

                    <button
                      type="button"
                      onClick={() => copyCssRule(cssSnippet, step.label)}
                      aria-label={`Copy CSS for ${step.label}`}
                      className="flex items-center gap-1 px-2 py-0.5 rounded hover:opacity-100 opacity-75 transition-opacity"
                      style={{ color: palette.textSecondary }}
                    >
                      {copiedStep === step.label ? (
                        <>
                          <Check className="w-3 h-3" style={{ color: palette.success }} />
                          <span>Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3 h-3" />
                          <span>Copy CSS</span>
                        </>
                      )}
                    </button>
                  </div>

                  <div
                    className="overflow-hidden text-ellipsis"
                    style={{
                      fontFamily: isHeading ? headingStack : bodyStack,
                      fontSize: `${step.sizePx}px`,
                      fontWeight: isHeading ? typography.headingWeight : typography.bodyWeight,
                      lineHeight: step.lineHeight,
                      letterSpacing: `${step.letterSpacingEm}em`,
                      color: palette.textPrimary,
                    }}
                  >
                    {sampleText || 'Clarity through intentional scale and proportion'}
                  </div>

                  {typography.useFluidClamp && step.minPx !== step.sizePx && (
                    <div
                      className="text-[11px] font-mono tabular-nums opacity-75"
                      style={{ color: palette.textSecondary, fontFamily: monoStack }}
                    >
                      {step.cssVar}: {step.clampCss};
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
}
