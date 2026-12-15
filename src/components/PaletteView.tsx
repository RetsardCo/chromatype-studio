import { useEffect, useState } from 'react';
import { Check, Copy, Lock, Shuffle, Unlock } from 'lucide-react';
import type { ColorPalette, ColorRoleKey, HarmonyMode } from '../types/designSystem';
import {
  COLOR_ROLE_METADATA,
  evaluateContrast,
  formatHsl,
  formatOklch,
  formatRgb,
  generateHarmonyPalette,
  generateTintScale,
  getOptimalOnColor,
  hexToHsl,
  hslToHex,
  normalizeHex,
} from '../utils/colorMath';

interface PaletteViewProps {
  palette: ColorPalette;
  onUpdateColor: (role: ColorRoleKey, hex: string) => void;
  onReplacePalette: (next: ColorPalette) => void;
  onNotify: (message: string) => void;
}

const HARMONY_MODES: Array<{ id: HarmonyMode; label: string }> = [
  { id: 'analogous', label: 'Analogous' },
  { id: 'complementary', label: 'Complementary' },
  { id: 'split-complementary', label: 'Split Comp.' },
  { id: 'triadic', label: 'Triadic' },
  { id: 'monochromatic', label: 'Monochrome' },
];

export function PaletteView({
  palette,
  onUpdateColor,
  onReplacePalette,
  onNotify,
}: PaletteViewProps) {
  const [selectedRole, setSelectedRole] = useState<ColorRoleKey>('accent');
  const [hexDraft, setHexDraft] = useState<string>(palette.accent);
  const [harmonyMode, setHarmonyMode] = useState<HarmonyMode>('analogous');
  const [harmonyDark, setHarmonyDark] = useState<boolean>(() => hexToHsl(palette.background).l < 40);
  const [lockedRoles, setLockedRoles] = useState<Set<ColorRoleKey>>(new Set());
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const activeHex = palette[selectedRole];

  useEffect(() => {
    setHexDraft(activeHex);
  }, [activeHex]);
  const activeHsl = hexToHsl(activeHex);
  const activeMeta = COLOR_ROLE_METADATA.find((m) => m.key === selectedRole)!;
  const accentScale = generateTintScale(palette.accent);
  const neutralScale = generateTintScale(palette.textSecondary);

  const handleSelectRole = (role: ColorRoleKey) => {
    setSelectedRole(role);
    setHexDraft(palette[role]);
  };

  const handleHexInputChange = (val: string) => {
    setHexDraft(val);
    const normalized = normalizeHex(val);
    if (normalized) {
      onUpdateColor(selectedRole, normalized);
    }
  };

  const handleHslChange = (channel: 'h' | 's' | 'l', val: number) => {
    const nextHex = hslToHex({ ...activeHsl, [channel]: val });
    setHexDraft(nextHex);
    onUpdateColor(selectedRole, nextHex);
  };

  const toggleLock = (role: ColorRoleKey) => {
    setLockedRoles((prev) => {
      const next = new Set(prev);
      if (next.has(role)) next.delete(role);
      else next.add(role);
      return next;
    });
  };

  const handleApplyHarmony = (mode: HarmonyMode, isDark: boolean) => {
    const generated = generateHarmonyPalette(palette.accent, mode, isDark, palette, lockedRoles);
    onReplacePalette(generated);
    setHexDraft(generated[selectedRole]);
  };

  const handleShuffleAccent = () => {
    const randomHue = Math.floor(Math.random() * 360);
    const randomSat = 68 + Math.floor(Math.random() * 24);
    const randomLight = harmonyDark ? 56 : 44;
    const seedHex = hslToHex({ h: randomHue, s: randomSat, l: randomLight });
    const generated = generateHarmonyPalette(seedHex, harmonyMode, harmonyDark, palette, lockedRoles);
    onReplacePalette(generated);
    setHexDraft(generated[selectedRole]);
    onNotify(`Generated ${harmonyMode} harmony from ${seedHex}`);
  };

  const copyValue = async (value: string, key: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedKey(key);
      onNotify(`Copied ${value}`);
      setTimeout(() => setCopiedKey(null), 1600);
    } catch {
      onNotify(`Value: ${value}`);
    }
  };

  return (
    <div className="space-y-8">
      {/* Harmony Generator Bar */}
      <section className="p-5 rounded-2xl bg-white dark:bg-[#232326] border border-black/[0.08] dark:border-white/[0.08] flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-studio-display text-sm font-semibold text-[#1D1D1F] dark:text-[#F5F5F7]">
            Harmony Engine
          </h2>
          <p className="text-xs text-[#6E6E73] dark:text-[#A1A1A6] mt-0.5">
            Build an accessible palette around your accent. Lock any role to keep it fixed.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {/* Segmented Harmony Selector */}
          <div
            role="group"
            aria-label="Color harmony mode"
            className="flex flex-wrap items-center gap-0.5 p-1 rounded-lg bg-black/[0.05] dark:bg-white/[0.07]"
          >
            {HARMONY_MODES.map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => {
                  setHarmonyMode(m.id);
                  handleApplyHarmony(m.id, harmonyDark);
                }}
                className={`px-2.5 py-1 rounded-md text-xs font-medium transition-all whitespace-nowrap ${
                  harmonyMode === m.id
                    ? 'bg-white dark:bg-[#3A3A3C] text-[#1D1D1F] dark:text-white shadow-xs'
                    : 'text-[#6E6E73] dark:text-[#A1A1A6] hover:text-[#1D1D1F] dark:hover:text-white'
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>

          {/* Canvas Polarity */}
          <button
            type="button"
            onClick={() => {
              const nextDark = !harmonyDark;
              setHarmonyDark(nextDark);
              handleApplyHarmony(harmonyMode, nextDark);
            }}
            className="px-3 py-1.5 rounded-lg text-xs font-medium bg-black/[0.05] dark:bg-white/[0.08] text-[#1D1D1F] dark:text-[#F5F5F7] hover:bg-black/[0.09] dark:hover:bg-white/[0.14] transition-colors whitespace-nowrap"
          >
            {harmonyDark ? 'Dark Theme' : 'Light Theme'}
          </button>

          <button
            type="button"
            onClick={handleShuffleAccent}
            className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold bg-[#0071E3] text-white hover:bg-[#0062C4] active:scale-[0.98] transition-all whitespace-nowrap"
          >
            <Shuffle className="w-3.5 h-3.5" />
            Generate Harmony
          </button>
        </div>
      </section>

      {/* Main Split: Semantic Swatch Grid + Active Inspector */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Left: 10 Semantic Roles */}
        <section className="xl:col-span-7 space-y-3" aria-label="Semantic color roles">
          <div className="flex items-center justify-between">
            <h2 className="font-studio-display text-sm font-semibold text-[#1D1D1F] dark:text-[#F5F5F7]">
              Semantic Tokens
            </h2>
            <span className="text-xs text-[#6E6E73] dark:text-[#8E8E93]">
              Select any token to adjust HSL or Hex
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {COLOR_ROLE_METADATA.map((meta) => {
              const hex = palette[meta.key];
              const isSelected = selectedRole === meta.key;
              const isLocked = lockedRoles.has(meta.key);
              const onColor = getOptimalOnColor(hex);
              const contrastOnBg = evaluateContrast(hex, palette.background);

              return (
                <div
                  key={meta.key}
                  className={`flex items-center gap-3 p-3 rounded-xl bg-white dark:bg-[#232326] border transition-all duration-150 ${
                    isSelected
                      ? 'border-[#0071E3] dark:border-[#0A84FF] ring-2 ring-[#0071E3]/20'
                      : 'border-black/[0.08] dark:border-white/[0.08] hover:border-black/20 dark:hover:border-white/20'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => handleSelectRole(meta.key)}
                    aria-label={`Edit ${meta.label} (${hex})`}
                    className="w-12 h-12 rounded-lg shrink-0 border border-black/10 dark:border-white/15 flex items-end justify-center pb-1 transition-transform active:scale-95"
                    style={{ backgroundColor: hex }}
                  >
                    <span
                      className="text-[9px] font-mono font-semibold opacity-90"
                      style={{ color: onColor }}
                    >
                      Aa
                    </span>
                  </button>

                  <div className="flex-1 min-w-0">
                    <button
                      type="button"
                      onClick={() => handleSelectRole(meta.key)}
                      className="block text-left w-full focus-visible:outline-none"
                    >
                      <div className="text-[13px] font-semibold text-[#1D1D1F] dark:text-[#F5F5F7] truncate">
                        {meta.label}
                      </div>
                      <div className="flex items-center gap-1.5 text-[11px] font-mono tabular-nums text-[#6E6E73] dark:text-[#A1A1A6] mt-0.5">
                        <span>{hex}</span>
                        <span aria-hidden="true">·</span>
                        <span>{contrastOnBg.ratio.toFixed(1)}:1</span>
                      </div>
                    </button>
                  </div>

                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => copyValue(hex, `role-${meta.key}`)}
                      aria-label={`Copy ${meta.label} hex ${hex}`}
                      className="p-1.5 rounded-md text-[#6E6E73] dark:text-[#8E8E93] hover:text-[#1D1D1F] dark:hover:text-white hover:bg-black/[0.05] dark:hover:bg-white/[0.08] transition-colors"
                    >
                      {copiedKey === `role-${meta.key}` ? (
                        <Check className="w-3.5 h-3.5 text-[#15803D] dark:text-[#30D158]" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => toggleLock(meta.key)}
                      aria-label={isLocked ? `Unlock ${meta.label}` : `Lock ${meta.label}`}
                      aria-pressed={isLocked}
                      className={`p-1.5 rounded-md transition-colors ${
                        isLocked
                          ? 'text-[#0071E3] dark:text-[#0A84FF] bg-[#0071E3]/10'
                          : 'text-[#6E6E73] dark:text-[#8E8E93] hover:text-[#1D1D1F] dark:hover:text-white hover:bg-black/[0.05] dark:hover:bg-white/[0.08]'
                      }`}
                    >
                      {isLocked ? <Lock className="w-3.5 h-3.5" /> : <Unlock className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Right: Precision Color Inspector */}
        <section
          aria-label="Color Inspector"
          className="xl:col-span-5 p-5 rounded-2xl bg-white dark:bg-[#232326] border border-black/[0.08] dark:border-white/[0.08] space-y-5"
        >
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="font-studio-display text-base font-semibold text-[#1D1D1F] dark:text-[#F5F5F7]">
                {activeMeta.label}
              </h2>
              <p className="text-xs text-[#6E6E73] dark:text-[#A1A1A6] mt-0.5">
                {activeMeta.description}
              </p>
            </div>
            <span className="text-xs font-mono text-[#6E6E73] dark:text-[#8E8E93] shrink-0">
              {activeMeta.cssVar}
            </span>
          </div>

          {/* Large Swatch + Native Picker */}
          <div
            className="h-24 rounded-xl border border-black/10 dark:border-white/15 p-4 flex items-end justify-between"
            style={{ backgroundColor: activeHex }}
          >
            <span
              className="font-mono text-sm font-semibold tabular-nums"
              style={{ color: getOptimalOnColor(activeHex) }}
            >
              {activeHex}
            </span>
            <label className="cursor-pointer px-2.5 py-1 rounded-md text-xs font-medium bg-black/25 hover:bg-black/35 text-white backdrop-blur-xs transition-colors">
              Pick Color
              <input
                type="color"
                aria-label={`Color picker for ${activeMeta.label}`}
                value={activeHex}
                onChange={(e) => {
                  const upper = e.target.value.toUpperCase();
                  setHexDraft(upper);
                  onUpdateColor(selectedRole, upper);
                }}
                className="sr-only"
              />
            </label>
          </div>

          {/* Hex Input */}
          <div>
            <label
              htmlFor="inspector-hex-input"
              className="block text-xs font-medium text-[#6E6E73] dark:text-[#A1A1A6] mb-1.5"
            >
              Hexadecimal
            </label>
            <input
              id="inspector-hex-input"
              type="text"
              value={hexDraft}
              onChange={(e) => handleHexInputChange(e.target.value)}
              onBlur={() => setHexDraft(activeHex)}
              className="w-full px-3 py-2 rounded-lg font-mono text-sm bg-[#F5F5F7] dark:bg-[#1C1C1E] border border-black/10 dark:border-white/10 text-[#1D1D1F] dark:text-[#F5F5F7] focus:outline-none focus:ring-2 focus:ring-[#0071E3]"
            />
          </div>

          {/* HSL Sliders */}
          <div className="space-y-4">
            <div>
              <div className="flex justify-between text-xs mb-1.5">
                <label htmlFor="slider-hue" className="font-medium text-[#3A3A3C] dark:text-[#D1D1D6]">
                  Hue
                </label>
                <span className="font-mono tabular-nums text-[#6E6E73] dark:text-[#A1A1A6]">
                  {activeHsl.h}°
                </span>
              </div>
              <input
                id="slider-hue"
                type="range"
                min={0}
                max={360}
                value={activeHsl.h}
                onChange={(e) => handleHslChange('h', Number(e.target.value))}
                className="w-full mac-slider"
                style={{
                  background:
                    'linear-gradient(to right, #ef4444, #eab308, #22c55e, #06b6d4, #3b82f6, #a855f7, #ef4444)',
                }}
              />
            </div>

            <div>
              <div className="flex justify-between text-xs mb-1.5">
                <label htmlFor="slider-sat" className="font-medium text-[#3A3A3C] dark:text-[#D1D1D6]">
                  Saturation
                </label>
                <span className="font-mono tabular-nums text-[#6E6E73] dark:text-[#A1A1A6]">
                  {activeHsl.s}%
                </span>
              </div>
              <input
                id="slider-sat"
                type="range"
                min={0}
                max={100}
                value={activeHsl.s}
                onChange={(e) => handleHslChange('s', Number(e.target.value))}
                className="w-full mac-slider"
                style={{
                  background: `linear-gradient(to right, ${hslToHex({
                    h: activeHsl.h,
                    s: 0,
                    l: activeHsl.l,
                  })}, ${hslToHex({ h: activeHsl.h, s: 100, l: activeHsl.l })})`,
                }}
              />
            </div>

            <div>
              <div className="flex justify-between text-xs mb-1.5">
                <label htmlFor="slider-light" className="font-medium text-[#3A3A3C] dark:text-[#D1D1D6]">
                  Lightness
                </label>
                <span className="font-mono tabular-nums text-[#6E6E73] dark:text-[#A1A1A6]">
                  {activeHsl.l}%
                </span>
              </div>
              <input
                id="slider-light"
                type="range"
                min={0}
                max={100}
                value={activeHsl.l}
                onChange={(e) => handleHslChange('l', Number(e.target.value))}
                className="w-full mac-slider"
                style={{
                  background: `linear-gradient(to right, #000000, ${hslToHex({
                    h: activeHsl.h,
                    s: activeHsl.s,
                    l: 50,
                  })}, #ffffff)`,
                }}
              />
            </div>
          </div>

          {/* Multi-Format Copy Readouts */}
          <div className="pt-4 border-t border-black/[0.08] dark:border-white/[0.08] space-y-2">
            {[
              { label: 'OKLCH', value: formatOklch(activeHex) },
              { label: 'HSL', value: formatHsl(activeHex) },
              { label: 'RGB', value: formatRgb(activeHex) },
            ].map((row) => (
              <div key={row.label} className="flex items-center justify-between gap-2 text-xs">
                <span className="text-[#6E6E73] dark:text-[#8E8E93] font-medium w-14">
                  {row.label}
                </span>
                <span className="font-mono tabular-nums text-[#1D1D1F] dark:text-[#E5E5EA] flex-1 truncate">
                  {row.value}
                </span>
                <button
                  type="button"
                  onClick={() => copyValue(row.value, `fmt-${row.label}`)}
                  aria-label={`Copy ${row.label} value`}
                  className="p-1 rounded hover:bg-black/[0.05] dark:hover:bg-white/[0.08] text-[#6E6E73] dark:text-[#8E8E93]"
                >
                  {copiedKey === `fmt-${row.label}` ? (
                    <Check className="w-3.5 h-3.5 text-[#15803D] dark:text-[#30D158]" />
                  ) : (
                    <Copy className="w-3.5 h-3.5" />
                  )}
                </button>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Automatic 11-Step Tint & Shade Scales (50-950) */}
      <section className="p-5 rounded-2xl bg-white dark:bg-[#232326] border border-black/[0.08] dark:border-white/[0.08] space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-studio-display text-sm font-semibold text-[#1D1D1F] dark:text-[#F5F5F7]">
              Generated 50–950 Scales
            </h2>
            <p className="text-xs text-[#6E6E73] dark:text-[#A1A1A6] mt-0.5">
              Click any step to copy its Hex value directly to your clipboard.
            </p>
          </div>
        </div>

        {/* Brand Accent Ramp */}
        <div className="space-y-2">
          <div className="text-xs font-medium text-[#6E6E73] dark:text-[#A1A1A6]">
            Brand Accent Scale · Base {palette.accent}
          </div>
          <div className="grid grid-cols-4 sm:grid-cols-6 lg:grid-cols-11 gap-2">
            {accentScale.map((step) => (
              <button
                key={step.step}
                type="button"
                onClick={() => copyValue(step.hex, `accent-${step.step}`)}
                aria-label={`Copy Accent ${step.step} (${step.hex})`}
                className="group text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0071E3] rounded-lg"
              >
                <div
                  className="h-16 rounded-lg p-2 flex flex-col justify-between border border-black/[0.06] dark:border-white/[0.08] transition-transform duration-150 group-hover:-translate-y-0.5"
                  style={{ backgroundColor: step.hex, color: step.textOnStep }}
                >
                  <span className="text-[11px] font-mono font-semibold tabular-nums">
                    {step.step}
                  </span>
                  <span className="text-[10px] font-mono opacity-85">
                    {copiedKey === `accent-${step.step}` ? 'Copied' : `${step.contrastWithText.toFixed(1)}:1`}
                  </span>
                </div>
                <div className="mt-1.5 text-[11px] font-mono tabular-nums text-[#6E6E73] dark:text-[#A1A1A6]">
                  {step.hex}
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Neutral Gray Ramp */}
        <div className="space-y-2">
          <div className="text-xs font-medium text-[#6E6E73] dark:text-[#A1A1A6]">
            Harmonized Neutral Scale
          </div>
          <div className="grid grid-cols-4 sm:grid-cols-6 lg:grid-cols-11 gap-2">
            {neutralScale.map((step) => (
              <button
                key={step.step}
                type="button"
                onClick={() => copyValue(step.hex, `neutral-${step.step}`)}
                aria-label={`Copy Neutral ${step.step} (${step.hex})`}
                className="group text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0071E3] rounded-lg"
              >
                <div
                  className="h-14 rounded-lg p-2 flex flex-col justify-between border border-black/[0.06] dark:border-white/[0.08] transition-transform duration-150 group-hover:-translate-y-0.5"
                  style={{ backgroundColor: step.hex, color: step.textOnStep }}
                >
                  <span className="text-[11px] font-mono font-semibold tabular-nums">
                    {step.step}
                  </span>
                  <span className="text-[10px] font-mono opacity-85">
                    {copiedKey === `neutral-${step.step}` ? 'Copied' : step.hex.slice(1)}
                  </span>
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
