import React, { useRef } from 'react';
import { Eye, EyeOff, ImagePlus, Plus, Trash2, Upload, X } from 'lucide-react';
import { SECTION_CATALOG, makeSectionId } from '../data/mockupTemplates';
import type {
  MockupFidelity,
  MockupIllustrationId,
  MockupMedia,
  MockupSection,
  SectionSurfaceTone,
  WebsiteMockup,
} from '../types/mockup';
import { ILLUSTRATION_OPTIONS } from '../utils/mockupIllustrations';
import { compressImageFileToDataUrl } from '../utils/pngExporter';

interface MockupInspectorProps {
  mockup: WebsiteMockup;
  selectedSection: MockupSection | null;
  onUpdateMockupMeta: (patch: Partial<Pick<WebsiteMockup, 'title' | 'fidelity'>>) => void;
  onUpdateSection: (sectionId: string, updater: (prev: MockupSection) => MockupSection) => void;
  onDeleteSection: (sectionId: string) => void;
  onApplyAcademicPreset: () => void;
  onNotify: (message: string) => void;
}

const SURFACE_TONES: Array<{ id: SectionSurfaceTone; label: string }> = [
  { id: 'auto', label: 'Auto' },
  { id: 'canvas', label: 'Canvas' },
  { id: 'surface', label: 'Surface' },
  { id: 'accent', label: 'Accent' },
  { id: 'dark', label: 'Dark' },
];

function FieldLabel({ children }: { children: React.ReactNode }) {
  return (
    <label className="block text-[11px] font-semibold text-[#6E6E73] dark:text-[#8E8E93] mb-1">
      {children}
    </label>
  );
}

function TextInput({
  value,
  onChange,
  placeholder,
}: {
  value: string;
  onChange: (val: string) => void;
  placeholder?: string;
}) {
  return (
    <input
      type="text"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      className="w-full px-2.5 py-1.5 rounded-lg text-xs bg-[#F5F5F7] dark:bg-[#1C1C1E] border border-black/10 dark:border-white/10 text-[#1D1D1F] dark:text-[#F5F5F7] focus:outline-none focus:ring-2 focus:ring-[#0071E3]"
    />
  );
}

function TextAreaInput({
  value,
  onChange,
  rows = 3,
}: {
  value: string;
  onChange: (val: string) => void;
  rows?: number;
}) {
  return (
    <textarea
      value={value}
      rows={rows}
      onChange={(e) => onChange(e.target.value)}
      className="w-full px-2.5 py-1.5 rounded-lg text-xs bg-[#F5F5F7] dark:bg-[#1C1C1E] border border-black/10 dark:border-white/10 text-[#1D1D1F] dark:text-[#F5F5F7] focus:outline-none focus:ring-2 focus:ring-[#0071E3] resize-y"
    />
  );
}

