import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Compass, X } from 'lucide-react';
import { Sidebar } from './components/Sidebar';
import { TopBar } from './components/TopBar';
import { LivePreviewView } from './components/LivePreviewView';
import { PaletteView } from './components/PaletteView';
import { TypographyView } from './components/TypographyView';
import { ContrastView, buildContrastAuditPairs } from './components/ContrastView';
import { TokensView } from './components/TokensView';
import { MockupBuilderView } from './components/MockupBuilderView';
import { OnboardingTour } from './components/OnboardingTour';
import { ExportView } from './components/ExportView';
import { BUILTIN_PRESETS } from './data/presets';
import { createInitialMockup } from './data/mockupTemplates';
import type {
  ColorPalette,
  ColorRoleKey,
  DesignSystem,
  TokenConfig,
  TypographyConfig,
  WorkspaceTab,
} from './types/designSystem';
import type { StudioProjectFile, WebsiteMockup } from './types/mockup';
import { evaluateContrast } from './utils/colorMath';
import { generateCssVariables } from './utils/exporters';

const STORAGE_ACTIVE_KEY = 'chromatype_active_system_v1';
const STORAGE_SAVED_KEY = 'chromatype_saved_systems_v1';
const STORAGE_DARK_KEY = 'chromatype_studio_dark_v1';
const STORAGE_MOCKUP_KEY = 'chromatype_mockup_v1';
const STORAGE_SIDEBAR_KEY = 'chromatype_sidebar_collapsed_v1';
const STORAGE_TOUR_KEY = 'chromatype_tour_seen_v1';

interface HistoryEntry {
  system: DesignSystem;
  mockup: WebsiteMockup;
}

const HCI_WORKFLOW_STEPS: Array<{
  tab: WorkspaceTab;
  title: string;
  guidance: string;
}> = [
  {
    tab: 'palette',
    title: 'Step 1: Define Your Color Palette',
    guidance:
      'Pick a curated preset (like BISCAST Academic) or generate a 60/30/10 brand palette. Every color updates your final website mockup automatically.',
  },
  {
    tab: 'typography',
    title: 'Step 2: Set Your Typography Scale',
    guidance:
      'Choose a heading and body font pairing plus a modular scale ratio so headlines, cards, and body text have clear visual hierarchy.',
  },
  {
    tab: 'contrast',
    title: 'Step 3: Verify WCAG Contrast',
    guidance:
      'Audit text, button, and card pairs for WCAG AA/AAA readability and use one-click Auto-Fix on any failing color before building pages.',
  },
  {
    tab: 'tokens',
    title: 'Step 4: Tune Corners, Shadows & Spacing',
    guidance:
      'Adjust corner radius, surface elevation, and the 4px spacing grid to set the visual personality of your interface.',
  },
  {
    tab: 'preview',
    title: 'Step 5: Test Components & Vision Modes',
    guidance:
      'Preview how your tokens behave on UI cards and test color-blindness simulations before assembling your full website layout.',
  },
  {
    tab: 'mockup',
    title: 'Step 6: Build Your Website Mockup',
    guidance:
      'Pick a starter template or add blocks from the left panel, drag sections to reorder, toggle Wireframe vs High-Fi, and edit text or images on the right.',
  },
  {
    tab: 'export',
    title: 'Step 7: Export SVG, PNG & Project File',
    guidance:
      'Download your Full Website Mockup or Design Sheet as an editable .SVG, a crisp 2× .PNG for slides/LMS, or a .JSON backup.',
  },
];

function loadInitialSystem(): DesignSystem {
  try {
    const raw = localStorage.getItem(STORAGE_ACTIVE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as DesignSystem;
      if (parsed && parsed.palette && parsed.typography && parsed.tokens) {
        return parsed;
      }
    }
  } catch {
    // fallback to built-in Cupertino Studio preset
  }
  return BUILTIN_PRESETS[0];
}

function loadInitialMockup(): WebsiteMockup {
  try {
    const raw = localStorage.getItem(STORAGE_MOCKUP_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as WebsiteMockup;
      if (parsed && Array.isArray(parsed.sections)) {
        return parsed;
      }
    }
  } catch {
    // fallback to initial Academic mockup template
  }
  return createInitialMockup();
}

