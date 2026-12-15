import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  CopyPlus,
  Download,
  Eye,
  EyeOff,
  FileCode2,
  FileImage,
  GripVertical,
  Layers,
  LayoutTemplate,
  Maximize2,
  Minimize2,
  PanelLeft,
  PanelRight,
  Plus,
  SlidersHorizontal,
  Trash2,
} from 'lucide-react';
import {
  MOCKUP_TEMPLATES,
  SECTION_CATALOG,
  createDefaultSection,
  makeSectionId,
} from '../data/mockupTemplates';
import type { DesignSystem } from '../types/designSystem';
import type {
  MockupSection,
  MockupSectionType,
  WebsiteMockup,
} from '../types/mockup';
import { generateWebsiteMockupSvg } from '../utils/mockupSvgExporter';
import {
  downloadBlob,
  downloadTextFile,
  serializeStudioProject,
  svgToPngBlob,
} from '../utils/pngExporter';
import { MockupInspector } from './MockupInspector';
import { MockupSectionRenderer } from './MockupSectionRenderer';

interface MockupBuilderViewProps {
  system: DesignSystem;
  mockup: WebsiteMockup;
  onChangeMockup: (updater: (prev: WebsiteMockup) => WebsiteMockup) => void;
  onApplyPresetById: (presetId: string) => void;
  onNotify: (message: string) => void;
}

const ARTBOARD_WIDTH = 1280;

