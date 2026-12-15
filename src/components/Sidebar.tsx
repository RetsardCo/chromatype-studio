import React, { useState } from 'react';
import {
  BookmarkPlus,
  Contrast,
  Download,
  Layers,
  LayoutGrid,
  LayoutTemplate,
  Moon,
  Palette,
  Sun,
  Trash2,
  Type,
  X,
} from 'lucide-react';
import type { DesignSystem, WorkspaceTab } from '../types/designSystem';

interface SidebarProps {
  activeTab: WorkspaceTab;
  onSelectTab: (tab: WorkspaceTab) => void;
  activeSystem: DesignSystem;
  builtinPresets: DesignSystem[];
  savedSystems: DesignSystem[];
  onSelectPreset: (preset: DesignSystem) => void;
  onSaveCurrentSystem: (name: string) => void;
  onDeleteSavedSystem: (id: string) => void;
  studioDark: boolean;
  onToggleStudioDark: () => void;
  collapsed: boolean;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  failingContrastCount: number;
}

const NAV_ITEMS: Array<{
  id: WorkspaceTab;
  label: string;
  badge?: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: 'palette', label: '1. Color Palette', icon: Palette },
  { id: 'typography', label: '2. Typography Scale', icon: Type },
  { id: 'contrast', label: '3. WCAG Contrast', icon: Contrast },
  { id: 'tokens', label: '4. Tokens & Spacing', icon: Layers },
  { id: 'preview', label: '5. UI Kit Preview', icon: LayoutGrid },
  { id: 'mockup', label: '6. Website Mockup', badge: 'Builder', icon: LayoutTemplate },
  { id: 'export', label: '7. Export SVG & PNG', icon: Download },
];

