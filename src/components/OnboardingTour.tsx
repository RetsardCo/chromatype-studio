import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Download,
  LayoutTemplate,
  Maximize2,
  Palette,
  Sparkles,
  X,
} from 'lucide-react';
import type { WorkspaceTab } from '../types/designSystem';

interface OnboardingTourProps {
  open: boolean;
  onClose: () => void;
  onJumpToTab: (tab: WorkspaceTab) => void;
  onApplyAcademicPreset: () => void;
}

interface TourStep {
  id: string;
  badge: string;
  title: string;
  subtitle: string;
  bullets: string[];
  targetTab: WorkspaceTab;
}

const TOUR_STEPS: TourStep[] = [
  {
    id: 'welcome',
    badge: 'Welcome · 1 of 5',
    title: 'Design System to Website Mockup — Zero Figma Needed',
    subtitle:
      'ChromaType Studio guides you step by step from choosing accessible colors and fonts to building and exporting a full-page website mockup for your HCI project.',
    bullets: [
      'Steps 1–5: Build and verify your Design Sheet (colors, type scale, WCAG contrast, tokens).',
      'Step 6: Assemble a full website mockup by picking templates and dragging blocks.',
      'Step 7: Export crisp SVG, 2× PNG, CSS tokens, and a portable .JSON project backup.',
    ],
    targetTab: 'palette',
  },
  {
    id: 'design-sheet',
    badge: 'Design Sheet · 2 of 5',
    title: 'Set Your Palette, Typography & Contrast First',
    subtitle:
      'Every change you make in Steps 1–4 automatically updates your Website Mockup—so your buttons, cards, and headings always stay consistent and WCAG AA/AAA compliant.',
    bullets: [
      'Start from a Curated Preset (like BISCAST Academic) or generate a 60/30/10 harmony palette.',
      'Check Step 3 (WCAG Contrast) and click Auto-Fix on any failing text/button pair.',
      'Adjust corner radius and shadow strength in Step 4 to match your app personality.',
    ],
    targetTab: 'palette',
  },
  {
    id: 'mockup-builder',
    badge: 'Mockup Builder · 3 of 5',
    title: 'Build Your Website Mockup Block by Block',
    subtitle:
      'In Step 6, start with a template (Academic Landing, SaaS, Portfolio, or Minimal) and customize every section live without drawing rectangles manually.',
    bullets: [
      'Left Panel: Drag sections to reorder in Outline, or click + Add Block to insert new sections.',
      'Top Toolbar: Switch instantly between Wireframe (structure) and High-Fi (branded UI).',
      'Right Inspector: Click any section on the canvas to edit copy, surface tone, or upload photos.',
    ],
    targetTab: 'mockup',
  },
  {
    id: 'focus-fullscreen',
    badge: 'Workspace View · 4 of 5',
    title: 'Hide Sidebars & Open Fullscreen for Critiques',
    subtitle:
      'Need more room to view your entire page? Collapse panels at any time or launch distraction-free Fullscreen mode.',
    bullets: [
      'Click "Hide Sidebar" in the top bar (or press Ctrl+\\) to collapse the main left menu.',
      'Use "Blocks" and "Inspector" toggles in Step 6 to expand the mockup canvas.',
      'Click "Fullscreen" in Step 6 for a clean presentation view (press Esc to exit).',
    ],
    targetTab: 'mockup',
  },
  {
    id: 'export',
    badge: 'Submission & Handoff · 5 of 5',
    title: 'Export SVG, 2× PNG & Project Files in One Click',
    subtitle:
      'When your mockup and design sheet are ready, head to Step 7 to download classroom deliverables.',
    bullets: [
      'Download .PNG (2×) for crisp high-resolution screenshots in slides or PDF reports.',
      'Download .SVG for scalable vector sheets (both Website Mockup and Design Spec Sheet).',
      'Download .JSON Project Backup so you can save, share, or resume on any browser.',
    ],
    targetTab: 'export',
  },
];

