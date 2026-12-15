import { useState } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  ArrowUpRight,
  Check,
  CheckCircle2,
  Eye,
  SlidersHorizontal,
} from 'lucide-react';
import type { ColorBlindnessMode, DesignSystem } from '../types/designSystem';
import {
  evaluateContrast,
  getOptimalOnColor,
  simulatePaletteVision,
} from '../utils/colorMath';
import { computeRadiusScale, computeShadowScale } from '../utils/exporters';
import { computeTypeScale, getFontFamilyStack } from '../utils/typeScale';

interface LivePreviewViewProps {
  system: DesignSystem;
  onJumpToTab: (tab: 'palette' | 'typography' | 'contrast' | 'tokens') => void;
}

const VISION_MODES: Array<{ id: ColorBlindnessMode; label: string }> = [
  { id: 'none', label: 'Normal Vision' },
  { id: 'protanopia', label: 'Protanopia' },
  { id: 'deuteranopia', label: 'Deuteranopia' },
  { id: 'tritanopia', label: 'Tritanopia' },
  { id: 'achromatopsia', label: 'Achromatopsia' },
];

const MONTHLY_REVENUE = [
  { month: 'Jul', value: 42 },
  { month: 'Aug', value: 58 },
  { month: 'Sep', value: 51 },
  { month: 'Oct', value: 74 },
  { month: 'Nov', value: 68 },
  { month: 'Dec', value: 92 },
];

