import React, { useMemo, useRef, useState } from 'react';
import { Check, Code2, Copy, Download, FileImage, FolderInput, Save } from 'lucide-react';
import type {
  CodeExportFormat,
  DesignSystem,
  SvgExportLayout,
} from '../types/designSystem';
import type { StudioProjectFile, WebsiteMockup } from '../types/mockup';
import {
  generateCodeByFormat,
  generateDesignSystemSvg,
} from '../utils/exporters';
import { generateWebsiteMockupSvg } from '../utils/mockupSvgExporter';
import {
  downloadBlob,
  downloadTextFile,
  parseStudioProject,
  serializeStudioProject,
  svgToPngBlob,
} from '../utils/pngExporter';

interface ExportViewProps {
  system: DesignSystem;
  mockup: WebsiteMockup;
  onImportProject: (project: StudioProjectFile) => void;
  onNotify: (message: string) => void;
}

const CODE_FORMATS: Array<{ id: CodeExportFormat; label: string; ext: string }> = [
  { id: 'css', label: 'CSS Variables', ext: 'css' },
  { id: 'tailwind', label: 'Tailwind v4 @theme', ext: 'css' },
  { id: 'scss', label: 'SCSS Variables', ext: 'scss' },
  { id: 'json', label: 'W3C Tokens JSON', ext: 'json' },
];

const SVG_LAYOUTS: Array<{ id: SvgExportLayout; label: string }> = [
  { id: 'website-mockup', label: 'Full Website Mockup' },
  { id: 'spec-sheet', label: 'Full Spec Sheet' },
  { id: 'palette-board', label: 'Palette Swatch Board' },
  { id: 'scale-strip', label: '50–950 Accent Strip' },
  { id: 'type-poster', label: 'Type Scale Poster' },
];