function TourVisual({ stepIndex }: { stepIndex: number }) {
  switch (stepIndex) {
    case 0:
      return (
        <div className="grid grid-cols-3 gap-2.5 p-4 rounded-2xl bg-[#F5F5F7] dark:bg-[#161618] border border-black/[0.06] dark:border-white/[0.08]">
          {[
            { label: '1–4. Design Sheet', icon: Palette, desc: 'Colors, Type & WCAG' },
            { label: '6. Mockup Builder', icon: LayoutTemplate, desc: 'Drag & Edit Blocks' },
            { label: '7. SVG & 2× PNG', icon: Download, desc: 'Export Deliverables' },
          ].map((card, i) => {
            const Icon = card.icon;
            return (
              <div
                key={card.label}
                className="p-3 rounded-xl bg-white dark:bg-[#232326] border border-black/[0.06] dark:border-white/[0.08] space-y-1.5 shadow-2xs"
              >
                <div className="w-7 h-7 rounded-lg bg-[#0071E3]/12 text-[#0071E3] dark:text-[#64D2FF] flex items-center justify-center">
                  <Icon className="w-4 h-4" />
                </div>
                <div className="text-[11px] font-semibold text-[#1D1D1F] dark:text-white">
                  {card.label}
                </div>
                <div className="text-[10.5px] text-[#6E6E73] dark:text-[#A1A1A6]">
                  {card.desc}
                </div>
                {i < 2 && (
                  <div className="text-[10px] font-mono text-[#0071E3] dark:text-[#64D2FF] pt-0.5">
                    Step {i === 0 ? '1 → 5' : '6 → 7'}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      );
    case 1:
      return (
        <div className="p-4 rounded-2xl bg-[#F5F5F7] dark:bg-[#161618] border border-black/[0.06] dark:border-white/[0.08] flex items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            {['#F6F4F0', '#FFFFFF', '#5B0D18', '#E6B84C', '#1A1615'].map((hex) => (
              <div key={hex} className="text-center space-y-1">
                <div
                  className="w-9 h-9 rounded-xl border border-black/15 shadow-xs"
                  style={{ backgroundColor: hex }}
                />
                <div className="text-[9.5px] font-mono text-[#6E6E73]">{hex}</div>
              </div>
            ))}
          </div>
          <div className="px-3 py-2 rounded-xl bg-white dark:bg-[#232326] border border-black/[0.06] dark:border-white/[0.08] text-right">
            <div className="text-[10px] font-mono text-[#15803D] dark:text-[#30D158] font-semibold">
              WCAG AAA · 15.46:1
            </div>
            <div className="text-xs font-semibold text-[#1D1D1F] dark:text-white mt-0.5">
              Live Synced Tokens
            </div>
          </div>
        </div>
      );
    case 2:
      return (
        <div className="p-4 rounded-2xl bg-[#F5F5F7] dark:bg-[#161618] border border-black/[0.06] dark:border-white/[0.08] grid grid-cols-[110px_1fr_110px] gap-2.5 items-stretch">
          <div className="p-2 rounded-xl bg-white dark:bg-[#232326] border border-black/[0.06] space-y-1.5">
            <div className="text-[9.5px] font-semibold text-[#6E6E73]">Outline</div>
            {['1. Navbar', '2. Split Hero', '3. 3-Col Cards', '4. Footer'].map((b, idx) => (
              <div
                key={b}
                className={`px-1.5 py-1 rounded text-[10px] truncate ${
                  idx === 1
                    ? 'bg-[#0071E3]/15 text-[#0071E3] font-semibold'
                    : 'bg-black/[0.04] dark:bg-white/[0.05] text-[#3A3A3C] dark:text-[#D1D1D6]'
                }`}
              >
                {b}
              </div>
            ))}
          </div>
          <div className="p-2.5 rounded-xl bg-white dark:bg-[#232326] border-2 border-[#0071E3]/40 space-y-2">
            <div className="h-3 rounded bg-[#5B0D18]" />
            <div className="grid grid-cols-2 gap-2">
              <div className="space-y-1">
                <div className="h-3 w-4/5 rounded bg-[#1D1D1F]/80 dark:bg-white/80" />
                <div className="h-2 w-full rounded bg-[#1D1D1F]/20 dark:bg-white/20" />
                <div className="h-4 w-14 rounded bg-[#0071E3]" />
              </div>
              <div className="h-14 rounded-lg bg-[#5B0D18]/20 border border-[#5B0D18]/30" />
            </div>
          </div>
          <div className="p-2 rounded-xl bg-white dark:bg-[#232326] border border-black/[0.06] space-y-1.5">
            <div className="text-[9.5px] font-semibold text-[#6E6E73]">Inspector</div>
            <div className="h-4 rounded bg-black/[0.05] dark:bg-white/[0.08]" />
            <div className="h-7 rounded bg-black/[0.05] dark:bg-white/[0.08]" />
            <div className="h-5 rounded bg-[#0071E3]/15" />
          </div>
        </div>
      );
    case 3:
      return (
        <div className="p-4 rounded-2xl bg-[#F5F5F7] dark:bg-[#161618] border border-black/[0.06] dark:border-white/[0.08] flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-white dark:bg-[#232326] border border-black/10 flex items-center justify-center text-[#0071E3]">
              <Maximize2 className="w-4 h-4" />
            </div>
            <div>
              <div className="text-xs font-semibold text-[#1D1D1F] dark:text-white">
                Hide Sidebar (Ctrl+\) + Fullscreen
              </div>
              <div className="text-[11px] text-[#6E6E73] dark:text-[#A1A1A6]">
                Collapse side panels to inspect your 1280px website mockup edge-to-edge.
              </div>
            </div>
          </div>
          <span className="px-2.5 py-1 rounded-lg bg-[#1D1D1F] text-white text-[10.5px] font-mono shrink-0">
            Esc to exit
          </span>
        </div>
      );
    default:
      return (
        <div className="p-4 rounded-2xl bg-[#F5F5F7] dark:bg-[#161618] border border-black/[0.06] dark:border-white/[0.08] flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-1.5 rounded-lg bg-white dark:bg-[#232326] border border-black/10 text-xs font-semibold text-[#1D1D1F] dark:text-white">
              .SVG Vector
            </span>
            <span className="px-2.5 py-1.5 rounded-lg bg-[#0071E3] text-xs font-semibold text-white">
              2× .PNG Image
            </span>
            <span className="px-2.5 py-1.5 rounded-lg bg-white dark:bg-[#232326] border border-black/10 text-xs font-semibold text-[#1D1D1F] dark:text-white">
              .JSON Backup
            </span>
          </div>
          <span className="text-[11px] font-medium text-[#15803D] dark:text-[#30D158] flex items-center gap-1">
            <CheckCircle2 className="w-3.5 h-3.5" />
            Ready for LMS &amp; Slides
          </span>
        </div>
      );
  }
}

export function OnboardingTour({
  open,
  onClose,
  onJumpToTab,
  onApplyAcademicPreset,
}: OnboardingTourProps) {
  const [stepIndex, setStepIndex] = useState(0);

  useEffect(() => {
    if (!open) return;
    setStepIndex(0);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      } else if (e.key === 'ArrowRight') {
        setStepIndex((prev) => Math.min(TOUR_STEPS.length - 1, prev + 1));
      } else if (e.key === 'ArrowLeft') {
        setStepIndex((prev) => Math.max(0, prev - 1));
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const step = TOUR_STEPS[stepIndex];
  const isFirst = stepIndex === 0;
  const isLast = stepIndex === TOUR_STEPS.length - 1;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="onboarding-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/45 backdrop-blur-sm animate-backdrop-enter"
    >
      <div className="w-full max-w-[640px] rounded-3xl bg-white dark:bg-[#232326] border border-black/[0.08] dark:border-white/[0.12] shadow-2xl overflow-hidden animate-modal-enter">
        {/* Header */}
        <div className="px-6 pt-5 pb-4 border-b border-black/[0.06] dark:border-white/[0.08] flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="w-7 h-7 rounded-xl bg-[#0071E3]/12 dark:bg-[#0A84FF]/20 text-[#0071E3] dark:text-[#64D2FF] flex items-center justify-center">
              <Sparkles className="w-4 h-4" />
            </span>
            <span className="text-xs font-mono font-semibold uppercase tracking-wider text-[#0071E3] dark:text-[#64D2FF]">
              {step.badge}
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close tutorial"
            className="p-1.5 rounded-lg text-[#6E6E73] hover:text-[#1D1D1F] dark:text-[#A1A1A6] dark:hover:text-white hover:bg-black/[0.05] dark:hover:bg-white/[0.08] transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div key={step.id} className="p-6 space-y-5 animate-view-enter">
          <div className="space-y-1.5">
            <h2
              id="onboarding-title"
              className="font-studio-display text-xl font-bold text-[#1D1D1F] dark:text-[#F5F5F7] tracking-tight"
            >
              {step.title}
            </h2>
            <p className="text-[13px] text-[#515154] dark:text-[#AEAEB2] leading-relaxed">
              {step.subtitle}
            </p>
          </div>

          <TourVisual stepIndex={stepIndex} />

          <ul className="space-y-2">
            {step.bullets.map((bullet) => (
              <li
                key={bullet}
                className="flex items-start gap-2.5 text-xs text-[#3A3A3C] dark:text-[#D1D1D6] leading-relaxed"
              >
                <CheckCircle2 className="w-4 h-4 text-[#0071E3] dark:text-[#64D2FF] shrink-0 mt-0.5" />
                <span>{bullet}</span>
              </li>
            ))}
          </ul>

          {stepIndex === 1 && (
            <div className="flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl bg-[#5B0D18]/[0.07] dark:bg-[#5B0D18]/25 border border-[#5B0D18]/20">
              <span className="text-xs font-medium text-[#1D1D1F] dark:text-[#F5F5F7]">
                Want to preview with the BISCAST campus colors right away?
              </span>
              <button
                type="button"
                onClick={onApplyAcademicPreset}
                className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#5B0D18] text-white hover:opacity-90 shrink-0"
              >
                Load BISCAST Preset
              </button>
            </div>
          )}
        </div>

        {/* Footer Controls */}
        <div className="px-6 py-4 bg-[#F5F5F7]/70 dark:bg-[#1C1C1E]/80 border-t border-black/[0.06] dark:border-white/[0.08] flex flex-wrap items-center justify-between gap-3">
          {/* Step Dots */}
          <div className="flex items-center gap-1.5" role="tablist" aria-label="Tutorial steps">
            {TOUR_STEPS.map((s, idx) => (
              <button
                key={s.id}
                type="button"
                role="tab"
                aria-selected={idx === stepIndex}
                aria-label={`Go to tutorial step ${idx + 1}`}
                onClick={() => setStepIndex(idx)}
                className={`h-2 rounded-full transition-all duration-200 ${
                  idx === stepIndex
                    ? 'w-6 bg-[#0071E3]'
                    : 'w-2 bg-black/20 dark:bg-white/25 hover:bg-black/35'
                }`}
              />
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-3 py-1.5 rounded-lg text-xs font-medium text-[#6E6E73] dark:text-[#A1A1A6] hover:text-[#1D1D1F] dark:hover:text-white"
            >
              Skip Tour
            </button>

            {!isFirst && (
              <button
                type="button"
                onClick={() => setStepIndex((prev) => Math.max(0, prev - 1))}
                className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium bg-black/[0.06] dark:bg-white/[0.09] text-[#1D1D1F] dark:text-[#F5F5F7] hover:bg-black/[0.1]"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                Previous
              </button>
            )}

            {!isLast ? (
              <button
                type="button"
                onClick={() => setStepIndex((prev) => Math.min(TOUR_STEPS.length - 1, prev + 1))}
                className="flex items-center gap-1 px-4 py-1.5 rounded-lg text-xs font-semibold bg-[#0071E3] text-white hover:bg-[#0062C4]"
              >
                Next
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => {
                    onJumpToTab('palette');
                    onClose();
                  }}
                  className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-black/[0.07] dark:bg-white/[0.12] text-[#1D1D1F] dark:text-white hover:bg-black/[0.12]"
                >
                  Start Step 1 (Palette)
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onJumpToTab('mockup');
                    onClose();
                  }}
                  className="px-4 py-1.5 rounded-lg text-xs font-semibold bg-[#0071E3] text-white hover:bg-[#0062C4]"
                >
                  Open Website Mockup
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