function loadSavedSystems(): DesignSystem[] {
  try {
    const raw = localStorage.getItem(STORAGE_SAVED_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as DesignSystem[];
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {
    // ignore storage parse failure
  }
  return [];
}

function loadStudioDark(): boolean {
  try {
    return localStorage.getItem(STORAGE_DARK_KEY) === 'true';
  } catch {
    return false;
  }
}

function loadSidebarCollapsed(): boolean {
  try {
    return localStorage.getItem(STORAGE_SIDEBAR_KEY) === 'true';
  } catch {
    return false;
  }
}

function loadShowOnboarding(): boolean {
  try {
    return localStorage.getItem(STORAGE_TOUR_KEY) !== 'true';
  } catch {
    return false;
  }
}

export default function App() {
  const [activeTab, setActiveTab] = useState<WorkspaceTab>('palette');
  const [system, setSystem] = useState<DesignSystem>(loadInitialSystem);
  const [mockup, setMockup] = useState<WebsiteMockup>(loadInitialMockup);
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [savedSystems, setSavedSystems] = useState<DesignSystem[]>(loadSavedSystems);
  const [studioDark, setStudioDark] = useState<boolean>(loadStudioDark);
  const [sidebarCollapsed, setSidebarCollapsed] = useState<boolean>(loadSidebarCollapsed);
  const [showOnboarding, setShowOnboarding] = useState<boolean>(loadShowOnboarding);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [showGuide, setShowGuide] = useState(true);
  const [copiedCss, setCopiedCss] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const mainRef = useRef<HTMLElement | null>(null);
  const stateRef = useRef<HistoryEntry>({ system, mockup });

  stateRef.current = { system, mockup };

  useEffect(() => {
    mainRef.current?.scrollTo({ top: 0, behavior: 'auto' });
  }, [activeTab]);

  // Sync studio appearance with Tailwind v4 .dark root class
  useEffect(() => {
    const root = document.documentElement;
    if (studioDark) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem(STORAGE_DARK_KEY, String(studioDark));
    } catch {
      // ignore
    }
  }, [studioDark]);

  // Persist active system, mockup, and custom library
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_ACTIVE_KEY, JSON.stringify(system));
    } catch {
      // ignore
    }
  }, [system]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_MOCKUP_KEY, JSON.stringify(mockup));
    } catch {
      // ignore quota limits if student uploads large image
    }
  }, [mockup]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_SAVED_KEY, JSON.stringify(savedSystems));
    } catch {
      // ignore
    }
  }, [savedSystems]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_SIDEBAR_KEY, String(sidebarCollapsed));
    } catch {
      // ignore
    }
  }, [sidebarCollapsed]);

  const notify = useCallback((message: string) => {
    setToastMessage(message);
  }, []);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = setTimeout(() => setToastMessage(null), 2400);
    return () => clearTimeout(timer);
  }, [toastMessage]);

  const pushHistorySnapshot = useCallback((snapshot: HistoryEntry) => {
    setHistory((h) => [...h.slice(-19), snapshot]);
  }, []);

  const commitSystem = useCallback(
    (updater: (prev: DesignSystem) => DesignSystem) => {
      const snapshot = stateRef.current;
      pushHistorySnapshot(snapshot);
      setSystem((prev) => updater(prev));
    },
    [pushHistorySnapshot]
  );

  const commitMockup = useCallback(
    (updater: (prev: WebsiteMockup) => WebsiteMockup) => {
      const snapshot = stateRef.current;
      pushHistorySnapshot(snapshot);
      setMockup((prev) => updater(prev));
    },
    [pushHistorySnapshot]
  );

  const handleUndo = useCallback(() => {
    setHistory((prev) => {
      if (prev.length === 0) return prev;
      const last = prev[prev.length - 1];
      setSystem(last.system);
      setMockup(last.mockup);
      notify('Reverted last change');
      return prev.slice(0, -1);
    });
  }, [notify]);

  // Cmd/Ctrl+Z undo and Cmd/Ctrl+\ sidebar toggle shortcuts
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === '\\') {
        e.preventDefault();
        setSidebarCollapsed((prev) => !prev);
        return;
      }
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) return;
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'z' && !e.shiftKey) {
        if (history.length > 0) {
          e.preventDefault();
          handleUndo();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [history.length, handleUndo]);

  const handleUpdateColor = useCallback(
    (role: ColorRoleKey, hex: string) => {
      commitSystem((prev) => ({
        ...prev,
        palette: { ...prev.palette, [role]: hex },
      }));
    },
    [commitSystem]
  );

  const handleReplacePalette = useCallback(
    (nextPalette: ColorPalette) => {
      commitSystem((prev) => ({
        ...prev,
        palette: nextPalette,
      }));
    },
    [commitSystem]
  );

  const handleUpdateTypography = useCallback(
    (patch: Partial<TypographyConfig>) => {
      commitSystem((prev) => ({
        ...prev,
        typography: { ...prev.typography, ...patch },
      }));
    },
    [commitSystem]
  );

  const handleUpdateTokens = useCallback(
    (patch: Partial<TokenConfig>) => {
      commitSystem((prev) => ({
        ...prev,
        tokens: { ...prev.tokens, ...patch },
      }));
    },
    [commitSystem]
  );

  const handleSelectPreset = useCallback(
    (preset: DesignSystem) => {
      commitSystem(() => ({
        ...preset,
        palette: { ...preset.palette },
        typography: { ...preset.typography },
        tokens: { ...preset.tokens },
      }));
      notify(`Loaded ${preset.name}`);
    },
    [commitSystem, notify]
  );

  const handleApplyPresetById = useCallback(
    (presetId: string) => {
      const found = BUILTIN_PRESETS.find((p) => p.id === presetId);
      if (found) {
        handleSelectPreset(found);
      }
    },
    [handleSelectPreset]
  );

  const handleReset = useCallback(() => {
    commitSystem(() => BUILTIN_PRESETS[0]);
    notify('Reset to Cupertino Studio defaults');
  }, [commitSystem, notify]);

  const handleSaveCurrentSystem = useCallback(
    (name: string) => {
      const id = `custom-${Date.now()}`;
      const saved: DesignSystem = {
        ...system,
        id,
        name,
        description: 'Custom saved studio system',
        isCustom: true,
      };
      setSavedSystems((prev) => [saved, ...prev]);
      setSystem(saved);
      notify(`Saved "${name}" to library`);
    },
    [system, notify]
  );

  const handleDeleteSavedSystem = useCallback(
    (id: string) => {
      setSavedSystems((prev) => prev.filter((item) => item.id !== id));
      notify('Removed saved system');
    },
    [notify]
  );

  const handleImportProject = useCallback(
    (project: StudioProjectFile) => {
      pushHistorySnapshot(stateRef.current);
      setSystem(project.system);
      setMockup(project.mockup);
      notify(`Imported "${project.mockup.title}"`);
    },
    [pushHistorySnapshot, notify]
  );

  const handleQuickCopyCss = useCallback(async () => {
    const css = generateCssVariables(system);
    try {
      await navigator.clipboard.writeText(css);
      setCopiedCss(true);
      notify('Copied CSS variables to clipboard');
      setTimeout(() => setCopiedCss(false), 1800);
    } catch {
      setActiveTab('export');
      notify('Opened Export studio to copy CSS');
    }
  }, [system, notify]);

  const handleCloseOnboarding = useCallback(() => {
    setShowOnboarding(false);
    try {
      localStorage.setItem(STORAGE_TOUR_KEY, 'true');
    } catch {
      // ignore
    }
  }, []);

  const failingContrastCount = useMemo(() => {
    const pairs = buildContrastAuditPairs(system.palette);
    return pairs.filter((pair) => !evaluateContrast(pair.fgHex, pair.bgHex).aaNormal).length;
  }, [system.palette]);

  const currentStepIndex = HCI_WORKFLOW_STEPS.findIndex((s) => s.tab === activeTab);
  const currentStep = HCI_WORKFLOW_STEPS[currentStepIndex] ?? HCI_WORKFLOW_STEPS[0];
  const prevStep = currentStepIndex > 0 ? HCI_WORKFLOW_STEPS[currentStepIndex - 1] : null;
  const nextStep =
    currentStepIndex >= 0 && currentStepIndex < HCI_WORKFLOW_STEPS.length - 1
      ? HCI_WORKFLOW_STEPS[currentStepIndex + 1]
      : null;

  return (
    <div className="h-screen w-full overflow-hidden flex bg-[#F5F5F7] dark:bg-[#161618] text-[#1D1D1F] dark:text-[#F5F5F7]">
      <Sidebar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        activeSystem={system}
        builtinPresets={BUILTIN_PRESETS}
        savedSystems={savedSystems}
        onSelectPreset={handleSelectPreset}
        onSaveCurrentSystem={handleSaveCurrentSystem}
        onDeleteSavedSystem={handleDeleteSavedSystem}
        studioDark={studioDark}
        onToggleStudioDark={() => setStudioDark((prev) => !prev)}
        collapsed={sidebarCollapsed}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
        failingContrastCount={failingContrastCount}
      />

      <div className="flex-1 flex flex-col min-w-0 h-full overflow-hidden">
        <TopBar
          activeTab={activeTab}
          activeSystem={system}
          canUndo={history.length > 0}
          onUndo={handleUndo}
          onReset={handleReset}
          onQuickCopyCss={handleQuickCopyCss}
          copiedCss={copiedCss}
          onOpenExport={() => setActiveTab('export')}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          sidebarCollapsed={sidebarCollapsed}
          onToggleSidebar={() => setSidebarCollapsed((prev) => !prev)}
          onOpenTutorial={() => setShowOnboarding(true)}
        />

        <main
          ref={mainRef}
          className={`flex-1 overflow-y-auto scrollbar-gutter-stable py-5 ${
            activeTab === 'mockup' ? 'px-3 sm:px-5' : 'px-4 sm:px-6 lg:px-8'
          }`}
        >
          <div
            className={`${
              activeTab === 'mockup' ? 'max-w-[1600px]' : 'max-w-[1200px]'
            } mx-auto pb-12 space-y-5`}
          >
            {/* Guided Step-by-Step HCI Banner */}
            {showGuide ? (
              <div className="p-3.5 sm:px-5 rounded-2xl bg-white dark:bg-[#232326] border border-black/[0.08] dark:border-white/[0.08] flex flex-wrap items-center justify-between gap-3 shadow-2xs">
                <div className="flex items-start gap-3 min-w-0 flex-1">
                  <div className="w-8 h-8 rounded-xl bg-[#0071E3]/12 dark:bg-[#0A84FF]/20 text-[#0071E3] dark:text-[#64D2FF] flex items-center justify-center shrink-0 mt-0.5">
                    <Compass className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-[11px] font-mono font-semibold uppercase tracking-wider text-[#0071E3] dark:text-[#64D2FF]">
                        HCI Lab · Step {currentStepIndex + 1} of {HCI_WORKFLOW_STEPS.length}
                      </span>
                      <span className="text-xs font-semibold text-[#1D1D1F] dark:text-[#F5F5F7]">
                        {currentStep.title}
                      </span>
                    </div>
                    <p className="text-xs text-[#6E6E73] dark:text-[#A1A1A6] mt-0.5 leading-relaxed">
                      {currentStep.guidance}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  {prevStep && (
                    <button
                      type="button"
                      onClick={() => setActiveTab(prevStep.tab)}
                      className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium bg-black/[0.05] dark:bg-white/[0.08] text-[#1D1D1F] dark:text-[#F5F5F7] hover:bg-black/[0.09] dark:hover:bg-white/[0.14] transition-colors"
                    >
                      <ArrowLeft className="w-3.5 h-3.5" />
                      Back
                    </button>
                  )}
                  {nextStep && (
                    <button
                      type="button"
                      onClick={() => setActiveTab(nextStep.tab)}
                      className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#0071E3] text-white hover:bg-[#0062C4] transition-colors"
                    >
                      Next Step
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setShowGuide(false)}
                    aria-label="Hide HCI step guide"
                    className="p-1.5 rounded-lg text-[#8E8E93] hover:text-[#1D1D1F] dark:hover:text-white hover:bg-black/[0.05] dark:hover:bg-white/[0.08]"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ) : (
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => setShowGuide(true)}
                  className="text-xs font-medium text-[#0071E3] dark:text-[#64D2FF] hover:underline flex items-center gap-1"
                >
                  <Compass className="w-3.5 h-3.5" />
                  Show HCI Step Guide ({currentStepIndex + 1}/7)
                </button>
              </div>
            )}

            <div key={activeTab} className="animate-view-enter">
              {activeTab === 'palette' && (
                <PaletteView
                  palette={system.palette}
                  onUpdateColor={handleUpdateColor}
                  onReplacePalette={handleReplacePalette}
                  onNotify={notify}
                />
              )}
              {activeTab === 'typography' && (
                <TypographyView
                  typography={system.typography}
                  palette={system.palette}
                  onUpdateTypography={handleUpdateTypography}
                  onNotify={notify}
                />
              )}
              {activeTab === 'contrast' && (
                <ContrastView
                  palette={system.palette}
                  onUpdateColor={handleUpdateColor}
                  onNotify={notify}
                />
              )}
              {activeTab === 'tokens' && (
                <TokensView
                  tokens={system.tokens}
                  palette={system.palette}
                  onUpdateTokens={handleUpdateTokens}
                />
              )}
              {activeTab === 'preview' && (
                <LivePreviewView system={system} onJumpToTab={(tab) => setActiveTab(tab)} />
              )}
              {activeTab === 'mockup' && (
                <MockupBuilderView
                  system={system}
                  mockup={mockup}
                  onChangeMockup={commitMockup}
                  onApplyPresetById={handleApplyPresetById}
                  onNotify={notify}
                />
              )}
              {activeTab === 'export' && (
                <ExportView
                  system={system}
                  mockup={mockup}
                  onImportProject={handleImportProject}
                  onNotify={notify}
                />
              )}
            </div>
          </div>
        </main>
      </div>

      {/* First-time & Replayable Interactive Tutorial */}
      <OnboardingTour
        open={showOnboarding}
        onClose={handleCloseOnboarding}
        onJumpToTab={setActiveTab}
        onApplyAcademicPreset={() => handleApplyPresetById('biscast-academic')}
      />

      {/* Subtle macOS Floating HUD Toast */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-50 px-4 py-2.5 rounded-xl bg-[#1D1D1F]/92 dark:bg-[#2C2C2E]/95 text-white text-xs font-medium shadow-lg backdrop-blur-md border border-white/10 animate-toast-enter"
        >
          {toastMessage}
        </div>
      )}
    </div>
  );
}