export function MockupBuilderView({
  system,
  mockup,
  onChangeMockup,
  onApplyPresetById,
  onNotify,
}: MockupBuilderViewProps) {
  const [leftTab, setLeftTab] = useState<'outline' | 'add'>('outline');
  const [selectedSectionId, setSelectedSectionId] = useState<string | null>(
    mockup.sections[2]?.id ?? mockup.sections[0]?.id ?? null
  );
  const [zoomMode, setZoomMode] = useState<'fit' | '75' | '100'>('fit');
  const [fitScale, setFitScale] = useState(0.56);
  const [artboardHeight, setArtboardHeight] = useState(2200);
  const [exportingPng, setExportingPng] = useState(false);
  const [showOutline, setShowOutline] = useState(true);
  const [showInspector, setShowInspector] = useState(true);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [fullscreenZoom, setFullscreenZoom] = useState<'fit' | '100'>('fit');
  const [fullscreenFitScale, setFullscreenFitScale] = useState(0.85);
  const [recentAddedId, setRecentAddedId] = useState<string | null>(null);

  // Drag & drop state
  const [draggedSectionId, setDraggedSectionId] = useState<string | null>(null);
  const [draggedCatalogType, setDraggedCatalogType] = useState<MockupSectionType | null>(null);
  const [dropTargetIndex, setDropTargetIndex] = useState<number | null>(null);

  const viewportRef = useRef<HTMLDivElement | null>(null);
  const artboardRef = useRef<HTMLDivElement | null>(null);
  const fullscreenViewportRef = useRef<HTMLDivElement | null>(null);

  // Keep selectedSectionId valid when templates switch
  useEffect(() => {
    if (selectedSectionId && !mockup.sections.some((s) => s.id === selectedSectionId)) {
      setSelectedSectionId(mockup.sections[0]?.id ?? null);
    }
  }, [mockup.sections, selectedSectionId]);

  // Clear section pulse highlight after animation completes
  useEffect(() => {
    if (!recentAddedId) return;
    const timer = setTimeout(() => setRecentAddedId(null), 500);
    return () => clearTimeout(timer);
  }, [recentAddedId]);

  // Escape exits fullscreen preview cleanly
  useEffect(() => {
    if (!isFullscreen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsFullscreen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isFullscreen]);

  // Measure canvas container for crisp, jitter-free auto-fit scaling
  useEffect(() => {
    const el = viewportRef.current;
    if (!el) return;
    let rafId = 0;

    const updateScale = () => {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(() => {
        const style = window.getComputedStyle(el);
        const padX =
          (parseFloat(style.paddingLeft) || 0) + (parseFloat(style.paddingRight) || 0);
        const available = Math.max(240, Math.floor(el.clientWidth - padX - 8));
        const rawScale = Math.min(0.95, Math.max(0.2, available / ARTBOARD_WIDTH));
        const quantized = Math.floor(rawScale * 1000) / 1000;
        setFitScale((prev) => (Math.abs(quantized - prev) >= 0.004 ? quantized : prev));
      });
    };

    updateScale();
    const observer = new ResizeObserver(updateScale);
    observer.observe(el);
    return () => {
      cancelAnimationFrame(rafId);
      observer.disconnect();
    };
  }, [showOutline, showInspector]);

  // Measure fullscreen viewport scale cleanly
  useEffect(() => {
    if (!isFullscreen) return;
    const el = fullscreenViewportRef.current;
    if (!el) return;
    let rafId = 0;

    const updateScale = () => {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(() => {
        const available = Math.max(320, Math.floor(el.clientWidth - 64));
        const rawScale = Math.min(1, Math.max(0.25, available / ARTBOARD_WIDTH));
        const quantized = Math.floor(rawScale * 1000) / 1000;
        setFullscreenFitScale((prev) =>
          Math.abs(quantized - prev) >= 0.004 ? quantized : prev
        );
      });
    };

    updateScale();
    const observer = new ResizeObserver(updateScale);
    observer.observe(el);
    return () => {
      cancelAnimationFrame(rafId);
      observer.disconnect();
    };
  }, [isFullscreen]);

  // Measure unscaled artboard height with hysteresis so the scaled container never oscillates
  useEffect(() => {
    const el = artboardRef.current;
    if (!el) return;
    let rafId = 0;

    const updateHeight = () => {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(() => {
        const nextH = el.scrollHeight;
        if (nextH > 0) {
          setArtboardHeight((prev) => (Math.abs(nextH - prev) >= 2 ? nextH : prev));
        }
      });
    };

    updateHeight();
    const observer = new ResizeObserver(updateHeight);
    observer.observe(el);
    return () => {
      cancelAnimationFrame(rafId);
      observer.disconnect();
    };
  }, [mockup.sections, mockup.fidelity, system]);

  const effectiveScale = zoomMode === 'fit' ? fitScale : zoomMode === '75' ? 0.75 : 1;
  const selectedSection = mockup.sections.find((s) => s.id === selectedSectionId) ?? null;

  const slug =
    mockup.title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '') || 'website-mockup';

  const handleLoadTemplate = (templateId: string) => {
    const tpl = MOCKUP_TEMPLATES.find((t) => t.id === templateId);
    if (!tpl) return;
    const next = tpl.createMockup();
    onChangeMockup(() => next);
    setSelectedSectionId(next.sections[2]?.id ?? next.sections[0]?.id ?? null);
    if (tpl.recommendedPresetId && templateId === 'academic-landing') {
      onApplyPresetById(tpl.recommendedPresetId);
    }
    onNotify(`Loaded "${tpl.name}" template`);
  };

  const handleInsertSection = (type: MockupSectionType, targetIndex?: number) => {
    const newSec = createDefaultSection(type);
    onChangeMockup((prev) => {
      const sections = [...prev.sections];
      let insertAt = targetIndex;
      if (insertAt === undefined) {
        const selectedIdx = sections.findIndex((s) => s.id === selectedSectionId);
        if (selectedIdx >= 0) {
          insertAt = selectedIdx + 1;
        } else {
          const footerIdx = sections.findIndex((s) => s.type === 'footer');
          insertAt = footerIdx >= 0 ? footerIdx : sections.length;
        }
      }
      sections.splice(insertAt, 0, newSec);
      return { ...prev, sections };
    });
    setSelectedSectionId(newSec.id);
    setRecentAddedId(newSec.id);
    const label = SECTION_CATALOG.find((c) => c.type === type)?.name ?? type;
    onNotify(`Added ${label}`);
  };

  const handleMoveSection = (sectionId: string, delta: -1 | 1) => {
    onChangeMockup((prev) => {
      const idx = prev.sections.findIndex((s) => s.id === sectionId);
      const nextIdx = idx + delta;
      if (idx < 0 || nextIdx < 0 || nextIdx >= prev.sections.length) return prev;
      const sections = [...prev.sections];
      const [moved] = sections.splice(idx, 1);
      sections.splice(nextIdx, 0, moved);
      return { ...prev, sections };
    });
  };

  const handleReorderDrop = (toIndex: number) => {
    if (draggedCatalogType) {
      handleInsertSection(draggedCatalogType, toIndex);
    } else if (draggedSectionId) {
      onChangeMockup((prev) => {
        const fromIndex = prev.sections.findIndex((s) => s.id === draggedSectionId);
        if (fromIndex < 0) return prev;
        const sections = [...prev.sections];
        const [moved] = sections.splice(fromIndex, 1);
        const adjustedIndex = fromIndex < toIndex ? toIndex - 1 : toIndex;
        sections.splice(Math.max(0, Math.min(sections.length, adjustedIndex)), 0, moved);
        return { ...prev, sections };
      });
    }
    setDraggedSectionId(null);
    setDraggedCatalogType(null);
    setDropTargetIndex(null);
  };

  const handleDuplicateSection = (sectionId: string) => {
    const source = mockup.sections.find((s) => s.id === sectionId);
    if (!source) return;
    const cloned: MockupSection = {
      ...JSON.parse(JSON.stringify(source)),
      id: makeSectionId(source.type),
    };
    onChangeMockup((prev) => {
      const idx = prev.sections.findIndex((s) => s.id === sectionId);
      const sections = [...prev.sections];
      sections.splice(idx + 1, 0, cloned);
      return { ...prev, sections };
    });
    setSelectedSectionId(cloned.id);
    onNotify('Duplicated section');
  };

  const handleDeleteSection = (sectionId: string) => {
    onChangeMockup((prev) => ({
      ...prev,
      sections: prev.sections.filter((s) => s.id !== sectionId),
    }));
    if (selectedSectionId === sectionId) {
      setSelectedSectionId(null);
    }
    onNotify('Removed section');
  };

  const handleExportSvg = () => {
    const svg = generateWebsiteMockupSvg(system, mockup);
    downloadTextFile(svg, `${slug}.svg`, 'image/svg+xml;charset=utf-8');
    onNotify(`Downloaded ${slug}.svg`);
  };

  const handleExportPng = async () => {
    setExportingPng(true);
    try {
      const svg = generateWebsiteMockupSvg(system, mockup);
      const pngBlob = await svgToPngBlob(svg, 2);
      downloadBlob(pngBlob, `${slug}-2x.png`);
      onNotify(`Downloaded ${slug}-2x.png`);
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Failed to export PNG');
    } finally {
      setExportingPng(false);
    }
  };

  const handleExportProjectJson = () => {
    const json = serializeStudioProject(system, mockup);
    downloadTextFile(json, `${slug}-project.json`, 'application/json;charset=utf-8');
    onNotify(`Saved ${slug}-project.json`);
  };

  const gridColsClass =
    showOutline && showInspector
      ? 'grid-cols-1 xl:grid-cols-[232px_minmax(0,1fr)_272px]'
      : showOutline
      ? 'grid-cols-1 xl:grid-cols-[232px_minmax(0,1fr)]'
      : showInspector
      ? 'grid-cols-1 xl:grid-cols-[minmax(0,1fr)_272px]'
      : 'grid-cols-1';

  const activeFullscreenScale = fullscreenZoom === 'fit' ? fullscreenFitScale : 1;

  return (
    <div className="space-y-4">
      {/* Studio Action Toolbar */}
      <div className="p-3 rounded-2xl bg-white dark:bg-[#232326] border border-black/[0.08] dark:border-white/[0.08] flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-[#1D1D1F] dark:text-[#F5F5F7]">
            <LayoutTemplate className="w-4 h-4 text-[#0071E3] dark:text-[#0A84FF]" />
            <span>Template:</span>
          </div>
          <select
            aria-label="Starter mockup template"
            value={mockup.templateId}
            onChange={(e) => handleLoadTemplate(e.target.value)}
            className="px-2.5 py-1.5 rounded-lg text-xs font-medium bg-[#F5F5F7] dark:bg-[#1C1C1E] border border-black/10 dark:border-white/10 text-[#1D1D1F] dark:text-[#F5F5F7]"
          >
            {MOCKUP_TEMPLATES.map((tpl) => (
              <option key={tpl.id} value={tpl.id}>
                {tpl.name}
              </option>
            ))}
          </select>

          <div
            role="group"
            aria-label="Mockup fidelity"
            className="inline-flex p-0.5 rounded-lg bg-black/[0.05] dark:bg-white/[0.07]"
          >
            <button
              type="button"
              onClick={() => onChangeMockup((prev) => ({ ...prev, fidelity: 'high-fi' }))}
              className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors ${
                mockup.fidelity === 'high-fi'
                  ? 'bg-white dark:bg-[#3A3A3C] text-[#1D1D1F] dark:text-white shadow-xs'
                  : 'text-[#6E6E73] dark:text-[#A1A1A6]'
              }`}
            >
              High-Fi
            </button>
            <button
              type="button"
              onClick={() => onChangeMockup((prev) => ({ ...prev, fidelity: 'wireframe' }))}
              className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors ${
                mockup.fidelity === 'wireframe'
                  ? 'bg-white dark:bg-[#3A3A3C] text-[#1D1D1F] dark:text-white shadow-xs'
                  : 'text-[#6E6E73] dark:text-[#A1A1A6]'
              }`}
            >
              Wireframe
            </button>
          </div>

          <div
            role="group"
            aria-label="Canvas zoom"
            className="hidden sm:inline-flex p-0.5 rounded-lg bg-black/[0.05] dark:bg-white/[0.07]"
          >
            {(
              [
                { id: 'fit', label: 'Fit' },
                { id: '75', label: '75%' },
                { id: '100', label: '100%' },
              ] as const
            ).map((z) => (
              <button
                key={z.id}
                type="button"
                onClick={() => setZoomMode(z.id)}
                className={`px-2 py-1 rounded-md text-xs font-medium transition-colors ${
                  zoomMode === z.id
                    ? 'bg-white dark:bg-[#3A3A3C] text-[#1D1D1F] dark:text-white shadow-xs'
                    : 'text-[#6E6E73] dark:text-[#A1A1A6]'
                }`}
              >
                {z.label}
              </button>
            ))}
          </div>

          {/* Panel Visibility & Fullscreen Preview Controls */}
          <div className="inline-flex items-center gap-1 pl-1 border-l border-black/10 dark:border-white/10">
            <button
              type="button"
              aria-pressed={showOutline}
              onClick={() => setShowOutline((prev) => !prev)}
              title={showOutline ? 'Hide Blocks Panel' : 'Show Blocks Panel'}
              className={`flex items-center gap-1 px-2 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                showOutline
                  ? 'bg-black/[0.07] dark:bg-white/[0.12] text-[#1D1D1F] dark:text-white'
                  : 'text-[#6E6E73] dark:text-[#A1A1A6] hover:bg-black/[0.04] dark:hover:bg-white/[0.06]'
              }`}
            >
              <PanelLeft className="w-3.5 h-3.5" />
              <span className="hidden md:inline">Blocks</span>
            </button>
            <button
              type="button"
              aria-pressed={showInspector}
              onClick={() => setShowInspector((prev) => !prev)}
              title={showInspector ? 'Hide Inspector Panel' : 'Show Inspector Panel'}
              className={`flex items-center gap-1 px-2 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                showInspector
                  ? 'bg-black/[0.07] dark:bg-white/[0.12] text-[#1D1D1F] dark:text-white'
                  : 'text-[#6E6E73] dark:text-[#A1A1A6] hover:bg-black/[0.04] dark:hover:bg-white/[0.06]'
              }`}
            >
              <PanelRight className="w-3.5 h-3.5" />
              <span className="hidden md:inline">Inspector</span>
            </button>
            <button
              type="button"
              onClick={() => setIsFullscreen(true)}
              title="Open distraction-free fullscreen preview"
              className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium bg-black/[0.05] dark:bg-white/[0.09] text-[#1D1D1F] dark:text-[#F5F5F7] hover:bg-black/[0.09] dark:hover:bg-white/[0.14] transition-colors"
            >
              <Maximize2 className="w-3.5 h-3.5" />
              <span>Fullscreen</span>
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleExportProjectJson}
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium bg-black/[0.05] dark:bg-white/[0.09] text-[#1D1D1F] dark:text-[#F5F5F7] hover:bg-black/[0.09] dark:hover:bg-white/[0.14] transition-colors"
          >
            <FileCode2 className="w-3.5 h-3.5" />
            Save .JSON
          </button>
          <button
            type="button"
            onClick={handleExportSvg}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-black/[0.05] dark:bg-white/[0.09] text-[#1D1D1F] dark:text-[#F5F5F7] hover:bg-black/[0.09] dark:hover:bg-white/[0.14] transition-colors"
          >
            <FileImage className="w-3.5 h-3.5" />
            Export .SVG
          </button>
          <button
            type="button"
            disabled={exportingPng}
            onClick={handleExportPng}
            className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold bg-[#0071E3] text-white hover:bg-[#0062C4] disabled:opacity-60 transition-colors"
          >
            <Download className="w-3.5 h-3.5" />
            {exportingPng ? 'Rendering PNG…' : 'Export .PNG (2×)'}
          </button>
        </div>
      </div>

      {/* 3-Pane Interactive Mockup Workspace */}
      <div className={`grid ${gridColsClass} gap-3 items-start`}>
        {/* Left Pane: Outline & Drag-to-Add Block Catalog */}
        {showOutline && (
        <section className="rounded-2xl bg-white dark:bg-[#232326] border border-black/[0.08] dark:border-white/[0.08] overflow-hidden xl:sticky xl:top-4 animate-view-enter">
          <div className="p-2 border-b border-black/[0.06] dark:border-white/[0.06] grid grid-cols-2 gap-1 bg-black/[0.02] dark:bg-white/[0.02]">
            <button
              type="button"
              onClick={() => setLeftTab('outline')}
              className={`flex items-center justify-center gap-1.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                leftTab === 'outline'
                  ? 'bg-white dark:bg-[#3A3A3C] text-[#1D1D1F] dark:text-white shadow-xs'
                  : 'text-[#6E6E73] dark:text-[#A1A1A6]'
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
              Outline ({mockup.sections.length})
            </button>
            <button
              type="button"
              onClick={() => setLeftTab('add')}
              className={`flex items-center justify-center gap-1.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                leftTab === 'add'
                  ? 'bg-white dark:bg-[#3A3A3C] text-[#1D1D1F] dark:text-white shadow-xs'
                  : 'text-[#6E6E73] dark:text-[#A1A1A6]'
              }`}
            >
              <Plus className="w-3.5 h-3.5" />
              Add Block
            </button>
          </div>

          <div className="max-h-[620px] overflow-y-auto p-2.5 space-y-1.5">
            {leftTab === 'outline' ? (
              <>
                {mockup.sections.length === 0 ? (
                  <p className="text-xs text-[#6E6E73] dark:text-[#A1A1A6] p-3 text-center">
                    No sections yet. Switch to <strong>Add Block</strong> to start building.
                  </p>
                ) : (
                  mockup.sections.map((section, idx) => {
                    const meta = SECTION_CATALOG.find((c) => c.type === section.type);
                    const isSelected = selectedSectionId === section.id;
                    return (
                      <div key={section.id} className="space-y-1">
                        {dropTargetIndex === idx && (
                          <div className="h-0.5 bg-[#0071E3] rounded-full mx-1" />
                        )}
                        <div
                          draggable
                          onDragStart={() => {
                            setDraggedSectionId(section.id);
                            setDraggedCatalogType(null);
                          }}
                          onDragOver={(e) => {
                            e.preventDefault();
                            setDropTargetIndex(idx);
                          }}
                          onDrop={(e) => {
                            e.preventDefault();
                            handleReorderDrop(idx);
                          }}
                          onDragEnd={() => {
                            setDraggedSectionId(null);
                            setDropTargetIndex(null);
                          }}
                          onClick={() => setSelectedSectionId(section.id)}
                          className={`group flex items-center justify-between gap-1.5 px-2 py-2 rounded-xl border text-xs cursor-pointer transition-colors ${
                            isSelected
                              ? 'bg-[#0071E3]/[0.09] dark:bg-[#0A84FF]/15 border-[#0071E3]/40 text-[#1D1D1F] dark:text-white'
                              : 'bg-[#F5F5F7]/70 dark:bg-[#1C1C1E]/60 border-transparent hover:border-black/10 dark:hover:border-white/10 text-[#3A3A3C] dark:text-[#D1D1D6]'
                          } ${!section.visible ? 'opacity-50' : ''}`}
                        >
                          <div className="flex items-center gap-1.5 min-w-0">
                            <GripVertical className="w-3.5 h-3.5 text-[#8E8E93] shrink-0 cursor-grab" />
                            <span className="text-[10px] font-mono text-[#8E8E93] w-4 shrink-0">
                              {idx + 1}.
                            </span>
                            <span className="font-medium truncate">{meta?.name ?? section.type}</span>
                          </div>
                          <div className="flex items-center gap-0.5 shrink-0">
                            <button
                              type="button"
                              aria-label={`Move ${meta?.name ?? section.type} up`}
                              disabled={idx === 0}
                              onClick={(e) => {
                                e.stopPropagation();
                                handleMoveSection(section.id, -1);
                              }}
                              className="p-1 rounded hover:bg-black/[0.06] dark:hover:bg-white/[0.1] disabled:opacity-25"
                            >
                              <ArrowUp className="w-3 h-3" />
                            </button>
                            <button
                              type="button"
                              aria-label={`Move ${meta?.name ?? section.type} down`}
                              disabled={idx === mockup.sections.length - 1}
                              onClick={(e) => {
                                e.stopPropagation();
                                handleMoveSection(section.id, 1);
                              }}
                              className="p-1 rounded hover:bg-black/[0.06] dark:hover:bg-white/[0.1] disabled:opacity-25"
                            >
                              <ArrowDown className="w-3 h-3" />
                            </button>
                            <button
                              type="button"
                              aria-label={section.visible ? 'Hide section' : 'Show section'}
                              onClick={(e) => {
                                e.stopPropagation();
                                onChangeMockup((prev) => ({
                                  ...prev,
                                  sections: prev.sections.map((s) =>
                                    s.id === section.id ? { ...s, visible: !s.visible } : s
                                  ),
                                }));
                              }}
                              className="p-1 rounded hover:bg-black/[0.06] dark:hover:bg-white/[0.1]"
                            >
                              {section.visible ? (
                                <Eye className="w-3 h-3" />
                              ) : (
                                <EyeOff className="w-3 h-3" />
                              )}
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}
                <button
                  type="button"
                  onClick={() => setLeftTab('add')}
                  className="w-full mt-2 py-2 px-3 rounded-xl border border-dashed border-black/15 dark:border-white/15 text-xs font-semibold text-[#0071E3] dark:text-[#0A84FF] hover:bg-[#0071E3]/[0.05] flex items-center justify-center gap-1.5"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Add New Section
                </button>
              </>
            ) : (
              <div className="space-y-2">
                <p className="text-[11px] text-[#6E6E73] dark:text-[#A1A1A6] px-1">
                  Click any block to insert it, or drag it directly onto the canvas.
                </p>
                {SECTION_CATALOG.map((item) => (
                  <button
                    key={item.type}
                    type="button"
                    draggable
                    onDragStart={() => {
                      setDraggedCatalogType(item.type);
                      setDraggedSectionId(null);
                    }}
                    onDragEnd={() => {
                      setDraggedCatalogType(null);
                      setDropTargetIndex(null);
                    }}
                    onClick={() => handleInsertSection(item.type)}
                    className="w-full text-left p-2.5 rounded-xl bg-[#F5F5F7] dark:bg-[#1C1C1E] hover:bg-[#0071E3]/[0.08] dark:hover:bg-[#0A84FF]/15 border border-black/[0.06] dark:border-white/[0.08] transition-colors space-y-1"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-[#1D1D1F] dark:text-white">
                        {item.name}
                      </span>
                      <span className="text-[10px] font-mono text-[#0071E3] dark:text-[#0A84FF]">
                        + Add
                      </span>
                    </div>
                    <p className="text-[11px] text-[#6E6E73] dark:text-[#A1A1A6] leading-snug">
                      {item.description}
                    </p>
                  </button>
                ))}
              </div>
            )}
          </div>
        </section>
        )}

        {/* Center Pane: Interactive Scaled Desktop Mockup Artboard */}
        <section
          ref={viewportRef}
          className={`rounded-2xl bg-[#E8E8EC] dark:bg-[#111113] border border-black/[0.08] dark:border-white/[0.08] p-3 sm:p-4 ${
            zoomMode === 'fit' ? 'overflow-x-hidden' : 'overflow-x-auto'
          }`}
        >
          <div className="flex items-center justify-between mb-3 px-1">
            <div className="text-xs font-medium text-[#515154] dark:text-[#A1A1A6]">
              <span className="font-semibold text-[#1D1D1F] dark:text-white">{mockup.title}</span>
              {' · '}
              {ARTBOARD_WIDTH}px Desktop Canvas ({Math.round(effectiveScale * 100)}%)
            </div>
            <button
              type="button"
              onClick={() => {
                setSelectedSectionId(null);
                setShowInspector(true);
              }}
              className="text-[11px] font-medium text-[#0071E3] dark:text-[#0A84FF] hover:underline flex items-center gap-1"
            >
              <SlidersHorizontal className="w-3 h-3" />
              Page Settings
            </button>
          </div>

          <div
            className="mx-auto overflow-hidden relative"
            style={{
              width: `${Math.round(ARTBOARD_WIDTH * effectiveScale)}px`,
              height: `${Math.round(artboardHeight * effectiveScale)}px`,
            }}
          >
            <div
              ref={artboardRef}
              style={{
                width: `${ARTBOARD_WIDTH}px`,
                transform: `scale(${effectiveScale})`,
                transformOrigin: 'top left',
              }}
              className="rounded-xl overflow-hidden shadow-2xl ring-1 ring-black/10 dark:ring-white/15 bg-white"
            >
              {mockup.sections.filter((s) => s.visible).length === 0 ? (
                <div className="p-20 text-center bg-[#F6F4F0] text-[#1D1D1F] space-y-3">
                  <div className="text-2xl font-bold">Empty Mockup Canvas</div>
                  <p className="text-sm text-[#515154]">
                    Add blocks from the left panel or choose a starter template above.
                  </p>
                </div>
              ) : (
                mockup.sections.map((section, idx) => {
                  if (!section.visible) return null;
                  const isSelected = selectedSectionId === section.id;
                  const meta = SECTION_CATALOG.find((c) => c.type === section.type);

                  return (
                    <div
                      key={section.id}
                      draggable
                      onDragStart={() => {
                        setDraggedSectionId(section.id);
                        setDraggedCatalogType(null);
                      }}
                      onDragOver={(e) => {
                        e.preventDefault();
                        setDropTargetIndex(idx);
                      }}
                      onDrop={(e) => {
                        e.preventDefault();
                        handleReorderDrop(idx);
                      }}
                      onDragEnd={() => {
                        setDraggedSectionId(null);
                        setDropTargetIndex(null);
                      }}
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedSectionId(section.id);
                      }}
                      className={`relative group cursor-pointer ${
                        recentAddedId === section.id ? 'animate-section-pulse' : ''
                      } ${
                        isSelected
                          ? 'ring-4 ring-[#0071E3] ring-inset z-10'
                          : 'hover:ring-2 hover:ring-[#0071E3]/50 hover:ring-inset'
                      }`}
                    >
                      {dropTargetIndex === idx && (
                        <div className="absolute top-0 left-0 right-0 h-1.5 bg-[#0071E3] z-20" />
                      )}

                      {/* Floating Section Action Bar */}
                      {isSelected && (
                        <div
                          onClick={(e) => e.stopPropagation()}
                          className="absolute top-3 right-3 z-20 flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-[#1D1D1F]/92 text-white shadow-lg backdrop-blur-md text-[13px] font-medium"
                        >
                          <span className="px-1.5 font-semibold text-[#64D2FF]">
                            {meta?.name ?? section.type}
                          </span>
                          <button
                            type="button"
                            disabled={idx === 0}
                            onClick={() => handleMoveSection(section.id, -1)}
                            title="Move Up"
                            className="p-1 rounded hover:bg-white/15 disabled:opacity-30"
                          >
                            <ArrowUp className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            disabled={idx === mockup.sections.length - 1}
                            onClick={() => handleMoveSection(section.id, 1)}
                            title="Move Down"
                            className="p-1 rounded hover:bg-white/15 disabled:opacity-30"
                          >
                            <ArrowDown className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDuplicateSection(section.id)}
                            title="Duplicate Section"
                            className="p-1 rounded hover:bg-white/15"
                          >
                            <CopyPlus className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteSection(section.id)}
                            title="Delete Section"
                            className="p-1 rounded hover:bg-[#FF453A]/30 text-[#FF6961]"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      )}

                      <MockupSectionRenderer
                        section={section}
                        system={system}
                        wireframe={mockup.fidelity === 'wireframe'}
                      />
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </section>

        {/* Right Pane: Live Inspector */}
        {showInspector && (
        <section className="rounded-2xl bg-white dark:bg-[#232326] border border-black/[0.08] dark:border-white/[0.08] max-h-[700px] overflow-y-auto xl:sticky xl:top-4 animate-view-enter">
          <MockupInspector
            mockup={mockup}
            selectedSection={selectedSection}
            onUpdateMockupMeta={(patch) => onChangeMockup((prev) => ({ ...prev, ...patch }))}
            onUpdateSection={(sectionId, updater) =>
              onChangeMockup((prev) => ({
                ...prev,
                sections: prev.sections.map((s) => (s.id === sectionId ? updater(s) : s)),
              }))
            }
            onDeleteSection={handleDeleteSection}
            onApplyAcademicPreset={() => onApplyPresetById('biscast-academic')}
            onNotify={onNotify}
          />
        </section>
        )}
      </div>

      {/* Distraction-Free Fullscreen Preview Overlay */}
      {isFullscreen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Fullscreen website mockup preview"
          className="fixed inset-0 z-50 flex flex-col bg-[#E8E8EC] dark:bg-[#111113] animate-backdrop-enter"
        >
          {/* Floating Liquid-Glass Header Bar */}
          <div className="shrink-0 px-4 sm:px-6 pt-3 pb-2">
            <div className="max-w-[1440px] mx-auto px-4 py-2.5 rounded-2xl bg-white/85 dark:bg-[#1C1C1E]/85 backdrop-blur-xl border border-black/10 dark:border-white/10 shadow-lg flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <span className="font-studio-display text-sm font-semibold text-[#1D1D1F] dark:text-white truncate">
                  {mockup.title}
                </span>
                <span className="hidden sm:inline text-xs font-mono text-[#6E6E73] dark:text-[#A1A1A6]">
                  1280px · {Math.round(activeFullscreenScale * 100)}%
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <div className="inline-flex p-0.5 rounded-lg bg-black/[0.06] dark:bg-white/[0.08]">
                  <button
                    type="button"
                    onClick={() => onChangeMockup((prev) => ({ ...prev, fidelity: 'high-fi' }))}
                    className={`px-2.5 py-1 rounded-md text-xs font-medium ${
                      mockup.fidelity === 'high-fi'
                        ? 'bg-white dark:bg-[#3A3A3C] text-[#1D1D1F] dark:text-white shadow-xs'
                        : 'text-[#6E6E73] dark:text-[#A1A1A6]'
                    }`}
                  >
                    High-Fi
                  </button>
                  <button
                    type="button"
                    onClick={() => onChangeMockup((prev) => ({ ...prev, fidelity: 'wireframe' }))}
                    className={`px-2.5 py-1 rounded-md text-xs font-medium ${
                      mockup.fidelity === 'wireframe'
                        ? 'bg-white dark:bg-[#3A3A3C] text-[#1D1D1F] dark:text-white shadow-xs'
                        : 'text-[#6E6E73] dark:text-[#A1A1A6]'
                    }`}
                  >
                    Wireframe
                  </button>
                </div>

                <div className="inline-flex p-0.5 rounded-lg bg-black/[0.06] dark:bg-white/[0.08]">
                  <button
                    type="button"
                    onClick={() => setFullscreenZoom('fit')}
                    className={`px-2.5 py-1 rounded-md text-xs font-medium ${
                      fullscreenZoom === 'fit'
                        ? 'bg-white dark:bg-[#3A3A3C] text-[#1D1D1F] dark:text-white shadow-xs'
                        : 'text-[#6E6E73] dark:text-[#A1A1A6]'
                    }`}
                  >
                    Fit
                  </button>
                  <button
                    type="button"
                    onClick={() => setFullscreenZoom('100')}
                    className={`px-2.5 py-1 rounded-md text-xs font-medium ${
                      fullscreenZoom === '100'
                        ? 'bg-white dark:bg-[#3A3A3C] text-[#1D1D1F] dark:text-white shadow-xs'
                        : 'text-[#6E6E73] dark:text-[#A1A1A6]'
                    }`}
                  >
                    100%
                  </button>
                </div>

                <button
                  type="button"
                  onClick={handleExportSvg}
                  className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-black/[0.05] dark:bg-white/[0.09] text-[#1D1D1F] dark:text-[#F5F5F7] hover:bg-black/[0.09] dark:hover:bg-white/[0.15]"
                >
                  <FileImage className="w-3.5 h-3.5" />
                  .SVG
                </button>
                <button
                  type="button"
                  disabled={exportingPng}
                  onClick={handleExportPng}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#0071E3] text-white hover:bg-[#0062C4] disabled:opacity-60"
                >
                  <Download className="w-3.5 h-3.5" />
                  {exportingPng ? 'Rendering…' : '2× .PNG'}
                </button>
                <button
                  type="button"
                  onClick={() => setIsFullscreen(false)}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#1D1D1F] dark:bg-[#F5F5F7] text-white dark:text-[#1D1D1F] hover:opacity-90"
                >
                  <Minimize2 className="w-3.5 h-3.5" />
                  Exit Fullscreen
                </button>
              </div>
            </div>
          </div>

          {/* Fullscreen Scrollable Preview */}
          <div
            ref={fullscreenViewportRef}
            className={`flex-1 overflow-y-auto px-6 py-5 ${
              fullscreenZoom === 'fit' ? 'overflow-x-hidden' : 'overflow-x-auto'
            }`}
          >
            <div
              className="mx-auto overflow-hidden relative animate-modal-enter"
              style={{
                width: `${Math.round(ARTBOARD_WIDTH * activeFullscreenScale)}px`,
                height: `${Math.round(artboardHeight * activeFullscreenScale)}px`,
              }}
            >
              <div
                style={{
                  width: `${ARTBOARD_WIDTH}px`,
                  transform: `scale(${activeFullscreenScale})`,
                  transformOrigin: 'top left',
                }}
                className="rounded-2xl overflow-hidden shadow-2xl ring-1 ring-black/15 dark:ring-white/15 bg-white"
              >
                {mockup.sections.map((section) => {
                  if (!section.visible) return null;
                  return (
                    <MockupSectionRenderer
                      key={`fs-${section.id}`}
                      section={section}
                      system={system}
                      wireframe={mockup.fidelity === 'wireframe'}
                    />
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