function MediaEditor({
  media,
  onChange,
  onNotify,
}: {
  media: MockupMedia;
  onChange: (next: MockupMedia) => void;
  onNotify: (msg: string) => void;
}) {
  const fileRef = useRef<HTMLInputElement | null>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await compressImageFileToDataUrl(file);
      onChange({ ...media, customDataUrl: dataUrl });
      onNotify(`Embedded "${file.name}" into mockup`);
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Failed to load image');
    } finally {
      e.target.value = '';
    }
  };

  return (
    <div className="p-3 rounded-xl bg-black/[0.03] dark:bg-white/[0.04] border border-black/[0.06] dark:border-white/[0.07] space-y-2.5">
      <div className="flex items-center justify-between">
        <span className="text-[11px] font-semibold text-[#1D1D1F] dark:text-[#F5F5F7] flex items-center gap-1.5">
          <ImagePlus className="w-3.5 h-3.5 text-[#0071E3]" />
          Visual Media
        </span>
        {media.customDataUrl && (
          <button
            type="button"
            onClick={() => onChange({ ...media, customDataUrl: undefined })}
            className="text-[11px] font-medium text-[#DC2626] dark:text-[#FF453A] hover:underline flex items-center gap-1"
          >
            <X className="w-3 h-3" />
            Use Vector
          </button>
        )}
      </div>

      <div>
        <FieldLabel>Built-in Vector Scene</FieldLabel>
        <select
          value={media.illustration}
          onChange={(e) =>
            onChange({
              ...media,
              illustration: e.target.value as MockupIllustrationId,
              customDataUrl: undefined,
            })
          }
          className="w-full px-2.5 py-1.5 rounded-lg text-xs bg-white dark:bg-[#2C2C2E] border border-black/10 dark:border-white/10 text-[#1D1D1F] dark:text-[#F5F5F7]"
        >
          {ILLUSTRATION_OPTIONS.map((opt) => (
            <option key={opt.id} value={opt.id}>
              {opt.label}
            </option>
          ))}
        </select>
      </div>

      <div>
        <input
          ref={fileRef}
          type="file"
          accept="image/png,image/jpeg,image/webp,image/svg+xml"
          onChange={handleFileChange}
          className="hidden"
        />
        <button
          type="button"
          onClick={() => fileRef.current?.click()}
          className="w-full py-1.5 px-2.5 rounded-lg text-xs font-medium bg-white dark:bg-[#2C2C2E] border border-black/10 dark:border-white/10 text-[#1D1D1F] dark:text-[#F5F5F7] hover:bg-black/[0.04] dark:hover:bg-white/[0.08] flex items-center justify-center gap-1.5 transition-colors"
        >
          <Upload className="w-3.5 h-3.5" />
          {media.customDataUrl ? 'Replace Uploaded Image' : 'Upload Custom Photo (PNG/JPG)'}
        </button>
      </div>
    </div>
  );
}

