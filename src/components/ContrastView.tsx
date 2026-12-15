import { useState } from 'react';
import { AlertTriangle, CheckCircle2, Sparkles, XCircle } from 'lucide-react';
import type { ColorPalette, ColorRoleKey } from '../types/designSystem';
import {
  COLOR_ROLE_METADATA,
  autoFixContrast,
  evaluateContrast,
  getOptimalOnColor,
} from '../utils/colorMath';

interface ContrastViewProps {
  palette: ColorPalette;
  onUpdateColor: (role: ColorRoleKey, hex: string) => void;
  onNotify: (message: string) => void;
}

export interface ContrastAuditPair {
  id: string;
  label: string;
  fgRole: ColorRoleKey | 'onAccent';
  fgHex: string;
  bgRole: ColorRoleKey;
  bgHex: string;
  fixTargetRole?: ColorRoleKey;
  targetMin: number;
}

export function buildContrastAuditPairs(palette: ColorPalette): ContrastAuditPair[] {
  const onAccent = getOptimalOnColor(palette.accent);
  return [
    {
      id: 'primary-on-bg',
      label: 'Primary Ink on Canvas',
      fgRole: 'textPrimary',
      fgHex: palette.textPrimary,
      bgRole: 'background',
      bgHex: palette.background,
      fixTargetRole: 'textPrimary',
      targetMin: 4.5,
    },
    {
      id: 'secondary-on-bg',
      label: 'Secondary Ink on Canvas',
      fgRole: 'textSecondary',
      fgHex: palette.textSecondary,
      bgRole: 'background',
      bgHex: palette.background,
      fixTargetRole: 'textSecondary',
      targetMin: 4.5,
    },
    {
      id: 'primary-on-surface',
      label: 'Primary Ink on Card Surface',
      fgRole: 'textPrimary',
      fgHex: palette.textPrimary,
      bgRole: 'surface',
      bgHex: palette.surface,
      fixTargetRole: 'textPrimary',
      targetMin: 4.5,
    },
    {
      id: 'secondary-on-surface',
      label: 'Secondary Ink on Card Surface',
      fgRole: 'textSecondary',
      fgHex: palette.textSecondary,
      bgRole: 'surface',
      bgHex: palette.surface,
      fixTargetRole: 'textSecondary',
      targetMin: 4.5,
    },
    {
      id: 'accent-on-surface',
      label: 'Accent Link on Card Surface',
      fgRole: 'accent',
      fgHex: palette.accent,
      bgRole: 'surface',
      bgHex: palette.surface,
      fixTargetRole: 'accent',
      targetMin: 4.5,
    },
    {
      id: 'on-accent-btn',
      label: 'Button Label on Primary Accent',
      fgRole: 'onAccent',
      fgHex: onAccent,
      bgRole: 'accent',
      bgHex: palette.accent,
      fixTargetRole: 'accent',
      targetMin: 4.5,
    },
    {
      id: 'success-on-surface',
      label: 'Success Text on Card Surface',
      fgRole: 'success',
      fgHex: palette.success,
      bgRole: 'surface',
      bgHex: palette.surface,
      fixTargetRole: 'success',
      targetMin: 4.5,
    },
    {
      id: 'warning-on-surface',
      label: 'Warning Text on Card Surface',
      fgRole: 'warning',
      fgHex: palette.warning,
      bgRole: 'surface',
      bgHex: palette.surface,
      fixTargetRole: 'warning',
      targetMin: 4.5,
    },
    {
      id: 'error-on-surface',
      label: 'Destructive Text on Card Surface',
      fgRole: 'error',
      fgHex: palette.error,
      bgRole: 'surface',
      bgHex: palette.surface,
      fixTargetRole: 'error',
      targetMin: 4.5,
    },
  ];
}

