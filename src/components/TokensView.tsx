import type { ColorPalette, TokenConfig } from '../types/designSystem';
import {
  computeRadiusScale,
  computeShadowScale,
  computeSpacingScale,
} from '../utils/exporters';

interface TokensViewProps {
  tokens: TokenConfig;
  palette: ColorPalette;
  onUpdateTokens: (patch: Partial<TokenConfig>) => void;
}

export function TokensView({ tokens, palette, onUpdateTokens }: TokensViewProps) {
  const radii = computeRadiusScale(tokens.baseRadiusPx);
  const shadows = computeShadowScale(tokens.shadowStrength);
  const spaces = computeSpacingScale(tokens.spacingUnitPx);

  return (
    <div className="space-y-8">
      {/* Geometry & Elevation Controls */}
      <section className="p-5 rounded-2xl bg-white dark:bg-[#232326] border border-black/[0.08] dark:border-white/[0.08] grid grid-cols-1 md:grid-cols-3 gap-6">
        <div>
          <div className="flex justify-between text-xs mb-2">
            <label htmlFor="radius-base-slider" className="font-semibold text-[#1D1D1F] dark:text-[#F5F5F7]">
              Base Corner Radius
            </label>
            <span className="font-mono tabular-nums text-[#6E6E73] dark:text-[#A1A1A6]">
              {tokens.baseRadiusPx}px
            </span>
          </div>
          <input
            id="radius-base-slider"
            type="range"
            min={0}
            max={20}
            step={1}
            value={tokens.baseRadiusPx}
            onChange={(e) => onUpdateTokens({ baseRadiusPx: Number(e.target.value) })}
            className="w-full mac-slider bg-black/15 dark:bg-white/20"
          />
          <p className="text-[11px] text-[#6E6E73] dark:text-[#8E8E93] mt-1.5">
            0px Swiss sharp · 12px macOS standard · 20px soft rounded
          </p>
        </div>

        <div>
          <div className="flex justify-between text-xs mb-2">
            <label htmlFor="shadow-strength-slider" className="font-semibold text-[#1D1D1F] dark:text-[#F5F5F7]">
              Elevation Softness
            </label>
            <span className="font-mono tabular-nums text-[#6E6E73] dark:text-[#A1A1A6]">
              {tokens.shadowStrength === 0 ? 'Flat' : `${tokens.shadowStrength.toFixed(1)}×`}
            </span>
          </div>
          <input
            id="shadow-strength-slider"
            type="range"
            min={0}
            max={2}
            step={0.1}
            value={tokens.shadowStrength}
            onChange={(e) => onUpdateTokens({ shadowStrength: Number(e.target.value) })}
            className="w-full mac-slider bg-black/15 dark:bg-white/20"
          />
          <p className="text-[11px] text-[#6E6E73] dark:text-[#8E8E93] mt-1.5">
            Calibrates layered ambient &amp; key drop shadows
          </p>
        </div>

        <div>
          <div className="flex justify-between text-xs mb-2">
            <label htmlFor="spacing-unit-select" className="font-semibold text-[#1D1D1F] dark:text-[#F5F5F7]">
              Base Spatial Grid
            </label>
            <span className="font-mono tabular-nums text-[#6E6E73] dark:text-[#A1A1A6]">
              {tokens.spacingUnitPx}px
            </span>
          </div>
          <div
            id="spacing-unit-select"
            role="group"
            aria-label="Spacing grid unit"
            className="grid grid-cols-3 gap-1 p-1 rounded-lg bg-black/[0.05] dark:bg-white/[0.08]"
          >
            {[4, 6, 8].map((unit) => (
              <button
                key={unit}
                type="button"
                onClick={() => onUpdateTokens({ spacingUnitPx: unit })}
                className={`py-1 rounded-md text-xs font-mono font-medium transition-all ${
                  tokens.spacingUnitPx === unit
                    ? 'bg-white dark:bg-[#3A3A3C] text-[#1D1D1F] dark:text-white shadow-xs'
                    : 'text-[#6E6E73] dark:text-[#A1A1A6]'
                }`}
              >
                {unit}px
              </button>
            ))}
          </div>
          <p className="text-[11px] text-[#6E6E73] dark:text-[#8E8E93] mt-1.5">
            4px precision UI grid or 8px editorial grid
          </p>
        </div>
      </section>

      {/* Border Radius Specimens */}
      <section className="p-6 rounded-2xl bg-white dark:bg-[#232326] border border-black/[0.08] dark:border-white/[0.08] space-y-4">
        <div>
          <h2 className="font-studio-display text-sm font-semibold text-[#1D1D1F] dark:text-[#F5F5F7]">
            Corner Radius Scale
          </h2>
          <p className="text-xs text-[#6E6E73] dark:text-[#A1A1A6] mt-0.5">
            Proportional radii ensure nested inner elements stay concentric with outer containers.
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
          {([
            ['--radius-none', radii.none],
            ['--radius-sm', radii.sm],
            ['--radius-md', radii.md],
            ['--radius-lg', radii.lg],
            ['--radius-xl', radii.xl],
            ['--radius-full', radii.full],
          ] as const).map(([label, px]) => (
            <div key={label} className="space-y-2">
              <div
                className="h-20 border-2 flex items-center justify-center font-mono text-xs tabular-nums"
                style={{
                  borderRadius: px === 9999 ? '9999px' : `${px}px`,
                  backgroundColor: palette.background,
                  borderColor: palette.accent,
                  color: palette.textPrimary,
                }}
              >
                {px === 9999 ? 'Full' : `${px}px`}
              </div>
              <div className="text-[11px] font-mono text-[#6E6E73] dark:text-[#A1A1A6] truncate">
                {label}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Shadow Elevation Scale */}
      <section className="p-6 rounded-2xl bg-white dark:bg-[#232326] border border-black/[0.08] dark:border-white/[0.08] space-y-4">
        <div>
          <h2 className="font-studio-display text-sm font-semibold text-[#1D1D1F] dark:text-[#F5F5F7]">
            Elevation &amp; Shadow Tokens
          </h2>
          <p className="text-xs text-[#6E6E73] dark:text-[#A1A1A6] mt-0.5">
            Previewed directly on your active canvas and card surface colors.
          </p>
        </div>

        <div
          className="p-6 rounded-xl grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6"
          style={{ backgroundColor: palette.background }}
        >
          {([
            ['--shadow-xs', 'Subtle', shadows.xs],
            ['--shadow-sm', 'Card', shadows.sm],
            ['--shadow-md', 'Popover', shadows.md],
            ['--shadow-lg', 'Modal Sheet', shadows.lg],
          ] as const).map(([token, role, val]) => (
            <div
              key={token}
              className="p-5 border transition-shadow duration-200"
              style={{
                backgroundColor: palette.surface,
                borderColor: palette.border,
                borderRadius: `${radii.lg}px`,
                boxShadow: val,
                color: palette.textPrimary,
              }}
            >
              <div className="text-sm font-semibold">{role}</div>
              <div className="text-[11px] font-mono mt-1" style={{ color: palette.textSecondary }}>
                {token}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Spacing Rhythm Rulers */}
      <section className="p-6 rounded-2xl bg-white dark:bg-[#232326] border border-black/[0.08] dark:border-white/[0.08] space-y-4">
        <div>
          <h2 className="font-studio-display text-sm font-semibold text-[#1D1D1F] dark:text-[#F5F5F7]">
            Spacing Scale ({tokens.spacingUnitPx}px Base Grid)
          </h2>
        </div>

        <div className="space-y-2.5">
          {spaces.map((sp) => (
            <div key={sp.token} className="flex items-center gap-4 text-xs">
              <span className="w-24 font-mono text-[#6E6E73] dark:text-[#A1A1A6] shrink-0">
                {sp.token}
              </span>
              <span className="w-28 font-mono tabular-nums text-[#1D1D1F] dark:text-[#F5F5F7] shrink-0">
                {sp.px}px · {sp.rem}rem
              </span>
              <div className="flex-1 h-4 flex items-center">
                <div
                  className="h-2.5 rounded-xs transition-all duration-150"
                  style={{
                    width: `${Math.min(100, (sp.px / (tokens.spacingUnitPx * 24)) * 100)}%`,
                    minWidth: '4px',
                    backgroundColor: palette.accent,
                  }}
                />
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