export function ExportView({
  system,
  mockup,
  onImportProject,
  onNotify,
}: ExportViewProps) {
  const [codeFormat, setCodeFormat] = useState<CodeExportFormat>('css');
  const [svgLayout, setSvgLayout] = useState<SvgExportLayout>('website-mockup');
  const [copiedCode, setCopiedCode] = useState(false);
  const [copiedSvg, setCopiedSvg] = useState(false);
  const [exportingPng, setExportingPng] = useState(false);
  const importInputRef = useRef<HTMLInputElement | null>(null);

  const codeOutput = useMemo(
    () => generateCodeByFormat(system, codeFormat),
    [system, codeFormat]
  );

  const svgOutput = useMemo(
    () =>
      svgLayout === 'website-mockup'
        ? generateWebsiteMockupSvg(system, mockup)
        : generateDesignSystemSvg(system, svgLayout),
    [system, mockup, svgLayout]
  );

  const svgDataUri = useMemo(
    () => `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svgOutput)}`,
    [svgOutput]
  );

  const slug =
    (svgLayout === 'website-mockup' ? mockup.title : system.name)
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '') || 'chromatype-studio';

  const handleCopyCode = async () => {
    try {
      await navigator.clipboard.writeText(codeOutput);
      setCopiedCode(true);
      onNotify(`Copied ${CODE_FORMATS.find((f) => f.id === codeFormat)?.label} to clipboard`);
      setTimeout(() => setCopiedCode(false), 1800);
    } catch {
      onNotify('Select code block to copy');
    }
  };

  const handleCopySvg = async () => {
    try {
      await navigator.clipboard.writeText(svgOutput);
      setCopiedSvg(true);
      onNotify('Copied raw SVG vector markup');
      setTimeout(() => setCopiedSvg(false), 1800);
    } catch {
      onNotify('SVG markup ready to download');
    }
  };

  const handleDownloadSvg = () => {
    downloadTextFile(svgOutput, `${slug}-${svgLayout}.svg`, 'image/svg+xml;charset=utf-8');
    onNotify(`Downloaded ${slug}-${svgLayout}.svg`);
  };

  const handleDownloadPng = async () => {
    setExportingPng(true);
    try {
      const pngBlob = await svgToPngBlob(svgOutput, 2);
      downloadBlob(pngBlob, `${slug}-${svgLayout}-2x.png`);
      onNotify(`Downloaded ${slug}-${svgLayout}-2x.png`);
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Failed to render PNG');
    } finally {
      setExportingPng(false);
    }
  };

  const handleExportProject = () => {
    const json = serializeStudioProject(system, mockup);
    downloadTextFile(json, `${slug}-hci-project.json`, 'application/json;charset=utf-8');
    onNotify(`Downloaded ${slug}-hci-project.json`);
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const project = parseStudioProject(text);
      onImportProject(project);
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Invalid project JSON file');
    } finally {
      e.target.value = '';
    }
  };

  const activeFormatMeta = CODE_FORMATS.find((f) => f.id === codeFormat)!;

  return (
    <div className="space-y-8">
      {/* Vector SVG & 2x PNG Export Studio */}
      <section className="p-6 rounded-2xl bg-white dark:bg-[#232326] border border-black/[0.08] dark:border-white/[0.08] space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-start gap-2.5">
            <FileImage className="w-5 h-5 text-[#0071E3] dark:text-[#0A84FF] mt-0.5 shrink-0" />
            <div>
              <h2 className="font-studio-display text-base font-semibold text-[#1D1D1F] dark:text-[#F5F5F7]">
                Vector SVG &amp; High-Res PNG Export Studio
              </h2>
              <p className="text-xs text-[#6E6E73] dark:text-[#A1A1A6] mt-0.5">
                Download your full Website Mockup or Design Sheet as editable SVG or crisp 2× PNG for HCI submissions and slides.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleCopySvg}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-black/[0.05] dark:bg-white/[0.09] text-[#1D1D1F] dark:text-[#F5F5F7] hover:bg-black/[0.09] dark:hover:bg-white/[0.15] transition-colors whitespace-nowrap"
            >
              {copiedSvg ? (
                <>
                  <Check className="w-3.5 h-3.5 text-[#15803D] dark:text-[#30D158]" />
                  Copied SVG
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  Copy SVG Code
                </>
              )}
            </button>
            <button
              type="button"
              onClick={handleDownloadSvg}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-black/[0.05] dark:bg-white/[0.09] text-[#1D1D1F] dark:text-[#F5F5F7] hover:bg-black/[0.09] dark:hover:bg-white/[0.15] transition-colors whitespace-nowrap"
            >
              <Download className="w-3.5 h-3.5" />
              Download .SVG
            </button>
            <button
              type="button"
              disabled={exportingPng}
              onClick={handleDownloadPng}
              className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold bg-[#0071E3] text-white hover:bg-[#0062C4] active:scale-[0.98] disabled:opacity-60 transition-all whitespace-nowrap"
            >
              <Download className="w-3.5 h-3.5" />
              {exportingPng ? 'Rendering PNG…' : 'Download .PNG (2×)'}
            </button>
          </div>
        </div>

        {/* SVG Artboard Layout Selector */}
        <div
          role="group"
          aria-label="SVG export layout"
          className="inline-flex flex-wrap items-center gap-1 p-1 rounded-lg bg-black/[0.05] dark:bg-white/[0.07]"
        >
          {SVG_LAYOUTS.map((layout) => (
            <button
              key={layout.id}
              type="button"
              onClick={() => setSvgLayout(layout.id)}
              className={`px-3 py-1.5 rounded-md text-xs font-medium transition-all whitespace-nowrap ${
                svgLayout === layout.id
                  ? 'bg-white dark:bg-[#3A3A3C] text-[#1D1D1F] dark:text-white shadow-xs'
                  : 'text-[#6E6E73] dark:text-[#A1A1A6] hover:text-[#1D1D1F] dark:hover:text-white'
              }`}
            >
              {layout.label}
            </button>
          ))}
        </div>

        {/* Live Rendered Vector Preview */}
        <div className="p-4 rounded-xl bg-[#F5F5F7] dark:bg-[#161618] border border-black/[0.06] dark:border-white/[0.06] overflow-y-auto max-h-[680px]">
          <img
            data-testid="svg-preview-image"
            src={svgDataUri}
            alt={`${system.name} ${svgLayout} vector preview`}
            className="w-full h-auto mx-auto rounded-lg shadow-xs"
          />
        </div>
      </section>

      {/* Portable HCI Student Project Backup (.json) */}
      <section className="p-6 rounded-2xl bg-white dark:bg-[#232326] border border-black/[0.08] dark:border-white/[0.08] flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1 max-w-[620px]">
          <h2 className="font-studio-display text-base font-semibold text-[#1D1D1F] dark:text-[#F5F5F7]">
            Student Project File (.JSON Backup)
          </h2>
          <p className="text-xs text-[#6E6E73] dark:text-[#A1A1A6]">
            Export your entire Design Sheet and Website Mockup together into a single file to submit on LMS, share with teammates, or resume on another computer.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <input
            ref={importInputRef}
            type="file"
            accept=".json,application/json"
            onChange={handleImportFile}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => importInputRef.current?.click()}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-black/[0.05] dark:bg-white/[0.09] text-[#1D1D1F] dark:text-[#F5F5F7] hover:bg-black/[0.09] dark:hover:bg-white/[0.15] transition-colors"
          >
            <FolderInput className="w-3.5 h-3.5" />
            Import Project (.JSON)
          </button>
          <button
            type="button"
            onClick={handleExportProject}
            className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold bg-[#1D1D1F] dark:bg-[#F5F5F7] text-white dark:text-[#1D1D1F] hover:opacity-90 transition-opacity"
          >
            <Save className="w-3.5 h-3.5" />
            Download Project (.JSON)
          </button>
        </div>
      </section>

      {/* Production Code Export */}
      <section className="p-6 rounded-2xl bg-white dark:bg-[#232326] border border-black/[0.08] dark:border-white/[0.08] space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-start gap-2.5">
            <Code2 className="w-5 h-5 text-[#0071E3] dark:text-[#0A84FF] mt-0.5 shrink-0" />
            <div>
              <h2 className="font-studio-display text-base font-semibold text-[#1D1D1F] dark:text-[#F5F5F7]">
                Ready-to-Use Code Tokens
              </h2>
              <p className="text-xs text-[#6E6E73] dark:text-[#A1A1A6] mt-0.5">
                Copy semantic colors, 50–950 ramps, fluid clamp() typography, radii, and shadows.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                downloadTextFile(
                  codeOutput,
                  `${slug}-tokens.${activeFormatMeta.ext}`,
                  'text/plain;charset=utf-8'
                );
                onNotify(`Downloaded ${slug}-tokens.${activeFormatMeta.ext}`);
              }}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-black/[0.05] dark:bg-white/[0.09] text-[#1D1D1F] dark:text-[#F5F5F7] hover:bg-black/[0.09] dark:hover:bg-white/[0.15] transition-colors whitespace-nowrap"
            >
              <Download className="w-3.5 h-3.5" />
              Download .{activeFormatMeta.ext}
            </button>
            <button
              type="button"
              onClick={handleCopyCode}
              className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold bg-[#0071E3] text-white hover:bg-[#0062C4] active:scale-[0.98] transition-all whitespace-nowrap"
            >
              {copiedCode ? (
                <>
                  <Check className="w-3.5 h-3.5" />
                  Copied Code
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  Copy Code
                </>
              )}
            </button>
          </div>
        </div>

        {/* Format Tabs */}
        <div
          role="tablist"
          aria-label="Code export format"
          className="inline-flex flex-wrap items-center gap-1 p-1 rounded-lg bg-black/[0.05] dark:bg-white/[0.07]"
        >
          {CODE_FORMATS.map((fmt) => (
            <button
              key={fmt.id}
              type="button"
              role="tab"
              aria-selected={codeFormat === fmt.id}
              onClick={() => setCodeFormat(fmt.id)}
              className={`px-3 py-1.5 rounded-md text-xs font-medium transition-all whitespace-nowrap ${
                codeFormat === fmt.id
                  ? 'bg-white dark:bg-[#3A3A3C] text-[#1D1D1F] dark:text-white shadow-xs'
                  : 'text-[#6E6E73] dark:text-[#A1A1A6] hover:text-[#1D1D1F] dark:hover:text-white'
              }`}
            >
              {fmt.label}
            </button>
          ))}
        </div>

        {/* Code Viewer */}
        <div className="rounded-xl bg-[#1C1C1E] text-[#E5E5EA] border border-black/15 dark:border-white/10 overflow-hidden">
          <pre
            data-testid="exported-code-block"
            className="p-5 text-xs font-mono leading-relaxed overflow-x-auto max-h-[420px]"
          >
            <code>{codeOutput}</code>
          </pre>
        </div>
      </section>
    </div>
  );
}