export function LivePreviewView({ system, onJumpToTab }: LivePreviewViewProps) {
  const [visionMode, setVisionMode] = useState<ColorBlindnessMode>('none');
  const [billingCycle, setBillingCycle] = useState<'monthly' | 'annual'>('annual');
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [autoSyncEnabled, setAutoSyncEnabled] = useState(false);
  const [sampleEmail, setSampleEmail] = useState('maya.lin@studio.design');
  const [formSaved, setFormSaved] = useState(false);

  const p = simulatePaletteVision(system.palette, visionMode);
  const onAccent = getOptimalOnColor(p.accent);
  const radii = computeRadiusScale(system.tokens.baseRadiusPx);
  const shadows = computeShadowScale(system.tokens.shadowStrength);
  const typeSteps = computeTypeScale(system.typography);
  const stepMap = Object.fromEntries(typeSteps.map((s) => [s.id, s]));

  const headingFont = getFontFamilyStack(system.typography.headingFont);
  const bodyFont = getFontFamilyStack(system.typography.bodyFont);
  const monoFont = getFontFamilyStack(system.typography.monoFont);

  const bodyContrast = evaluateContrast(system.palette.textPrimary, system.palette.background);
  const btnContrast = evaluateContrast(getOptimalOnColor(system.palette.accent), system.palette.accent);

  return (
    <div className="space-y-6">
      {/* Contextual Workspace Control Strip */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-black/[0.08] dark:border-white/[0.08]">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#6E6E73] dark:text-[#A1A1A6]">
          <button
            type="button"
            onClick={() => onJumpToTab('typography')}
            className="hover:text-[#1D1D1F] dark:hover:text-white transition-colors"
          >
            <span className="font-medium text-[#1D1D1F] dark:text-[#F5F5F7]">
              {system.typography.headingFont}
            </span>{' '}
            + {system.typography.bodyFont}
          </button>
          <span aria-hidden="true">·</span>
          <span className="font-mono tabular-nums">
            Ratio {system.typography.scaleRatio} ({system.typography.baseSizePx}px)
          </span>
          <span aria-hidden="true">·</span>
          <button
            type="button"
            onClick={() => onJumpToTab('contrast')}
            className="font-mono tabular-nums hover:text-[#1D1D1F] dark:hover:text-white transition-colors"
          >
            Text {bodyContrast.ratio.toFixed(2)}:1 ({bodyContrast.grade}) · CTA {btnContrast.ratio.toFixed(2)}:1 ({btnContrast.grade})
          </button>
        </div>

        {/* Color Blindness Simulator */}
        <div className="flex items-center gap-2">
          <Eye className="w-3.5 h-3.5 text-[#6E6E73] dark:text-[#8E8E93]" aria-hidden="true" />
          <label htmlFor="vision-simulator" className="text-xs font-medium text-[#6E6E73] dark:text-[#A1A1A6]">
            Vision
          </label>
          <select
            id="vision-simulator"
            value={visionMode}
            onChange={(e) => setVisionMode(e.target.value as ColorBlindnessMode)}
            className="px-2.5 py-1.5 rounded-lg text-xs font-medium bg-white dark:bg-[#2C2C2E] border border-black/[0.12] dark:border-white/[0.12] text-[#1D1D1F] dark:text-[#F5F5F7] focus:outline-none focus:ring-2 focus:ring-[#0071E3]"
          >
            {VISION_MODES.map((m) => (
              <option key={m.id} value={m.id}>
                {m.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Simulated Browser Canvas rendered strictly with the designer's live tokens */}
      <section
        data-testid="live-preview-canvas"
        aria-label="Live UI Component Preview"
        className="transition-colors duration-200 p-6 sm:p-8 border border-black/[0.08] dark:border-white/[0.1]"
        style={{
          backgroundColor: p.background,
          color: p.textPrimary,
          fontFamily: bodyFont,
          borderRadius: `${Math.max(12, radii.lg)}px`,
        }}
      >
        {/* Preview Mini-Hero Banner */}
        <div
          className="pb-8 mb-8 border-b flex flex-col lg:flex-row lg:items-end justify-between gap-6"
          style={{ borderColor: p.border }}
        >
          <div className="max-w-2xl space-y-3">
            <div
              className="text-xs font-medium tracking-wide"
              style={{ color: p.accent, fontFamily: monoFont }}
            >
              Design System Live Canvas · {system.name}
            </div>
            <h2
              className="text-balance"
              style={{
                fontFamily: headingFont,
                fontSize: `${Math.min(44, stepMap.h1.sizePx)}px`,
                fontWeight: system.typography.headingWeight,
                lineHeight: stepMap.h1.lineHeight,
                letterSpacing: `${stepMap.h1.letterSpacingEm}em`,
                color: p.textPrimary,
              }}
            >
              Craft interfaces with measurable clarity and effortless rhythm.
            </h2>
            <p
              style={{
                fontSize: `${stepMap.body.sizePx}px`,
                fontWeight: system.typography.bodyWeight,
                lineHeight: stepMap.body.lineHeight,
                letterSpacing: `${stepMap.body.letterSpacingEm}em`,
                color: p.textSecondary,
              }}
            >
              Every card below renders directly from your active semantic palette, modular type scale, corner radius, and elevation tokens.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => onJumpToTab('palette')}
              className="px-5 py-2.5 text-sm font-semibold transition-transform active:scale-[0.98] whitespace-nowrap"
              style={{
                backgroundColor: p.accent,
                color: onAccent,
                borderRadius: `${radii.md}px`,
                boxShadow: shadows.sm,
                fontFamily: headingFont,
              }}
            >
              Customize Palette
            </button>
            <button
              type="button"
              onClick={() => onJumpToTab('tokens')}
              className="px-5 py-2.5 text-sm font-medium border transition-colors whitespace-nowrap"
              style={{
                backgroundColor: p.surface,
                color: p.textPrimary,
                borderColor: p.border,
                borderRadius: `${radii.md}px`,
              }}
            >
              Adjust Tokens
            </button>
          </div>
        </div>

        {/* Realistic UI Cards Grid (2x2 balanced desktop grid) */}
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
          {/* Card 1: SaaS Revenue & Analytics Card */}
          <article
            className="p-6 border flex flex-col justify-between gap-6"
            style={{
              backgroundColor: p.surface,
              borderColor: p.border,
              borderRadius: `${radii.lg}px`,
              boxShadow: shadows.sm,
            }}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <div className="text-xs font-medium" style={{ color: p.textSecondary }}>
                  Monthly Recurring Revenue · Q4 2026
                </div>
                <div
                  className="mt-1.5 tabular-nums"
                  style={{
                    fontFamily: headingFont,
                    fontSize: `${Math.min(36, stepMap.h2.sizePx)}px`,
                    fontWeight: system.typography.headingWeight,
                    lineHeight: 1.15,
                    letterSpacing: `${stepMap.h2.letterSpacingEm}em`,
                    color: p.textPrimary,
                  }}
                >
                  $148,920
                </div>
              </div>
              <div
                className="flex items-center gap-1 text-xs font-semibold tabular-nums"
                style={{ color: p.success, fontFamily: monoFont }}
              >
                <ArrowUpRight className="w-4 h-4" />
                +18.4%
              </div>
            </div>

            {/* Clean Bar Visualization driven by accent & secondary accent */}
            <div className="grid grid-cols-6 gap-3 items-end h-32 pt-2">
              {MONTHLY_REVENUE.map((item, idx) => {
                const isLatest = idx === MONTHLY_REVENUE.length - 1;
                return (
                  <div key={item.month} className="flex flex-col items-center gap-2 h-full justify-end">
                    <div
                      className="w-full transition-all duration-200"
                      style={{
                        height: `${item.value}%`,
                        backgroundColor: isLatest ? p.accent : p.accentSecondary,
                        opacity: isLatest ? 1 : 0.35 + idx * 0.1,
                        borderRadius: `${Math.max(3, radii.sm)}px`,
                      }}
                    />
                    <span
                      className="text-[11px] tabular-nums"
                      style={{ color: p.textSecondary, fontFamily: monoFont }}
                    >
                      {item.month}
                    </span>
                  </div>
                );
              })}
            </div>

            <div
              className="pt-4 border-t grid grid-cols-3 gap-4"
              style={{ borderColor: p.border }}
            >
              <div>
                <div className="text-[11px]" style={{ color: p.textSecondary }}>
                  Active Seats
                </div>
                <div className="text-sm font-semibold tabular-nums mt-0.5" style={{ fontFamily: monoFont }}>
                  4,218
                </div>
              </div>
              <div>
                <div className="text-[11px]" style={{ color: p.textSecondary }}>
                  Retention
                </div>
                <div className="text-sm font-semibold tabular-nums mt-0.5" style={{ fontFamily: monoFont }}>
                  98.2%
                </div>
              </div>
              <div>
                <div className="text-[11px]" style={{ color: p.textSecondary }}>
                  Avg. Response
                </div>
                <div className="text-sm font-semibold tabular-nums mt-0.5" style={{ fontFamily: monoFont }}>
                  142ms
                </div>
              </div>
            </div>
          </article>

          {/* Card 2: Interactive Pricing & Subscription Card */}
          <article
            className="p-6 border flex flex-col justify-between gap-6"
            style={{
              backgroundColor: p.surface,
              borderColor: p.border,
              borderRadius: `${radii.lg}px`,
              boxShadow: shadows.sm,
            }}
          >
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <h3
                  style={{
                    fontFamily: headingFont,
                    fontSize: `${Math.min(26, stepMap.h3.sizePx)}px`,
                    fontWeight: system.typography.headingWeight,
                    lineHeight: stepMap.h3.lineHeight,
                    color: p.textPrimary,
                  }}
                >
                  Studio Pro Plan
                </h3>
                <p className="text-xs mt-1" style={{ color: p.textSecondary }}>
                  For design systems &amp; frontend engineering teams
                </p>
              </div>

              {/* Interactive Billing Segmented Switch */}
              <div
                className="flex items-center p-0.5 border"
                style={{
                  backgroundColor: p.background,
                  borderColor: p.border,
                  borderRadius: `${radii.md}px`,
                }}
              >
                <button
                  type="button"
                  onClick={() => setBillingCycle('monthly')}
                  className="px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap"
                  style={{
                    backgroundColor: billingCycle === 'monthly' ? p.surface : 'transparent',
                    color: billingCycle === 'monthly' ? p.textPrimary : p.textSecondary,
                    borderRadius: `${Math.max(2, radii.md - 2)}px`,
                    boxShadow: billingCycle === 'monthly' ? shadows.xs : 'none',
                  }}
                >
                  Monthly
                </button>
                <button
                  type="button"
                  onClick={() => setBillingCycle('annual')}
                  className="px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap"
                  style={{
                    backgroundColor: billingCycle === 'annual' ? p.surface : 'transparent',
                    color: billingCycle === 'annual' ? p.textPrimary : p.textSecondary,
                    borderRadius: `${Math.max(2, radii.md - 2)}px`,
                    boxShadow: billingCycle === 'annual' ? shadows.xs : 'none',
                  }}
                >
                  Annual
                </button>
              </div>
            </div>

            <div className="flex items-baseline gap-2">
              <span
                className="tabular-nums"
                style={{
                  fontFamily: headingFont,
                  fontSize: `${Math.min(42, stepMap.h1.sizePx)}px`,
                  fontWeight: system.typography.headingWeight,
                  lineHeight: 1.05,
                }}
              >
                ${billingCycle === 'annual' ? '29' : '38'}
              </span>
              <span className="text-xs" style={{ color: p.textSecondary }}>
                per editor / month · billed {billingCycle}
              </span>
            </div>

            <ul className="space-y-2.5 text-sm" style={{ color: p.textPrimary }}>
              {[
                'Unlimited synced color ramps & fluid clamp() tokens',
                'Automated WCAG 2.1 AA/AAA audit across all states',
                'One-click SVG vector sheets & Tailwind v4 export',
              ].map((feature) => (
                <li key={feature} className="flex items-start gap-2.5">
                  <Check className="w-4 h-4 mt-0.5 shrink-0" style={{ color: p.accent }} />
                  <span style={{ fontSize: `${stepMap.small.sizePx}px` }}>{feature}</span>
                </li>
              ))}
            </ul>

            <button
              type="button"
              onClick={() => onJumpToTab('contrast')}
              className="w-full py-2.5 px-4 text-sm font-semibold transition-transform active:scale-[0.99]"
              style={{
                backgroundColor: p.accent,
                color: onAccent,
                borderRadius: `${radii.md}px`,
                fontFamily: headingFont,
              }}
            >
              Start 14-Day Trial
            </button>
          </article>

          {/* Card 3: Editorial Article & Typography Card */}
          <article
            className="p-6 border flex flex-col justify-between gap-5"
            style={{
              backgroundColor: p.surface,
              borderColor: p.border,
              borderRadius: `${radii.lg}px`,
              boxShadow: shadows.sm,
            }}
          >
            <div className="space-y-3">
              <div
                className="flex flex-wrap items-center gap-2 text-xs"
                style={{ color: p.textSecondary }}
              >
                <span>Typography</span>
                <span aria-hidden="true">·</span>
                <span>December 2026</span>
                <span aria-hidden="true">·</span>
                <span>5 min read</span>
              </div>

              <h3
                className="text-balance"
                style={{
                  fontFamily: headingFont,
                  fontSize: `${Math.min(28, stepMap.h2.sizePx)}px`,
                  fontWeight: system.typography.headingWeight,
                  lineHeight: stepMap.h2.lineHeight,
                  letterSpacing: `${stepMap.h2.letterSpacingEm}em`,
                  color: p.textPrimary,
                }}
              >
                Optical balance in modular scales for high-density web apps
              </h3>

              <p
                style={{
                  fontSize: `${stepMap.body.sizePx}px`,
                  lineHeight: stepMap.body.lineHeight,
                  color: p.textSecondary,
                }}
              >
                A disciplined type scale aligns reading rhythm with interface hierarchy. Pairing negative tracking on display headlines with generous leading on body prose keeps complex workspaces calm and effortless to scan.
              </p>
            </div>

            <div
              className="pt-4 border-t flex items-center justify-between gap-4"
              style={{ borderColor: p.border }}
            >
              <div className="flex items-center gap-3">
                <div
                  className="w-9 h-9 rounded-full flex items-center justify-center text-xs font-semibold shrink-0"
                  style={{ backgroundColor: p.accent, color: onAccent, fontFamily: headingFont }}
                >
                  ML
                </div>
                <div>
                  <div className="text-sm font-semibold" style={{ color: p.textPrimary }}>
                    Maya Lin
                  </div>
                  <div className="text-xs" style={{ color: p.textSecondary }}>
                    Principal Systems Designer
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => onJumpToTab('typography')}
                className="text-xs font-semibold hover:underline whitespace-nowrap"
                style={{ color: p.accent }}
              >
                Edit Type Scale →
              </button>
            </div>
          </article>

          {/* Card 4: Interactive Form Controls & Semantic Alerts Card */}
          <article
            className="p-6 border flex flex-col justify-between gap-5"
            style={{
              backgroundColor: p.surface,
              borderColor: p.border,
              borderRadius: `${radii.lg}px`,
              boxShadow: shadows.sm,
            }}
          >
            <div className="flex items-center justify-between">
              <h3
                style={{
                  fontFamily: headingFont,
                  fontSize: `${Math.min(22, stepMap.h3.sizePx)}px`,
                  fontWeight: system.typography.headingWeight,
                  color: p.textPrimary,
                }}
              >
                Workspace Preferences
              </h3>
              <SlidersHorizontal className="w-4 h-4" style={{ color: p.textSecondary }} aria-hidden="true" />
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                setFormSaved(true);
                setTimeout(() => setFormSaved(false), 2400);
              }}
              className="space-y-4"
            >
              <div>
                <label
                  htmlFor="preview-email-input"
                  className="block text-xs font-medium mb-1.5"
                  style={{ color: p.textPrimary }}
                >
                  Design Handoff Email
                </label>
                <div className="flex gap-2">
                  <input
                    id="preview-email-input"
                    type="email"
                    value={sampleEmail}
                    onChange={(e) => setSampleEmail(e.target.value)}
                    className="flex-1 min-w-0 px-3 py-2 text-sm border focus:outline-none"
                    style={{
                      backgroundColor: p.background,
                      borderColor: p.border,
                      color: p.textPrimary,
                      borderRadius: `${radii.md}px`,
                    }}
                  />
                  <button
                    type="submit"
                    className="px-4 py-2 text-xs font-semibold shrink-0 transition-transform active:scale-[0.98]"
                    style={{
                      backgroundColor: p.accent,
                      color: onAccent,
                      borderRadius: `${radii.md}px`,
                    }}
                  >
                    {formSaved ? 'Saved' : 'Save'}
                  </button>
                </div>
              </div>

              {/* Interactive macOS-style Toggles */}
              <div className="space-y-3 pt-1">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <div className="text-sm font-medium" style={{ color: p.textPrimary }}>
                      WCAG Contrast Alerts
                    </div>
                    <div className="text-xs" style={{ color: p.textSecondary }}>
                      Flag combinations below 4.5:1 ratio
                    </div>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={notificationsEnabled}
                    aria-label="Toggle WCAG Contrast Alerts"
                    onClick={() => setNotificationsEnabled((v) => !v)}
                    className="relative w-10 h-6 rounded-full transition-colors duration-150 shrink-0"
                    style={{
                      backgroundColor: notificationsEnabled ? p.accent : p.border,
                    }}
                  >
                    <span
                      className="block w-5 h-5 rounded-full bg-white shadow-xs transition-transform duration-150"
                      style={{
                        transform: notificationsEnabled ? 'translateX(18px)' : 'translateX(2px)',
                      }}
                    />
                  </button>
                </div>

                <div className="flex items-center justify-between gap-3">
                  <div>
                    <div className="text-sm font-medium" style={{ color: p.textPrimary }}>
                      Fluid Clamp Output
                    </div>
                    <div className="text-xs" style={{ color: p.textSecondary }}>
                      Export responsive viewport typography
                    </div>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={autoSyncEnabled}
                    aria-label="Toggle Fluid Clamp Output"
                    onClick={() => setAutoSyncEnabled((v) => !v)}
                    className="relative w-10 h-6 rounded-full transition-colors duration-150 shrink-0"
                    style={{
                      backgroundColor: autoSyncEnabled ? p.accent : p.border,
                    }}
                  >
                    <span
                      className="block w-5 h-5 rounded-full bg-white shadow-xs transition-transform duration-150"
                      style={{
                        transform: autoSyncEnabled ? 'translateX(18px)' : 'translateX(2px)',
                      }}
                    />
                  </button>
                </div>
              </div>
            </form>

            {/* Semantic State Strip (Color + Icon + Text, never hue-only) */}
            <div
              className="pt-4 border-t grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs font-medium"
              style={{ borderColor: p.border }}
            >
              <div className="flex items-center gap-1.5" style={{ color: p.success }}>
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>Synced</span>
              </div>
              <div className="flex items-center gap-1.5" style={{ color: p.warning }}>
                <AlertTriangle className="w-4 h-4 shrink-0" />
                <span>1 Warning</span>
              </div>
              <div className="flex items-center gap-1.5" style={{ color: p.error }}>
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>Check Ink</span>
              </div>
            </div>
          </article>
        </div>
      </section>
    </div>
  );
}