export function MockupInspector({
  mockup,
  selectedSection,
  onUpdateMockupMeta,
  onUpdateSection,
  onDeleteSection,
  onApplyAcademicPreset,
  onNotify,
}: MockupInspectorProps) {
  if (!selectedSection) {
    return (
      <div className="p-4 space-y-5">
        <div>
          <h3 className="font-studio-display text-sm font-semibold text-[#1D1D1F] dark:text-[#F5F5F7]">
            Page Settings
          </h3>
          <p className="text-xs text-[#6E6E73] dark:text-[#A1A1A6] mt-0.5">
            Click any block on the canvas or in the Outline to edit its copy, media, and colors.
          </p>
        </div>

        <div className="space-y-3">
          <div>
            <FieldLabel>Mockup Title</FieldLabel>
            <TextInput
              value={mockup.title}
              onChange={(title) => onUpdateMockupMeta({ title })}
              placeholder="e.g. BISCAST Game Dev Landing"
            />
          </div>

          <div>
            <FieldLabel>Mockup Fidelity</FieldLabel>
            <div className="grid grid-cols-2 gap-1 p-1 rounded-lg bg-black/[0.05] dark:bg-white/[0.07]">
              {(['high-fi', 'wireframe'] as MockupFidelity[]).map((mode) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => onUpdateMockupMeta({ fidelity: mode })}
                  className={`py-1.5 rounded-md text-xs font-medium transition-all ${
                    mockup.fidelity === mode
                      ? 'bg-white dark:bg-[#3A3A3C] text-[#1D1D1F] dark:text-white shadow-xs'
                      : 'text-[#6E6E73] dark:text-[#A1A1A6]'
                  }`}
                >
                  {mode === 'high-fi' ? 'High-Fidelity' : 'Wireframe'}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="p-3.5 rounded-xl bg-[#0071E3]/[0.07] dark:bg-[#0A84FF]/[0.12] border border-[#0071E3]/20 space-y-2">
          <div className="text-xs font-semibold text-[#1D1D1F] dark:text-white">
            HCI Classroom Tip
          </div>
          <p className="text-[11.5px] text-[#3A3A3C] dark:text-[#C7C7CC] leading-relaxed">
            Want the warm maroon &amp; gold palette from the BISCAST campus mockup? Apply it in one click, or keep customizing your own tokens in Steps 1–4.
          </p>
          <button
            type="button"
            onClick={onApplyAcademicPreset}
            className="w-full py-1.5 px-3 rounded-lg text-xs font-semibold bg-[#0071E3] text-white hover:bg-[#0062C4] transition-colors"
          >
            Apply BISCAST Academic Tokens
          </button>
        </div>
      </div>
    );
  }

  const meta = SECTION_CATALOG.find((c) => c.type === selectedSection.type);

  const patchSection = (patch: Partial<MockupSection>) => {
    onUpdateSection(selectedSection.id, (prev) => ({ ...prev, ...patch }) as MockupSection);
  };

  return (
    <div className="p-4 space-y-4">
      {/* Header */}
      <div className="flex items-start justify-between gap-2 pb-3 border-b border-black/[0.06] dark:border-white/[0.06]">
        <div>
          <div className="text-[10px] font-mono uppercase tracking-wider text-[#0071E3] dark:text-[#0A84FF] font-semibold">
            {meta?.category ?? 'Section'}
          </div>
          <h3 className="font-studio-display text-sm font-semibold text-[#1D1D1F] dark:text-[#F5F5F7]">
            {meta?.name ?? selectedSection.type}
          </h3>
        </div>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => patchSection({ visible: !selectedSection.visible })}
            title={selectedSection.visible ? 'Hide section' : 'Show section'}
            className="p-1.5 rounded-lg text-[#6E6E73] hover:text-[#1D1D1F] dark:hover:text-white hover:bg-black/[0.05] dark:hover:bg-white/[0.08]"
          >
            {selectedSection.visible ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
          </button>
          <button
            type="button"
            onClick={() => onDeleteSection(selectedSection.id)}
            title="Delete section"
            className="p-1.5 rounded-lg text-[#6E6E73] hover:text-[#DC2626] dark:hover:text-[#FF453A] hover:bg-black/[0.05] dark:hover:bg-white/[0.08]"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Surface Tone */}
      <div>
        <FieldLabel>Section Background Tone</FieldLabel>
        <div className="grid grid-cols-5 gap-1 p-1 rounded-lg bg-black/[0.05] dark:bg-white/[0.07]">
          {SURFACE_TONES.map((tone) => (
            <button
              key={tone.id}
              type="button"
              onClick={() => patchSection({ surfaceTone: tone.id })}
              className={`py-1 rounded-md text-[11px] font-medium transition-all ${
                selectedSection.surfaceTone === tone.id
                  ? 'bg-white dark:bg-[#3A3A3C] text-[#1D1D1F] dark:text-white shadow-xs'
                  : 'text-[#6E6E73] dark:text-[#A1A1A6]'
              }`}
            >
              {tone.label}
            </button>
          ))}
        </div>
      </div>

      {/* Section-Specific Fields */}
      {selectedSection.type === 'announcement' && (
        <div className="space-y-3">
          <div>
            <FieldLabel>Announcement Message</FieldLabel>
            <TextAreaInput
              rows={2}
              value={selectedSection.leftText}
              onChange={(leftText) => patchSection({ leftText })}
            />
          </div>
          <div>
            <FieldLabel>Right Info / Campus</FieldLabel>
            <TextInput
              value={selectedSection.rightText}
              onChange={(rightText) => patchSection({ rightText })}
            />
          </div>
        </div>
      )}

      {selectedSection.type === 'navbar' && (
        <div className="space-y-3">
          <div className="grid grid-cols-3 gap-2">
            <div>
              <FieldLabel>Mark</FieldLabel>
              <TextInput
                value={selectedSection.brandMark}
                onChange={(brandMark) => patchSection({ brandMark })}
              />
            </div>
            <div className="col-span-2">
              <FieldLabel>Brand Name</FieldLabel>
              <TextInput
                value={selectedSection.brandName}
                onChange={(brandName) => patchSection({ brandName })}
              />
            </div>
          </div>
          <div>
            <FieldLabel>Subtitle</FieldLabel>
            <TextInput
              value={selectedSection.brandSubtitle}
              onChange={(brandSubtitle) => patchSection({ brandSubtitle })}
            />
          </div>
          <div>
            <FieldLabel>Navigation Links (comma separated)</FieldLabel>
            <TextInput
              value={selectedSection.links.join(', ')}
              onChange={(val) =>
                patchSection({
                  links: val
                    .split(',')
                    .map((v) => v.trim())
                    .filter(Boolean),
                })
              }
            />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <FieldLabel>Secondary Button</FieldLabel>
              <TextInput
                value={selectedSection.secondaryCta}
                onChange={(secondaryCta) => patchSection({ secondaryCta })}
              />
            </div>
            <div>
              <FieldLabel>Primary Button</FieldLabel>
              <TextInput
                value={selectedSection.primaryCta}
                onChange={(primaryCta) => patchSection({ primaryCta })}
              />
            </div>
          </div>
        </div>
      )}

      {selectedSection.type === 'hero-split' && (
        <div className="space-y-3">
          <div>
            <FieldLabel>Eyebrow Label</FieldLabel>
            <TextInput
              value={selectedSection.eyebrow}
              onChange={(eyebrow) => patchSection({ eyebrow })}
            />
          </div>
          <div>
            <FieldLabel>Headline</FieldLabel>
            <TextAreaInput
              rows={2}
              value={selectedSection.headline}
              onChange={(headline) => patchSection({ headline })}
            />
          </div>
          <div>
            <FieldLabel>Description</FieldLabel>
            <TextAreaInput
              rows={3}
              value={selectedSection.description}
              onChange={(description) => patchSection({ description })}
            />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <FieldLabel>Primary CTA</FieldLabel>
              <TextInput
                value={selectedSection.primaryCta}
                onChange={(primaryCta) => patchSection({ primaryCta })}
              />
            </div>
            <div>
              <FieldLabel>Secondary CTA</FieldLabel>
              <TextInput
                value={selectedSection.secondaryCta}
                onChange={(secondaryCta) => patchSection({ secondaryCta })}
              />
            </div>
          </div>
          <div>
            <FieldLabel>Highlights (comma separated)</FieldLabel>
            <TextInput
              value={selectedSection.highlights.join(', ')}
              onChange={(val) =>
                patchSection({
                  highlights: val
                    .split(',')
                    .map((v) => v.trim())
                    .filter(Boolean),
                })
              }
            />
          </div>
          <MediaEditor
            media={selectedSection.media}
            onChange={(media) => patchSection({ media })}
            onNotify={onNotify}
          />
          <div>
            <FieldLabel>Media Caption</FieldLabel>
            <TextInput
              value={selectedSection.media.caption ?? ''}
              onChange={(caption) =>
                patchSection({ media: { ...selectedSection.media, caption } })
              }
            />
          </div>
          <div>
            <FieldLabel>Media Action Badge</FieldLabel>
            <TextInput
              value={selectedSection.media.badgeText ?? ''}
              onChange={(badgeText) =>
                patchSection({ media: { ...selectedSection.media, badgeText } })
              }
            />
          </div>
        </div>
      )}

      {selectedSection.type === 'hero-centered' && (
        <div className="space-y-3">
          <div>
            <FieldLabel>Eyebrow Label</FieldLabel>
            <TextInput
              value={selectedSection.eyebrow}
              onChange={(eyebrow) => patchSection({ eyebrow })}
            />
          </div>
          <div>
            <FieldLabel>Headline</FieldLabel>
            <TextAreaInput
              rows={2}
              value={selectedSection.headline}
              onChange={(headline) => patchSection({ headline })}
            />
          </div>
          <div>
            <FieldLabel>Description</FieldLabel>
            <TextAreaInput
              rows={3}
              value={selectedSection.description}
              onChange={(description) => patchSection({ description })}
            />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <FieldLabel>Primary CTA</FieldLabel>
              <TextInput
                value={selectedSection.primaryCta}
                onChange={(primaryCta) => patchSection({ primaryCta })}
              />
            </div>
            <div>
              <FieldLabel>Secondary CTA</FieldLabel>
              <TextInput
                value={selectedSection.secondaryCta}
                onChange={(secondaryCta) => patchSection({ secondaryCta })}
              />
            </div>
          </div>
          <MediaEditor
            media={selectedSection.media}
            onChange={(media) => patchSection({ media })}
            onNotify={onNotify}
          />
        </div>
      )}

      {selectedSection.type === 'feature-cards' && (
        <div className="space-y-3">
          <div>
            <FieldLabel>Eyebrow</FieldLabel>
            <TextInput
              value={selectedSection.eyebrow}
              onChange={(eyebrow) => patchSection({ eyebrow })}
            />
          </div>
          <div>
            <FieldLabel>Section Heading</FieldLabel>
            <TextInput
              value={selectedSection.heading}
              onChange={(heading) => patchSection({ heading })}
            />
          </div>
          <div>
            <FieldLabel>Subheading</FieldLabel>
            <TextAreaInput
              rows={2}
              value={selectedSection.subheading}
              onChange={(subheading) => patchSection({ subheading })}
            />
          </div>
          <div className="space-y-2.5 pt-1">
            <FieldLabel>Cards ({selectedSection.cards.length})</FieldLabel>
            {selectedSection.cards.map((card, idx) => (
              <div
                key={card.id}
                className="p-2.5 rounded-xl bg-black/[0.03] dark:bg-white/[0.04] border border-black/[0.06] dark:border-white/[0.07] space-y-2"
              >
                <div className="text-[10.5px] font-semibold text-[#6E6E73]">Card {idx + 1}</div>
                <TextInput
                  value={card.tag}
                  onChange={(tag) => {
                    const next = selectedSection.cards.map((c) =>
                      c.id === card.id ? { ...c, tag } : c
                    );
                    patchSection({ cards: next });
                  }}
                />
                <TextInput
                  value={card.title}
                  onChange={(title) => {
                    const next = selectedSection.cards.map((c) =>
                      c.id === card.id ? { ...c, title } : c
                    );
                    patchSection({ cards: next });
                  }}
                />
                <TextAreaInput
                  rows={2}
                  value={card.description}
                  onChange={(description) => {
                    const next = selectedSection.cards.map((c) =>
                      c.id === card.id ? { ...c, description } : c
                    );
                    patchSection({ cards: next });
                  }}
                />
                <MediaEditor
                  media={card.media}
                  onChange={(media) => {
                    const next = selectedSection.cards.map((c) =>
                      c.id === card.id ? { ...c, media } : c
                    );
                    patchSection({ cards: next });
                  }}
                  onNotify={onNotify}
                />
              </div>
            ))}
          </div>
        </div>
      )}

      {selectedSection.type === 'benefits-bento' && (
        <div className="space-y-3">
          <div>
            <FieldLabel>Eyebrow</FieldLabel>
            <TextInput
              value={selectedSection.eyebrow}
              onChange={(eyebrow) => patchSection({ eyebrow })}
            />
          </div>
          <div>
            <FieldLabel>Heading</FieldLabel>
            <TextAreaInput
              rows={2}
              value={selectedSection.heading}
              onChange={(heading) => patchSection({ heading })}
            />
          </div>
          <div className="space-y-2">
            <FieldLabel>Bullet Points</FieldLabel>
            {selectedSection.benefits.map((b) => (
              <div key={b.id} className="space-y-1 p-2 rounded-lg bg-black/[0.03] dark:bg-white/[0.04]">
                <TextInput
                  value={b.title}
                  onChange={(title) =>
                    patchSection({
                      benefits: selectedSection.benefits.map((item) =>
                        item.id === b.id ? { ...item, title } : item
                      ),
                    })
                  }
                />
                <TextInput
                  value={b.description}
                  onChange={(description) =>
                    patchSection({
                      benefits: selectedSection.benefits.map((item) =>
                        item.id === b.id ? { ...item, description } : item
                      ),
                    })
                  }
                />
              </div>
            ))}
          </div>
          <div>
            <FieldLabel>Featured Quote</FieldLabel>
            <TextAreaInput
              rows={2}
              value={selectedSection.quoteText}
              onChange={(quoteText) => patchSection({ quoteText })}
            />
          </div>
          <div>
            <FieldLabel>Quote Attribution</FieldLabel>
            <TextInput
              value={selectedSection.quoteAuthor}
              onChange={(quoteAuthor) => patchSection({ quoteAuthor })}
            />
          </div>
          <div className="space-y-2">
            <FieldLabel>2×2 Bento Metrics</FieldLabel>
            {selectedSection.stats.map((st) => (
              <div key={st.id} className="p-2 rounded-lg bg-black/[0.03] dark:bg-white/[0.04] space-y-1.5">
                <div className="grid grid-cols-2 gap-1.5">
                  <TextInput
                    value={st.value}
                    onChange={(value) =>
                      patchSection({
                        stats: selectedSection.stats.map((item) =>
                          item.id === st.id ? { ...item, value } : item
                        ),
                      })
                    }
                  />
                  <TextInput
                    value={st.title}
                    onChange={(title) =>
                      patchSection({
                        stats: selectedSection.stats.map((item) =>
                          item.id === st.id ? { ...item, title } : item
                        ),
                      })
                    }
                  />
                </div>
                <TextInput
                  value={st.description}
                  onChange={(description) =>
                    patchSection({
                      stats: selectedSection.stats.map((item) =>
                        item.id === st.id ? { ...item, description } : item
                      ),
                    })
                  }
                />
              </div>
            ))}
          </div>
        </div>
      )}

      {selectedSection.type === 'events-strip' && (
        <div className="space-y-3">
          <div>
            <FieldLabel>Eyebrow</FieldLabel>
            <TextInput
              value={selectedSection.eyebrow}
              onChange={(eyebrow) => patchSection({ eyebrow })}
            />
          </div>
          <div>
            <FieldLabel>Heading</FieldLabel>
            <TextInput
              value={selectedSection.heading}
              onChange={(heading) => patchSection({ heading })}
            />
          </div>
          <div>
            <FieldLabel>Action Button Label</FieldLabel>
            <TextInput
              value={selectedSection.actionLabel}
              onChange={(actionLabel) => patchSection({ actionLabel })}
            />
          </div>
          <div className="space-y-2">
            <FieldLabel>Events</FieldLabel>
            {selectedSection.events.map((ev) => (
              <div key={ev.id} className="p-2 rounded-lg bg-black/[0.03] dark:bg-white/[0.04] space-y-1.5">
                <div className="grid grid-cols-3 gap-1.5">
                  <TextInput
                    value={ev.month}
                    onChange={(month) =>
                      patchSection({
                        events: selectedSection.events.map((item) =>
                          item.id === ev.id ? { ...item, month } : item
                        ),
                      })
                    }
                  />
                  <TextInput
                    value={ev.day}
                    onChange={(day) =>
                      patchSection({
                        events: selectedSection.events.map((item) =>
                          item.id === ev.id ? { ...item, day } : item
                        ),
                      })
                    }
                  />
                  <TextInput
                    value={ev.tag}
                    onChange={(tag) =>
                      patchSection({
                        events: selectedSection.events.map((item) =>
                          item.id === ev.id ? { ...item, tag } : item
                        ),
                      })
                    }
                  />
                </div>
                <TextInput
                  value={ev.title}
                  onChange={(title) =>
                    patchSection({
                      events: selectedSection.events.map((item) =>
                        item.id === ev.id ? { ...item, title } : item
                      ),
                    })
                  }
                />
                <TextInput
                  value={ev.meta}
                  onChange={(meta) =>
                    patchSection({
                      events: selectedSection.events.map((item) =>
                        item.id === ev.id ? { ...item, meta } : item
                      ),
                    })
                  }
                />
              </div>
            ))}
          </div>
        </div>
      )}

      {selectedSection.type === 'testimonials' && (
        <div className="space-y-3">
          <div>
            <FieldLabel>Eyebrow</FieldLabel>
            <TextInput
              value={selectedSection.eyebrow}
              onChange={(eyebrow) => patchSection({ eyebrow })}
            />
          </div>
          <div>
            <FieldLabel>Heading</FieldLabel>
            <TextInput
              value={selectedSection.heading}
              onChange={(heading) => patchSection({ heading })}
            />
          </div>
          {selectedSection.items.map((item, idx) => (
            <div key={item.id} className="p-2 rounded-lg bg-black/[0.03] dark:bg-white/[0.04] space-y-1.5">
              <div className="text-[10.5px] font-semibold text-[#6E6E73]">Quote {idx + 1}</div>
              <TextAreaInput
                rows={2}
                value={item.quote}
                onChange={(quote) =>
                  patchSection({
                    items: selectedSection.items.map((q) =>
                      q.id === item.id ? { ...q, quote } : q
                    ),
                  })
                }
              />
              <TextInput
                value={item.author}
                onChange={(author) =>
                  patchSection({
                    items: selectedSection.items.map((q) =>
                      q.id === item.id ? { ...q, author } : q
                    ),
                  })
                }
              />
              <TextInput
                value={item.role}
                onChange={(role) =>
                  patchSection({
                    items: selectedSection.items.map((q) =>
                      q.id === item.id ? { ...q, role } : q
                    ),
                  })
                }
              />
            </div>
          ))}
        </div>
      )}

      {selectedSection.type === 'cta-banner' && (
        <div className="space-y-3">
          <div>
            <FieldLabel>Heading</FieldLabel>
            <TextAreaInput
              rows={2}
              value={selectedSection.heading}
              onChange={(heading) => patchSection({ heading })}
            />
          </div>
          <div>
            <FieldLabel>Description</FieldLabel>
            <TextAreaInput
              rows={2}
              value={selectedSection.description}
              onChange={(description) => patchSection({ description })}
            />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <FieldLabel>Primary CTA</FieldLabel>
              <TextInput
                value={selectedSection.primaryCta}
                onChange={(primaryCta) => patchSection({ primaryCta })}
              />
            </div>
            <div>
              <FieldLabel>Secondary CTA</FieldLabel>
              <TextInput
                value={selectedSection.secondaryCta}
                onChange={(secondaryCta) => patchSection({ secondaryCta })}
              />
            </div>
          </div>
        </div>
      )}

      {selectedSection.type === 'footer' && (
        <div className="space-y-3">
          <div className="grid grid-cols-3 gap-2">
            <div>
              <FieldLabel>Mark</FieldLabel>
              <TextInput
                value={selectedSection.brandMark}
                onChange={(brandMark) => patchSection({ brandMark })}
              />
            </div>
            <div className="col-span-2">
              <FieldLabel>Brand Name</FieldLabel>
              <TextInput
                value={selectedSection.brandName}
                onChange={(brandName) => patchSection({ brandName })}
              />
            </div>
          </div>
          <div>
            <FieldLabel>Description</FieldLabel>
            <TextAreaInput
              rows={2}
              value={selectedSection.description}
              onChange={(description) => patchSection({ description })}
            />
          </div>
          <div>
            <FieldLabel>Campus / Address Line</FieldLabel>
            <TextInput
              value={selectedSection.addressLine}
              onChange={(addressLine) => patchSection({ addressLine })}
            />
          </div>
          <div>
            <FieldLabel>Copyright Line</FieldLabel>
            <TextInput
              value={selectedSection.copyright}
              onChange={(copyright) => patchSection({ copyright })}
            />
          </div>
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <FieldLabel>Footer Columns</FieldLabel>
              {selectedSection.columns.length < 3 && (
                <button
                  type="button"
                  onClick={() =>
                    patchSection({
                      columns: [
                        ...selectedSection.columns,
                        { id: makeSectionId('col'), heading: 'Links', links: ['Item 1', 'Item 2'] },
                      ],
                    })
                  }
                  className="text-[11px] font-medium text-[#0071E3] flex items-center gap-0.5"
                >
                  <Plus className="w-3 h-3" /> Add
                </button>
              )}
            </div>
            {selectedSection.columns.map((col) => (
              <div key={col.id} className="p-2 rounded-lg bg-black/[0.03] dark:bg-white/[0.04] space-y-1.5">
                <TextInput
                  value={col.heading}
                  onChange={(heading) =>
                    patchSection({
                      columns: selectedSection.columns.map((c) =>
                        c.id === col.id ? { ...c, heading } : c
                      ),
                    })
                  }
                />
                <TextInput
                  value={col.links.join(', ')}
                  onChange={(val) =>
                    patchSection({
                      columns: selectedSection.columns.map((c) =>
                        c.id === col.id
                          ? {
                              ...c,
                              links: val
                                .split(',')
                                .map((v) => v.trim())
                                .filter(Boolean),
                            }
                          : c
                      ),
                    })
                  }
                />
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