export function Sidebar({
  activeTab,
  onSelectTab,
  activeSystem,
  builtinPresets,
  savedSystems,
  onSelectPreset,
  onSaveCurrentSystem,
  onDeleteSavedSystem,
  studioDark,
  onToggleStudioDark,
  collapsed,
  mobileOpen,
  onCloseMobile,
  failingContrastCount,
}: SidebarProps) {
  const [isSaving, setIsSaving] = useState(false);
  const [saveName, setSaveName] = useState('');
  const [saveError, setSaveError] = useState('');

  const handleSaveSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = saveName.trim();
    if (!trimmed) {
      setSaveError('Enter a name for this system');
      return;
    }
    onSaveCurrentSystem(trimmed);
    setSaveName('');
    setSaveError('');
    setIsSaving(false);
  };

  const sidebarContent = (
    <aside
      aria-label="Workspace Navigation"
      className="flex h-full w-[256px] shrink-0 flex-col bg-[#ECECEE]/90 dark:bg-[#1E1E21]/95 backdrop-blur-2xl border-r border-black/[0.08] dark:border-white/[0.08] select-none"
    >
      {/* Brand Header */}
      <div className="flex h-14 items-center justify-between px-4 border-b border-black/[0.06] dark:border-white/[0.06]">
        <button
          type="button"
          onClick={() => {
            onSelectTab('preview');
            onCloseMobile();
          }}
          className="flex items-center gap-2.5 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0071E3] rounded-md px-1 py-0.5"
        >
          <span
            aria-hidden="true"
            className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#1D1D1F] dark:bg-[#F5F5F7] text-white dark:text-[#1D1D1F] text-xs font-bold tracking-tight"
          >
            CT
          </span>
          <span className="font-studio-display text-[15px] font-semibold tracking-tight text-[#1D1D1F] dark:text-[#F5F5F7] whitespace-nowrap">
            ChromaType
          </span>
        </button>

        <button
          type="button"
          onClick={onCloseMobile}
          aria-label="Close navigation drawer"
          className="lg:hidden p-1.5 rounded-lg text-[#6E6E73] hover:text-[#1D1D1F] dark:text-[#A1A1A6] dark:hover:text-white hover:bg-black/[0.05] dark:hover:bg-white/[0.08] transition-colors"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Scrollable Navigation Sections */}
      <div className="flex-1 overflow-y-auto px-3 py-4 space-y-6">
        {/* Studio Workspaces */}
        <div>
          <div className="px-2.5 mb-1.5 text-[11px] font-semibold tracking-wide text-[#6E6E73] dark:text-[#8E8E93]">
            HCI Workflow
          </div>
          <nav className="space-y-0.5" aria-label="Primary studio sections">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    onSelectTab(item.id);
                    onCloseMobile();
                  }}
                  aria-current={isActive ? 'page' : undefined}
                  className={`w-full flex items-center justify-between gap-2.5 px-2.5 py-2 rounded-lg text-[13px] font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0071E3] ${
                    isActive
                      ? 'bg-black/[0.08] dark:bg-white/[0.12] text-[#1D1D1F] dark:text-white'
                      : 'text-[#3A3A3C] dark:text-[#C7C7CC] hover:bg-black/[0.04] dark:hover:bg-white/[0.06]'
                  }`}
                >
                  <span className="flex items-center gap-2.5 min-w-0">
                    <Icon
                      className={`w-4 h-4 shrink-0 ${
                        isActive
                          ? 'text-[#0071E3] dark:text-[#0A84FF]'
                          : 'text-[#6E6E73] dark:text-[#8E8E93]'
                      }`}
                    />
                    <span className="truncate whitespace-nowrap">{item.label}</span>
                  </span>
                  {item.id === 'contrast' && failingContrastCount > 0 && (
                    <span className="text-[11px] font-mono tabular-nums font-semibold text-[#B45309] dark:text-[#FF9F0A] shrink-0">
                      {failingContrastCount}
                    </span>
                  )}
                  {item.badge && (
                    <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-[#0071E3]/12 text-[#0071E3] dark:bg-[#0A84FF]/20 dark:text-[#64D2FF] shrink-0">
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Curated Presets */}
        <div>
          <div className="px-2.5 mb-1.5 text-[11px] font-semibold tracking-wide text-[#6E6E73] dark:text-[#8E8E93]">
            Curated Presets
          </div>
          <div className="space-y-0.5">
            {builtinPresets.map((preset) => {
              const isSelected = activeSystem.id === preset.id;
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => {
                    onSelectPreset(preset);
                    onCloseMobile();
                  }}
                  className={`w-full flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg text-[13px] transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0071E3] ${
                    isSelected
                      ? 'bg-black/[0.07] dark:bg-white/[0.1] text-[#1D1D1F] dark:text-white font-medium'
                      : 'text-[#3A3A3C] dark:text-[#C7C7CC] hover:bg-black/[0.04] dark:hover:bg-white/[0.06]'
                  }`}
                >
                  <span className="truncate whitespace-nowrap">{preset.name}</span>
                  <span className="flex items-center gap-1 shrink-0" aria-hidden="true">
                    <span
                      className="w-3 h-3 rounded-[4px] border border-black/15 dark:border-white/20"
                      style={{ backgroundColor: preset.palette.background }}
                    />
                    <span
                      className="w-3 h-3 rounded-[4px] border border-black/15 dark:border-white/20"
                      style={{ backgroundColor: preset.palette.accent }}
                    />
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Saved Custom Systems */}
        <div>
          <div className="flex items-center justify-between px-2.5 mb-1.5">
            <span className="text-[11px] font-semibold tracking-wide text-[#6E6E73] dark:text-[#8E8E93]">
              Saved Library
            </span>
            <button
              type="button"
              onClick={() => {
                setIsSaving((prev) => !prev);
                setSaveError('');
              }}
              aria-label="Save current design system"
              className="flex items-center gap-1 text-[11px] font-medium text-[#0071E3] dark:text-[#0A84FF] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0071E3] rounded px-1"
            >
              <BookmarkPlus className="w-3.5 h-3.5" />
              Save
            </button>
          </div>

          {isSaving && (
            <form onSubmit={handleSaveSubmit} className="px-1.5 mb-2 space-y-1.5">
              <label htmlFor="save-system-name" className="sr-only">
                System name
              </label>
              <input
                id="save-system-name"
                type="text"
                value={saveName}
                onChange={(e) => {
                  setSaveName(e.target.value);
                  if (saveError) setSaveError('');
                }}
                placeholder="e.g. Fintech Dark 2026"
                className="w-full px-2.5 py-1.5 text-xs rounded-lg bg-white dark:bg-[#2C2C2E] border border-black/15 dark:border-white/15 text-[#1D1D1F] dark:text-white placeholder:text-[#8E8E93] focus:outline-none focus:ring-2 focus:ring-[#0071E3]"
                autoFocus
              />
              {saveError && (
                <p className="text-[11px] text-[#DC2626] dark:text-[#FF453A] px-0.5">{saveError}</p>
              )}
              <div className="flex items-center gap-1.5">
                <button
                  type="submit"
                  className="flex-1 py-1 px-2 rounded-md text-xs font-medium bg-[#0071E3] text-white hover:bg-[#0062C4] transition-colors"
                >
                  Save System
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setIsSaving(false);
                    setSaveError('');
                  }}
                  className="py-1 px-2 rounded-md text-xs font-medium text-[#6E6E73] dark:text-[#A1A1A6] hover:bg-black/[0.06] dark:hover:bg-white/[0.08]"
                >
                  Cancel
                </button>
              </div>
            </form>
          )}

          {savedSystems.length === 0 ? (
            <p className="px-2.5 py-1.5 text-xs text-[#6E6E73] dark:text-[#8E8E93] leading-relaxed">
              Save your palette and type scale here to switch projects quickly.
            </p>
          ) : (
            <div className="space-y-0.5">
              {savedSystems.map((item) => {
                const isSelected = activeSystem.id === item.id;
                return (
                  <div
                    key={item.id}
                    className={`group flex items-center justify-between gap-1 rounded-lg px-2.5 py-1.5 text-[13px] transition-colors ${
                      isSelected
                        ? 'bg-black/[0.07] dark:bg-white/[0.1] text-[#1D1D1F] dark:text-white font-medium'
                        : 'text-[#3A3A3C] dark:text-[#C7C7CC] hover:bg-black/[0.04] dark:hover:bg-white/[0.06]'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => {
                        onSelectPreset(item);
                        onCloseMobile();
                      }}
                      className="flex-1 flex items-center gap-2 min-w-0 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0071E3] rounded"
                    >
                      <span
                        aria-hidden="true"
                        className="w-3 h-3 rounded-[4px] shrink-0 border border-black/15 dark:border-white/20"
                        style={{ backgroundColor: item.palette.accent }}
                      />
                      <span className="truncate whitespace-nowrap">{item.name}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteSavedSystem(item.id)}
                      aria-label={`Delete saved system ${item.name}`}
                      className="p-1 rounded text-[#8E8E93] hover:text-[#DC2626] dark:hover:text-[#FF453A] opacity-70 group-hover:opacity-100 focus-visible:opacity-100 transition-opacity"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* macOS Appearance Footer */}
      <div className="p-3 border-t border-black/[0.06] dark:border-white/[0.06]">
        <div
          role="group"
          aria-label="Studio appearance"
          className="grid grid-cols-2 gap-1 p-1 rounded-lg bg-black/[0.06] dark:bg-white/[0.08]"
        >
          <button
            type="button"
            onClick={() => studioDark && onToggleStudioDark()}
            aria-pressed={!studioDark}
            className={`flex items-center justify-center gap-1.5 py-1.5 px-2 rounded-md text-xs font-medium transition-all duration-150 ${
              !studioDark
                ? 'bg-white text-[#1D1D1F] shadow-xs'
                : 'text-[#A1A1A6] hover:text-white'
            }`}
          >
            <Sun className="w-3.5 h-3.5" />
            Light
          </button>
          <button
            type="button"
            onClick={() => !studioDark && onToggleStudioDark()}
            aria-pressed={studioDark}
            className={`flex items-center justify-center gap-1.5 py-1.5 px-2 rounded-md text-xs font-medium transition-all duration-150 ${
              studioDark
                ? 'bg-[#3A3A3C] text-white shadow-xs'
                : 'text-[#6E6E73] hover:text-[#1D1D1F]'
            }`}
          >
            <Moon className="w-3.5 h-3.5" />
            Dark
          </button>
        </div>
      </div>
    </aside>
  );

  return (
    <>
      {/* Desktop collapsible sidebar */}
      <div
        aria-hidden={collapsed}
        className={`hidden lg:block h-full shrink-0 overflow-hidden transition-[width] duration-200 ease-out ${
          collapsed ? 'w-0 pointer-events-none' : 'w-[256px]'
        }`}
      >
        {sidebarContent}
      </div>

      {/* Mobile slide-over drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex animate-backdrop-enter">
          <div
            className="fixed inset-0 bg-black/40 backdrop-blur-xs"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <div className="relative z-10 h-full">{sidebarContent}</div>
        </div>
      )}
    </>
  );
}
