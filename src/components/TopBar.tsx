import {
  BookOpen,
  Check,
  Copy,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  RotateCcw,
  Undo2,
} from 'lucide-react';
import type { DesignSystem, WorkspaceTab } from '../types/designSystem';

interface TopBarProps {
  activeTab: WorkspaceTab;
  activeSystem: DesignSystem;
  canUndo: boolean;
  onUndo: () => void;
  onReset: () => void;
  onQuickCopyCss: () => void;
  copiedCss: boolean;
  onOpenExport: () => void;
  onOpenMobileMenu: () => void;
  sidebarCollapsed: boolean;
  onToggleSidebar: () => void;
  onOpenTutorial: () => void;
}

const TAB_TITLES: Record<WorkspaceTab, string> = {
  palette: 'Color Palette & Tints',
  typography: 'Typography Scale',
  contrast: 'WCAG Contrast Matrix',
  tokens: 'Tokens & Spacing',
  preview: 'UI Kit Preview',
  mockup: 'Website Mockup Builder',
  export: 'Export SVG & PNG Studio',
};

export function TopBar({
  activeTab,
  activeSystem,
  canUndo,
  onUndo,
  onReset,
  onQuickCopyCss,
  copiedCss,
  onOpenExport,
  onOpenMobileMenu,
  sidebarCollapsed,
  onToggleSidebar,
  onOpenTutorial,
}: TopBarProps) {
  return (
    <header className="sticky top-0 z-30 h-14 shrink-0 flex items-center justify-between gap-4 px-4 sm:px-6 bg-white/80 dark:bg-[#1C1C1E]/85 backdrop-blur-xl border-b border-black/[0.08] dark:border-white/[0.08]">
      {/* Zone 1: Sidebar Toggle + Breadcrumb */}
      <div className="flex items-center gap-2.5 min-w-0">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          aria-label="Open navigation menu"
          className="lg:hidden p-2 -ml-1 rounded-lg text-[#3A3A3C] dark:text-[#E5E5EA] hover:bg-black/[0.05] dark:hover:bg-white/[0.08] transition-colors"
        >
          <Menu className="w-5 h-5" />
        </button>

        <button
          type="button"
          onClick={onToggleSidebar}
          aria-label={sidebarCollapsed ? 'Show sidebar' : 'Hide sidebar'}
          aria-pressed={!sidebarCollapsed}
          title={sidebarCollapsed ? 'Show Sidebar (Ctrl+\\)' : 'Hide Sidebar (Ctrl+\\)'}
          className="hidden lg:flex items-center gap-1.5 px-2 py-1.5 -ml-1 rounded-lg text-xs font-medium text-[#3A3A3C] dark:text-[#D1D1D6] hover:bg-black/[0.05] dark:hover:bg-white/[0.08] transition-colors"
        >
          {sidebarCollapsed ? (
            <PanelLeftOpen className="w-4 h-4 text-[#0071E3] dark:text-[#64D2FF]" />
          ) : (
            <PanelLeftClose className="w-4 h-4" />
          )}
          <span className="hidden xl:inline">
            {sidebarCollapsed ? 'Show Sidebar' : 'Hide Sidebar'}
          </span>
        </button>

        <div className="flex items-center gap-2 text-sm min-w-0">
          <span className="hidden sm:inline font-medium text-[#6E6E73] dark:text-[#8E8E93] whitespace-nowrap truncate max-w-[160px]">
            {activeSystem.name}
          </span>
          <span className="hidden sm:inline text-[#AEAEB2] dark:text-[#636366]" aria-hidden="true">
            /
          </span>
          <h1 className="font-studio-display font-semibold text-[#1D1D1F] dark:text-[#F5F5F7] whitespace-nowrap truncate">
            {TAB_TITLES[activeTab]}
          </h1>
        </div>
      </div>

      {/* Zone 2: Utility Controls (Tutorial / Undo / Reset / Quick Copy CSS) */}
      <div className="hidden md:flex items-center gap-1.5 shrink-0">
        <button
          type="button"
          onClick={onOpenTutorial}
          className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium text-[#0071E3] dark:text-[#64D2FF] bg-[#0071E3]/[0.08] dark:bg-[#0A84FF]/15 hover:bg-[#0071E3]/[0.14] dark:hover:bg-[#0A84FF]/22 transition-colors whitespace-nowrap shrink-0"
        >
          <BookOpen className="w-3.5 h-3.5" />
          Tutorial
        </button>
        <button
          type="button"
          onClick={onUndo}
          disabled={!canUndo}
          aria-label="Undo last change"
          className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium text-[#3A3A3C] dark:text-[#D1D1D6] hover:bg-black/[0.05] dark:hover:bg-white/[0.08] disabled:opacity-35 disabled:pointer-events-none transition-colors whitespace-nowrap shrink-0"
        >
          <Undo2 className="w-3.5 h-3.5" />
          Undo
        </button>
        <button
          type="button"
          onClick={onReset}
          aria-label="Reset to Cupertino default"
          className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium text-[#3A3A3C] dark:text-[#D1D1D6] hover:bg-black/[0.05] dark:hover:bg-white/[0.08] transition-colors whitespace-nowrap shrink-0"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          Reset
        </button>
        <button
          type="button"
          onClick={onQuickCopyCss}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-[#1D1D1F] dark:text-[#F5F5F7] bg-black/[0.05] dark:bg-white/[0.09] hover:bg-black/[0.09] dark:hover:bg-white/[0.14] transition-colors whitespace-nowrap shrink-0"
        >
          {copiedCss ? (
            <>
              <Check className="w-3.5 h-3.5 text-[#15803D] dark:text-[#30D158]" />
              Copied CSS
            </>
          ) : (
            <>
              <Copy className="w-3.5 h-3.5" />
              Copy CSS
            </>
          )}
        </button>
      </div>

      {/* Zone 3: Single Primary Action */}
      <div className="flex items-center gap-2 shrink-0">
        <button
          type="button"
          onClick={onOpenExport}
          className="px-3.5 py-1.5 rounded-lg text-xs font-semibold text-white bg-[#0071E3] hover:bg-[#0062C4] active:scale-[0.98] transition-all duration-150 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0071E3] focus-visible:ring-offset-2 dark:focus-visible:ring-offset-[#1C1C1E]"
        >
          Export SVG &amp; PNG
        </button>
      </div>
    </header>
  );
}