export function ContrastView({ palette, onUpdateColor, onNotify }: ContrastViewProps) {
  const [customFgRole, setCustomFgRole] = useState<ColorRoleKey>('accent');
  const [customBgRole, setCustomBgRole] = useState<ColorRoleKey>('surface');

  const pairs = buildContrastAuditPairs(palette);
  const passingAA = pairs.filter((item) => evaluateContrast(item.fgHex, item.bgHex).aaNormal).length;
  const passingAAA = pairs.filter((item) => evaluateContrast(item.fgHex, item.bgHex).aaaNormal).length;

  const customFgHex = palette[customFgRole];
  const customBgHex = palette[customBgRole];
  const customResult = evaluateContrast(customFgHex, customBgHex);

  const handleAutoFix = (pair: ContrastAuditPair, targetRatio: number) => {
    if (!pair.fixTargetRole) return;
    if (pair.fgRole === 'onAccent') {
      // Adjust the accent background color to contrast cleanly against its optimal label
      const fixedAccent = autoFixContrast(pair.bgHex, pair.fgHex, targetRatio);
      onUpdateColor('accent', fixedAccent);
      onNotify(`Adjusted Primary Accent to ${fixedAccent} for WCAG ${targetRatio >= 7 ? 'AAA' : 'AA'}`);
      return;
    }
    const fixedFg = autoFixContrast(pair.fgHex, pair.bgHex, targetRatio);
    onUpdateColor(pair.fixTargetRole, fixedFg);
    onNotify(`Adjusted ${pair.label} to ${fixedFg} (${evaluateContrast(fixedFg, pair.bgHex).ratio.toFixed(2)}:1)`);
  };

  const handleFixAllFailing = () => {
    let fixedCount = 0;
    for (const pair of pairs) {
      const res = evaluateContrast(pair.fgHex, pair.bgHex);
      if (!res.aaNormal && pair.fixTargetRole) {
        if (pair.fgRole === 'onAccent') {
          onUpdateColor('accent', autoFixContrast(pair.bgHex, pair.fgHex, 4.5));
        } else {
          onUpdateColor(pair.fixTargetRole, autoFixContrast(pair.fgHex, pair.bgHex, 4.5));
        }
        fixedCount++;
      }
    }
    onNotify(fixedCount > 0 ? `Auto-fixed ${fixedCount} failing contrast pair(s)` : 'All pairs already pass WCAG AA');
  };

  return (
    <div className="space-y-8">
      {/* Audit Summary Bar */}
      <section className="p-5 rounded-2xl bg-white dark:bg-[#232326] border border-black/[0.08] dark:border-white/[0.08] flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-6">
          <div>
            <div className="text-xs text-[#6E6E73] dark:text-[#A1A1A6]">WCAG 2.1 AA Pass Rate</div>
            <div className="text-2xl font-studio-display font-bold tabular-nums text-[#1D1D1F] dark:text-[#F5F5F7] mt-0.5">
              {passingAA} / {pairs.length}
            </div>
          </div>
          <div className="h-9 w-px bg-black/[0.08] dark:bg-white/[0.08] hidden sm:block" />
          <div>
            <div className="text-xs text-[#6E6E73] dark:text-[#A1A1A6]">WCAG 2.1 AAA Pass Rate</div>
            <div className="text-2xl font-studio-display font-bold tabular-nums text-[#1D1D1F] dark:text-[#F5F5F7] mt-0.5">
              {passingAAA} / {pairs.length}
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={handleFixAllFailing}
          disabled={passingAA === pairs.length}
          className="flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold bg-[#0071E3] text-white hover:bg-[#0062C4] disabled:opacity-40 disabled:pointer-events-none transition-all whitespace-nowrap"
        >
          <Sparkles className="w-3.5 h-3.5" />
          Auto-Fix All Failing Pairs
        </button>
      </section>

      {/* Automated Contrast Audit Table */}
      <section
        aria-label="Automated WCAG Contrast Matrix"
        className="rounded-2xl bg-white dark:bg-[#232326] border border-black/[0.08] dark:border-white/[0.08] overflow-hidden"
      >
        <div className="px-5 py-4 border-b border-black/[0.08] dark:border-white/[0.08] flex items-center justify-between">
          <h2 className="font-studio-display text-sm font-semibold text-[#1D1D1F] dark:text-[#F5F5F7]">
            Semantic Pairing Audit
          </h2>
          <span className="text-xs text-[#6E6E73] dark:text-[#A1A1A6]">
            AA Normal ≥ 4.5:1 · AA Large ≥ 3.0:1 · AAA ≥ 7.0:1
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-black/[0.06] dark:border-white/[0.06] text-[11px] font-semibold text-[#6E6E73] dark:text-[#8E8E93]">
                <th className="py-3 px-5">Combination</th>
                <th className="py-3 px-4">Live Sample</th>
                <th className="py-3 px-4 text-right">Ratio</th>
                <th className="py-3 px-4">AA Normal</th>
                <th className="py-3 px-4">AAA Normal</th>
                <th className="py-3 px-5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-black/[0.06] dark:divide-white/[0.06] text-xs">
              {pairs.map((pair) => {
                const res = evaluateContrast(pair.fgHex, pair.bgHex);
                return (
                  <tr
                    key={pair.id}
                    data-testid={`contrast-row-${pair.id}`}
                    className="hover:bg-black/[0.02] dark:hover:bg-white/[0.02] transition-colors"
                  >
                    <td className="py-3.5 px-5">
                      <div className="font-medium text-[#1D1D1F] dark:text-[#F5F5F7]">
                        {pair.label}
                      </div>
                      <div className="font-mono tabular-nums text-[11px] text-[#6E6E73] dark:text-[#8E8E93] mt-0.5">
                        {pair.fgHex} on {pair.bgHex}
                      </div>
                    </td>

                    <td className="py-3.5 px-4">
                      <span
                        className="inline-flex items-center px-3 py-1 rounded-md text-xs font-semibold border border-black/10 dark:border-white/10"
                        style={{ backgroundColor: pair.bgHex, color: pair.fgHex }}
                      >
                        Aa Quick Brown Fox
                      </span>
                    </td>

                    <td className="py-3.5 px-4 text-right font-mono tabular-nums font-semibold text-[#1D1D1F] dark:text-[#F5F5F7]">
                      {res.ratio.toFixed(2)} : 1
                    </td>

                    <td className="py-3.5 px-4 whitespace-nowrap">
                      {res.aaNormal ? (
                        <span className="inline-flex items-center gap-1.5 font-medium text-[#15803D] dark:text-[#30D158]">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          Pass
                        </span>
                      ) : res.aaLarge ? (
                        <span className="inline-flex items-center gap-1.5 font-medium text-[#B45309] dark:text-[#FF9F0A]">
                          <AlertTriangle className="w-3.5 h-3.5" />
                          Large Only
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 font-medium text-[#DC2626] dark:text-[#FF453A]">
                          <XCircle className="w-3.5 h-3.5" />
                          Fail
                        </span>
                      )}
                    </td>

                    <td className="py-3.5 px-4 whitespace-nowrap">
                      {res.aaaNormal ? (
                        <span className="inline-flex items-center gap-1.5 font-medium text-[#15803D] dark:text-[#30D158]">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          Pass
                        </span>
                      ) : (
                        <span className="text-[#6E6E73] dark:text-[#8E8E93]">Below 7:1</span>
                      )}
                    </td>

                    <td className="py-3.5 px-5 text-right whitespace-nowrap">
                      {!res.aaNormal ? (
                        <button
                          type="button"
                          onClick={() => handleAutoFix(pair, 4.5)}
                          className="px-2.5 py-1 rounded-md text-xs font-semibold bg-[#0071E3] text-white hover:bg-[#0062C4] transition-colors"
                        >
                          Fix to AA
                        </button>
                      ) : !res.aaaNormal ? (
                        <button
                          type="button"
                          onClick={() => handleAutoFix(pair, 7.0)}
                          className="px-2.5 py-1 rounded-md text-xs font-medium bg-black/[0.06] dark:bg-white/[0.1] text-[#1D1D1F] dark:text-[#F5F5F7] hover:bg-black/[0.1] dark:hover:bg-white/[0.16] transition-colors"
                        >
                          Boost to AAA
                        </button>
                      ) : (
                        <span className="text-[11px] font-medium text-[#6E6E73] dark:text-[#8E8E93]">
                          Optimal
                        </span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* Interactive Custom Pair Sandbox */}
      <section className="p-5 rounded-2xl bg-white dark:bg-[#232326] border border-black/[0.08] dark:border-white/[0.08] space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="font-studio-display text-sm font-semibold text-[#1D1D1F] dark:text-[#F5F5F7]">
              Interactive Pair Sandbox
            </h2>
            <p className="text-xs text-[#6E6E73] dark:text-[#A1A1A6] mt-0.5">
              Compare any two palette tokens across normal text, large headings, and UI borders.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2">
              <label htmlFor="sandbox-fg" className="text-xs font-medium text-[#6E6E73] dark:text-[#A1A1A6]">
                Foreground
              </label>
              <select
                id="sandbox-fg"
                value={customFgRole}
                onChange={(e) => setCustomFgRole(e.target.value as ColorRoleKey)}
                className="px-2.5 py-1.5 rounded-lg text-xs bg-[#F5F5F7] dark:bg-[#1C1C1E] border border-black/10 dark:border-white/10 text-[#1D1D1F] dark:text-[#F5F5F7]"
              >
                {COLOR_ROLE_METADATA.map((m) => (
                  <option key={m.key} value={m.key}>
                    {m.label} ({palette[m.key]})
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-center gap-2">
              <label htmlFor="sandbox-bg" className="text-xs font-medium text-[#6E6E73] dark:text-[#A1A1A6]">
                Background
              </label>
              <select
                id="sandbox-bg"
                value={customBgRole}
                onChange={(e) => setCustomBgRole(e.target.value as ColorRoleKey)}
                className="px-2.5 py-1.5 rounded-lg text-xs bg-[#F5F5F7] dark:bg-[#1C1C1E] border border-black/10 dark:border-white/10 text-[#1D1D1F] dark:text-[#F5F5F7]"
              >
                {COLOR_ROLE_METADATA.map((m) => (
                  <option key={m.key} value={m.key}>
                    {m.label} ({palette[m.key]})
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          <div
            className="lg:col-span-8 p-6 rounded-xl border border-black/10 dark:border-white/15 space-y-3"
            style={{ backgroundColor: customBgHex, color: customFgHex }}
          >
            <div className="text-2xl font-bold tracking-tight">
              Large Headline Specimen (24px Bold)
            </div>
            <p className="text-base leading-relaxed">
              Body copy at 16px requires a minimum 4.5:1 ratio for WCAG AA compliance and 7.0:1 for enhanced AAA readability across diverse displays.
            </p>
            <div className="pt-2 flex flex-wrap items-center gap-3">
              <span
                className="px-3 py-1.5 text-xs font-semibold rounded-lg border-2"
                style={{ borderColor: customFgHex }}
              >
                UI Component Outline (3.0:1+)
              </span>
            </div>
          </div>

          <div className="lg:col-span-4 p-5 rounded-xl bg-[#F5F5F7] dark:bg-[#1C1C1E] flex flex-col justify-between gap-4">
            <div>
              <div className="text-xs text-[#6E6E73] dark:text-[#A1A1A6]">Measured Ratio</div>
              <div className="text-3xl font-studio-display font-bold font-mono tabular-nums text-[#1D1D1F] dark:text-[#F5F5F7] mt-1">
                {customResult.ratio.toFixed(2)} : 1
              </div>
              <div className="text-xs text-[#6E6E73] dark:text-[#A1A1A6] mt-1">
                Grade: <strong className="text-[#1D1D1F] dark:text-white">{customResult.grade}</strong>
              </div>
            </div>

            <div className="space-y-1.5 text-xs">
              <div className="flex justify-between">
                <span className="text-[#6E6E73] dark:text-[#A1A1A6]">Normal Text (AA 4.5:1)</span>
                <span className={customResult.aaNormal ? 'font-semibold text-[#15803D] dark:text-[#30D158]' : 'font-semibold text-[#DC2626] dark:text-[#FF453A]'}>
                  {customResult.aaNormal ? 'Pass' : 'Fail'}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#6E6E73] dark:text-[#A1A1A6]">Large Text &amp; UI (3.0:1)</span>
                <span className={customResult.aaLarge ? 'font-semibold text-[#15803D] dark:text-[#30D158]' : 'font-semibold text-[#DC2626] dark:text-[#FF453A]'}>
                  {customResult.aaLarge ? 'Pass' : 'Fail'}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#6E6E73] dark:text-[#A1A1A6]">Enhanced AAA (7.0:1)</span>
                <span className={customResult.aaaNormal ? 'font-semibold text-[#15803D] dark:text-[#30D158]' : 'text-[#6E6E73] dark:text-[#8E8E93]'}>
                  {customResult.aaaNormal ? 'Pass' : 'Fail'}
                </span>
              </div>
            </div>

            {!customResult.aaNormal && (
              <button
                type="button"
                onClick={() => {
                  const fixed = autoFixContrast(customFgHex, customBgHex, 4.5);
                  onUpdateColor(customFgRole, fixed);
                  onNotify(`Fixed ${customFgRole} to ${fixed}`);
                }}
                className="w-full py-2 px-3 rounded-lg text-xs font-semibold bg-[#0071E3] text-white hover:bg-[#0062C4] transition-colors"
              >
                Auto-Fix Foreground to AA
              </button>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
