import type { ColorPalette, DesignSystem } from '../types/designSystem';
import type {
  MockupMedia,
  MockupSection,
  SectionSurfaceTone,
} from '../types/mockup';
import { getOptimalOnColor } from '../utils/colorMath';
import { computeRadiusScale, computeShadowScale } from '../utils/exporters';
import { renderIllustrationInnerSvg } from '../utils/mockupIllustrations';
import { getFontFamilyStack } from '../utils/typeScale';

interface MockupSectionRendererProps {
  section: MockupSection;
  system: DesignSystem;
  wireframe: boolean;
}

function getEffectivePalette(palette: ColorPalette, wireframe: boolean): ColorPalette {
  if (!wireframe) return palette;
  return {
    background: '#F4F4F5',
    surface: '#FFFFFF',
    border: '#D4D4D8',
    textPrimary: '#18181B',
    textSecondary: '#52525B',
    accent: '#27272A',
    accentSecondary: '#71717A',
    success: '#3F3F46',
    warning: '#52525B',
    error: '#27272A',
  };
}

function resolveTone(
  tone: SectionSurfaceTone,
  defaultTone: Exclude<SectionSurfaceTone, 'auto'>,
  palette: ColorPalette,
  wireframe: boolean
) {
  const effective = tone === 'auto' ? defaultTone : tone;
  if (wireframe) {
    if (effective === 'dark') {
      return {
        bg: '#18181B',
        fg: '#F4F4F5',
        muted: '#A1A1AA',
        border: '#3F3F46',
        eyebrow: '#D4D4D8',
      };
    }
    if (effective === 'accent') {
      return {
        bg: '#27272A',
        fg: '#FAFAFA',
        muted: '#D4D4D8',
        border: '#52525B',
        eyebrow: '#E4E4E7',
      };
    }
    return {
      bg: effective === 'surface' ? '#FFFFFF' : '#F4F4F5',
      fg: '#18181B',
      muted: '#52525B',
      border: '#D4D4D8',
      eyebrow: '#52525B',
    };
  }

  switch (effective) {
    case 'dark':
      return {
        bg: '#14090B',
        fg: '#F7F5F2',
        muted: '#C2B7B4',
        border: '#352225',
        eyebrow: palette.accentSecondary,
      };
    case 'accent': {
      const onAccent = getOptimalOnColor(palette.accent);
      const isDarkAccent = onAccent === '#FFFFFF';
      return {
        bg: palette.accent,
        fg: onAccent,
        muted: isDarkAccent ? '#E5DCE0' : '#3A3A3C',
        border: isDarkAccent ? 'rgba(255,255,255,0.22)' : 'rgba(0,0,0,0.16)',
        eyebrow: palette.accentSecondary,
      };
    }
    case 'surface':
      return {
        bg: palette.surface,
        fg: palette.textPrimary,
        muted: palette.textSecondary,
        border: palette.border,
        eyebrow: palette.accent,
      };
    case 'canvas':
    default:
      return {
        bg: palette.background,
        fg: palette.textPrimary,
        muted: palette.textSecondary,
        border: palette.border,
        eyebrow: palette.accent,
      };
  }
}

function MediaFrame({
  media,
  width,
  height,
  palette,
  wireframe,
  uid,
  className = '',
}: {
  media: MockupMedia;
  width: number;
  height: number;
  palette: ColorPalette;
  wireframe: boolean;
  uid: string;
  className?: string;
}) {
  if (media.customDataUrl && !wireframe) {
    return (
      <img
        src={media.customDataUrl}
        alt={media.caption ?? 'Mockup section media'}
        className={`w-full h-full object-cover block ${className}`}
      />
    );
  }
  const inner = renderIllustrationInnerSvg(media.illustration, palette, width, height, wireframe, uid);
  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      className={`w-full h-full block ${className}`}
      aria-hidden="true"
      dangerouslySetInnerHTML={{ __html: inner }}
    />
  );
}

export function MockupSectionRenderer({
  section,
  system,
  wireframe,
}: MockupSectionRendererProps) {
  const palette = getEffectivePalette(system.palette, wireframe);
  const { typography, tokens } = system;
  const headingFont = getFontFamilyStack(typography.headingFont);
  const bodyFont = getFontFamilyStack(typography.bodyFont);
  const monoFont = getFontFamilyStack(typography.monoFont);
  const radii = computeRadiusScale(tokens.baseRadiusPx);
  const shadows = computeShadowScale(wireframe ? 0 : tokens.shadowStrength);
  const onAccent = getOptimalOnColor(palette.accent);
  const btnRadius = Math.min(10, Math.max(4, Math.round(radii.md * 0.75)));
  const cardRadius = Math.min(20, Math.max(6, radii.md));

  switch (section.type) {
    case 'announcement': {
      const s = resolveTone(section.surfaceTone, 'accent', palette, wireframe);
      return (
        <div
          style={{ backgroundColor: s.bg, color: s.fg, fontFamily: bodyFont }}
          className="w-full px-16 py-2.5 flex items-center justify-between text-[12px] leading-tight"
        >
          <span className="font-medium truncate pr-4">{section.leftText}</span>
          <span style={{ color: s.muted }} className="shrink-0">
            {section.rightText}
          </span>
        </div>
      );
    }

    case 'navbar': {
      const s = resolveTone(section.surfaceTone, 'surface', palette, wireframe);
      return (
        <div
          style={{
            backgroundColor: s.bg,
            color: s.fg,
            borderBottom: `1px solid ${s.border}`,
            fontFamily: bodyFont,
          }}
          className="w-full h-[76px] px-16 flex items-center justify-between gap-8"
        >
          <div className="flex items-center gap-3 shrink-0">
            <div
              style={{
                backgroundColor: palette.accent,
                color: onAccent,
                borderRadius: `${btnRadius}px`,
                fontFamily: headingFont,
              }}
              className="w-9 h-9 flex items-center justify-center text-[13px] font-bold"
            >
              {section.brandMark.slice(0, 3)}
            </div>
            <div>
              <div
                style={{ fontFamily: headingFont, color: s.fg }}
                className="text-[15px] font-bold leading-tight"
              >
                {section.brandName}
              </div>
              <div
                style={{ fontFamily: monoFont, color: s.muted }}
                className="text-[9.5px] tracking-wider uppercase"
              >
                {section.brandSubtitle}
              </div>
            </div>
          </div>

          <nav className="flex items-center gap-7 text-[13.5px] font-medium" style={{ color: s.muted }}>
            {section.links.map((link, idx) => (
              <span key={`${link}-${idx}`} className="whitespace-nowrap">
                {link}
              </span>
            ))}
          </nav>

          <div className="flex items-center gap-3 shrink-0">
            <span
              style={{
                backgroundColor: s.bg,
                color: s.fg,
                border: `1px solid ${s.border}`,
                borderRadius: `${btnRadius}px`,
              }}
              className="px-4 py-2 text-[13px] font-semibold"
            >
              {section.secondaryCta}
            </span>
            <span
              style={{
                backgroundColor: palette.accent,
                color: onAccent,
                borderRadius: `${btnRadius}px`,
              }}
              className="px-4 py-2 text-[13px] font-semibold"
            >
              {section.primaryCta}
            </span>
          </div>
        </div>
      );
    }

    case 'hero-split': {
      const s = resolveTone(section.surfaceTone, 'canvas', palette, wireframe);
      return (
        <div
          style={{ backgroundColor: s.bg, color: s.fg, fontFamily: bodyFont }}
          className="w-full px-16 py-14 grid grid-cols-12 gap-12 items-center"
        >
          <div className="col-span-6 space-y-6">
            <div className="flex items-center gap-2.5">
              <span
                style={{ backgroundColor: wireframe ? '#71717A' : palette.accentSecondary }}
                className="w-6 h-[2.5px] inline-block"
              />
              <span
                style={{ color: s.eyebrow, fontFamily: monoFont }}
                className="text-[11px] font-semibold tracking-[0.12em] uppercase"
              >
                {section.eyebrow}
              </span>
            </div>

            <h2
              style={{
                fontFamily: headingFont,
                fontWeight: typography.headingWeight,
                lineHeight: typography.headingLineHeight,
                letterSpacing: `${typography.headingTrackingEm}em`,
                color: s.fg,
              }}
              className="text-[46px]"
            >
              {section.headline}
            </h2>

            <p
              style={{
                color: s.muted,
                lineHeight: typography.bodyLineHeight,
                fontWeight: typography.bodyWeight,
              }}
              className="text-[16px] max-w-[520px]"
            >
              {section.description}
            </p>

            <div className="flex items-center gap-3.5 pt-1">
              <span
                style={{
                  backgroundColor: palette.accent,
                  color: onAccent,
                  borderRadius: `${btnRadius}px`,
                }}
                className="px-5 py-3 text-[14px] font-semibold"
              >
                {section.primaryCta}
              </span>
              <span
                style={{
                  backgroundColor: palette.surface,
                  color: palette.textPrimary,
                  border: `1px solid ${s.border}`,
                  borderRadius: `${btnRadius}px`,
                }}
                className="px-5 py-3 text-[14px] font-semibold"
              >
                {section.secondaryCta}
              </span>
            </div>

            <div
              style={{ color: s.muted }}
              className="pt-2 flex flex-wrap items-center gap-x-5 gap-y-1 text-[12.5px] font-medium"
            >
              {section.highlights.filter(Boolean).map((item, idx) => (
                <span key={`${item}-${idx}`} className="flex items-center gap-2">
                  {idx > 0 && <span aria-hidden="true">•</span>}
                  {item}
                </span>
              ))}
            </div>
          </div>

          <div className="col-span-6">
            <div
              style={{
                backgroundColor: palette.surface,
                border: `1px solid ${s.border}`,
                borderRadius: `${radii.lg}px`,
                boxShadow: shadows.md,
              }}
              className="overflow-hidden p-2"
            >
              <div
                style={{ borderRadius: `${Math.max(4, radii.md)}px` }}
                className="overflow-hidden"
              >
                <div className="h-[296px] w-full overflow-hidden">
                  <MediaFrame
                    media={section.media}
                    width={552}
                    height={296}
                    palette={palette}
                    wireframe={wireframe}
                    uid={`live-${section.id}`}
                  />
                </div>
                <div
                  style={{ backgroundColor: wireframe ? '#27272A' : '#1D0F12' }}
                  className="px-5 py-3.5 flex items-center justify-between text-[12.5px]"
                >
                  <span className="text-[#F8FAFC] font-medium truncate pr-4">
                    {section.media.caption}
                  </span>
                  <span
                    style={{ color: wireframe ? '#E4E4E7' : palette.accentSecondary }}
                    className="font-semibold shrink-0"
                  >
                    {section.media.badgeText}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      );
    }

    case 'hero-centered': {
      const s = resolveTone(section.surfaceTone, 'canvas', palette, wireframe);
      return (
        <div
          style={{ backgroundColor: s.bg, color: s.fg, fontFamily: bodyFont }}
          className="w-full px-16 py-14 text-center space-y-6"
        >
          <div
            style={{ color: s.eyebrow, fontFamily: monoFont }}
            className="text-[11px] font-semibold tracking-[0.14em] uppercase"
          >
            {section.eyebrow}
          </div>
          <h2
            style={{
              fontFamily: headingFont,
              fontWeight: typography.headingWeight,
              lineHeight: typography.headingLineHeight,
              letterSpacing: `${typography.headingTrackingEm}em`,
            }}
            className="text-[44px] max-w-[760px] mx-auto"
          >
            {section.headline}
          </h2>
          <p
            style={{ color: s.muted, lineHeight: typography.bodyLineHeight }}
            className="text-[16px] max-w-[620px] mx-auto"
          >
            {section.description}
          </p>
          <div className="flex items-center justify-center gap-3.5 pt-1">
            <span
              style={{
                backgroundColor: palette.accent,
                color: onAccent,
                borderRadius: `${btnRadius}px`,
              }}
              className="px-6 py-3 text-[14px] font-semibold"
            >
              {section.primaryCta}
            </span>
            <span
              style={{
                backgroundColor: palette.surface,
                color: palette.textPrimary,
                border: `1px solid ${s.border}`,
                borderRadius: `${btnRadius}px`,
              }}
              className="px-6 py-3 text-[14px] font-semibold"
            >
              {section.secondaryCta}
            </span>
          </div>
          <div
            style={{
              backgroundColor: palette.surface,
              border: `1px solid ${s.border}`,
              borderRadius: `${radii.lg}px`,
              boxShadow: shadows.md,
            }}
            className="max-w-[840px] mx-auto p-2 overflow-hidden"
          >
            <div
              style={{ borderRadius: `${Math.max(4, radii.md)}px` }}
              className="h-[230px] overflow-hidden"
            >
              <MediaFrame
                media={section.media}
                width={824}
                height={230}
                palette={palette}
                wireframe={wireframe}
                uid={`live-${section.id}`}
              />
            </div>
          </div>
        </div>
      );
    }

    case 'feature-cards': {
      const s = resolveTone(section.surfaceTone, 'surface', palette, wireframe);
      return (
        <div
          style={{ backgroundColor: s.bg, color: s.fg, fontFamily: bodyFont }}
          className="w-full px-16 py-14 space-y-8"
        >
          <div className="grid grid-cols-12 gap-8 items-end">
            <div className="col-span-7 space-y-2">
              <div
                style={{ color: s.eyebrow, fontFamily: monoFont }}
                className="text-[11px] font-semibold tracking-[0.12em] uppercase"
              >
                {section.eyebrow}
              </div>
              <h2
                style={{
                  fontFamily: headingFont,
                  fontWeight: typography.headingWeight,
                  lineHeight: typography.headingLineHeight,
                }}
                className="text-[32px]"
              >
                {section.heading}
              </h2>
            </div>
            <p
              style={{ color: s.muted, lineHeight: typography.bodyLineHeight }}
              className="col-span-5 text-[13.5px]"
            >
              {section.subheading}
            </p>
          </div>

          <div className="grid grid-cols-3 gap-6">
            {section.cards.map((card, idx) => (
              <div
                key={card.id}
                style={{
                  backgroundColor: palette.surface,
                  border: `1px solid ${s.border}`,
                  borderRadius: `${cardRadius}px`,
                  boxShadow: shadows.sm,
                }}
                className="overflow-hidden flex flex-col"
              >
                <div className="h-[152px] w-full overflow-hidden">
                  <MediaFrame
                    media={card.media}
                    width={368}
                    height={152}
                    palette={palette}
                    wireframe={wireframe}
                    uid={`live-${section.id}-${idx}`}
                  />
                </div>
                <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                  <div className="space-y-2">
                    <div
                      style={{ color: s.eyebrow, fontFamily: monoFont }}
                      className="text-[10.5px] font-bold tracking-wider uppercase"
                    >
                      {card.tag}
                    </div>
                    <h3
                      style={{ fontFamily: headingFont, color: palette.textPrimary }}
                      className="text-[18px] font-bold leading-snug"
                    >
                      {card.title}
                    </h3>
                    <p
                      style={{ color: palette.textSecondary, lineHeight: 1.5 }}
                      className="text-[13px]"
                    >
                      {card.description}
                    </p>
                  </div>
                  <div
                    style={{ color: palette.accent }}
                    className="text-[12.5px] font-bold pt-1"
                  >
                    {card.linkText}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      );
    }

    case 'benefits-bento': {
      const s = resolveTone(section.surfaceTone, 'canvas', palette, wireframe);
      return (
        <div
          style={{ backgroundColor: s.bg, color: s.fg, fontFamily: bodyFont }}
          className="w-full px-16 py-14 grid grid-cols-12 gap-12 items-start"
        >
          <div className="col-span-6 space-y-6">
            <div className="space-y-2">
              <div
                style={{ color: s.eyebrow, fontFamily: monoFont }}
                className="text-[11px] font-semibold tracking-[0.12em] uppercase"
              >
                {section.eyebrow}
              </div>
              <h2
                style={{
                  fontFamily: headingFont,
                  fontWeight: typography.headingWeight,
                  lineHeight: typography.headingLineHeight,
                }}
                className="text-[30px]"
              >
                {section.heading}
              </h2>
            </div>

            <div className="space-y-4">
              {section.benefits.map((benefit) => (
                <div key={benefit.id} className="flex items-start gap-3">
                  <span
                    style={{
                      borderColor: palette.accent,
                      color: palette.accent,
                    }}
                    className="mt-0.5 w-5 h-5 rounded-full border-[1.5px] flex items-center justify-center text-[11px] font-bold shrink-0"
                  >
                    ✓
                  </span>
                  <div>
                    <div
                      style={{ fontFamily: headingFont, color: s.fg }}
                      className="text-[14.5px] font-bold"
                    >
                      {benefit.title}
                    </div>
                    <p style={{ color: s.muted }} className="text-[12.5px] mt-0.5 leading-relaxed">
                      {benefit.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            <div
              style={{
                backgroundColor: palette.surface,
                border: `1px solid ${s.border}`,
                borderRadius: `${cardRadius}px`,
                boxShadow: shadows.xs,
              }}
              className="p-5 space-y-2"
            >
              <p style={{ color: palette.textPrimary }} className="text-[13px] leading-relaxed">
                {section.quoteText}
              </p>
              <div style={{ color: s.eyebrow }} className="text-[11.5px] font-semibold">
                {section.quoteAuthor}
              </div>
            </div>
          </div>

          <div className="col-span-6 grid grid-cols-2 gap-4 pt-4">
            {section.stats.map((stat) => {
              let bg = palette.surface;
              let fg = palette.textPrimary;
              let muted = palette.textSecondary;
              let border = s.border;

              if (!wireframe && stat.tone === 'accent') {
                bg = palette.accent;
                fg = onAccent;
                muted = fg === '#FFFFFF' ? '#E5DCE0' : '#3A3A3C';
                border = palette.accent;
              } else if (!wireframe && stat.tone === 'secondary') {
                bg = palette.accentSecondary;
                fg = getOptimalOnColor(palette.accentSecondary);
                muted = fg === '#FFFFFF' ? '#F3F4F6' : '#3D2E10';
                border = palette.accentSecondary;
              } else if (wireframe && stat.tone === 'accent') {
                bg = '#27272A';
                fg = '#FAFAFA';
                muted = '#D4D4D8';
                border = '#27272A';
              } else if (wireframe && stat.tone === 'secondary') {
                bg = '#E4E4E7';
                fg = '#18181B';
                muted = '#52525B';
                border = '#D4D4D8';
              }

              return (
                <div
                  key={stat.id}
                  style={{
                    backgroundColor: bg,
                    color: fg,
                    border: `1px solid ${border}`,
                    borderRadius: `${cardRadius}px`,
                    boxShadow: shadows.sm,
                  }}
                  className="p-6 min-h-[152px] flex flex-col justify-between"
                >
                  <div style={{ fontFamily: headingFont }} className="text-[30px] font-bold leading-none">
                    {stat.value}
                  </div>
                  <div className="space-y-1 pt-3">
                    <div style={{ fontFamily: headingFont }} className="text-[13.5px] font-bold">
                      {stat.title}
                    </div>
                    <p style={{ color: muted }} className="text-[12px] leading-snug">
                      {stat.description}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      );
    }

    case 'events-strip': {
      const s = resolveTone(section.surfaceTone, 'surface', palette, wireframe);
      return (
        <div
          style={{ backgroundColor: s.bg, color: s.fg, fontFamily: bodyFont }}
          className="w-full px-16 py-12 space-y-6"
        >
          <div className="flex items-end justify-between gap-6">
            <div className="space-y-1.5">
              <div
                style={{ color: s.eyebrow, fontFamily: monoFont }}
                className="text-[11px] font-semibold tracking-[0.12em] uppercase"
              >
                {section.eyebrow}
              </div>
              <h2
                style={{
                  fontFamily: headingFont,
                  fontWeight: typography.headingWeight,
                }}
                className="text-[28px] leading-tight"
              >
                {section.heading}
              </h2>
            </div>
            <span
              style={{
                backgroundColor: palette.surface,
                color: palette.textPrimary,
                border: `1px solid ${s.border}`,
                borderRadius: `${btnRadius}px`,
              }}
              className="px-4 py-2 text-[12.5px] font-semibold shrink-0"
            >
              {section.actionLabel}
            </span>
          </div>

          <div className="grid grid-cols-3 gap-6">
            {section.events.map((ev) => (
              <div
                key={ev.id}
                style={{
                  backgroundColor: palette.surface,
                  border: `1px solid ${s.border}`,
                  borderRadius: `${cardRadius}px`,
                  boxShadow: shadows.xs,
                }}
                className="p-4 flex items-center gap-4"
              >
                <div
                  style={{
                    backgroundColor: palette.accent,
                    color: onAccent,
                    borderRadius: `${btnRadius}px`,
                  }}
                  className="w-[52px] h-[52px] shrink-0 flex flex-col items-center justify-center leading-none"
                >
                  <span style={{ fontFamily: monoFont }} className="text-[10px] font-semibold uppercase">
                    {ev.month}
                  </span>
                  <span style={{ fontFamily: headingFont }} className="text-[18px] font-bold mt-0.5">
                    {ev.day}
                  </span>
                </div>
                <div className="min-w-0 space-y-0.5">
                  <div
                    style={{ color: s.eyebrow, fontFamily: monoFont }}
                    className="text-[10px] font-bold uppercase tracking-wider"
                  >
                    {ev.tag}
                  </div>
                  <div
                    style={{ fontFamily: headingFont, color: palette.textPrimary }}
                    className="text-[14.5px] font-bold truncate"
                  >
                    {ev.title}
                  </div>
                  <div style={{ color: palette.textSecondary }} className="text-[12px] truncate">
                    {ev.meta}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      );
    }

    case 'testimonials': {
      const s = resolveTone(section.surfaceTone, 'canvas', palette, wireframe);
      return (
        <div
          style={{ backgroundColor: s.bg, color: s.fg, fontFamily: bodyFont }}
          className="w-full px-16 py-12 space-y-6"
        >
          <div className="space-y-1.5">
            <div
              style={{ color: s.eyebrow, fontFamily: monoFont }}
              className="text-[11px] font-semibold tracking-[0.12em] uppercase"
            >
              {section.eyebrow}
            </div>
            <h2
              style={{ fontFamily: headingFont, fontWeight: typography.headingWeight }}
              className="text-[28px] leading-tight"
            >
              {section.heading}
            </h2>
          </div>

          <div className="grid grid-cols-3 gap-6">
            {section.items.map((item) => (
              <div
                key={item.id}
                style={{
                  backgroundColor: palette.surface,
                  border: `1px solid ${s.border}`,
                  borderRadius: `${cardRadius}px`,
                  boxShadow: shadows.sm,
                }}
                className="p-6 flex flex-col justify-between space-y-4"
              >
                <p style={{ color: palette.textPrimary }} className="text-[13.5px] leading-relaxed">
                  &ldquo;{item.quote}&rdquo;
                </p>
                <div>
                  <div
                    style={{ fontFamily: headingFont, color: palette.textPrimary }}
                    className="text-[13.5px] font-bold"
                  >
                    {item.author}
                  </div>
                  <div style={{ color: palette.textSecondary }} className="text-[11.5px]">
                    {item.role}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      );
    }

    case 'cta-banner': {
      const outerBg = wireframe ? '#F4F4F5' : palette.background;
      const card = resolveTone(section.surfaceTone, 'accent', palette, wireframe);
      const primaryBg = wireframe ? '#F4F4F5' : palette.accentSecondary;
      const primaryFg = wireframe ? '#18181B' : getOptimalOnColor(palette.accentSecondary);

      return (
        <div style={{ backgroundColor: outerBg, fontFamily: bodyFont }} className="w-full px-16 py-10">
          <div
            style={{
              backgroundColor: card.bg,
              color: card.fg,
              borderRadius: `${Math.min(24, Math.max(8, radii.lg))}px`,
              boxShadow: shadows.md,
            }}
            className="px-12 py-12 text-center space-y-5"
          >
            <div className="flex justify-center">
              <span
                style={{ backgroundColor: card.eyebrow }}
                className="w-9 h-[2.5px] inline-block rounded-full"
              />
            </div>
            <h2
              style={{ fontFamily: headingFont, fontWeight: typography.headingWeight }}
              className="text-[30px] leading-tight"
            >
              {section.heading}
            </h2>
            <p
              style={{ color: card.muted }}
              className="text-[14.5px] max-w-[620px] mx-auto leading-relaxed"
            >
              {section.description}
            </p>
            <div className="flex items-center justify-center gap-3.5 pt-1">
              <span
                style={{
                  backgroundColor: primaryBg,
                  color: primaryFg,
                  borderRadius: `${btnRadius}px`,
                }}
                className="px-6 py-2.5 text-[13.5px] font-bold"
              >
                {section.primaryCta}
              </span>
              <span
                style={{
                  border: `1px solid ${card.border}`,
                  color: card.fg,
                  borderRadius: `${btnRadius}px`,
                }}
                className="px-6 py-2.5 text-[13.5px] font-semibold"
              >
                {section.secondaryCta}
              </span>
            </div>
          </div>
        </div>
      );
    }

    case 'footer': {
      const s = resolveTone(section.surfaceTone, 'dark', palette, wireframe);
      return (
        <div
          style={{ backgroundColor: s.bg, color: s.fg, fontFamily: bodyFont }}
          className="w-full px-16 py-11 space-y-8"
        >
          <div className="grid grid-cols-12 gap-8">
            <div className="col-span-5 space-y-3">
              <div className="flex items-center gap-2.5">
                <div
                  style={{
                    backgroundColor: palette.accent,
                    color: onAccent,
                    borderRadius: `${btnRadius}px`,
                    fontFamily: headingFont,
                  }}
                  className="w-8 h-8 flex items-center justify-center text-[12px] font-bold"
                >
                  {section.brandMark.slice(0, 3)}
                </div>
                <span style={{ fontFamily: headingFont }} className="text-[16px] font-bold">
                  {section.brandName}
                </span>
              </div>
              <p style={{ color: s.muted }} className="text-[12px] leading-relaxed max-w-[360px]">
                {section.description}
              </p>
              <div style={{ color: s.eyebrow }} className="text-[11.5px] font-medium">
                {section.addressLine}
              </div>
            </div>

            <div className="col-span-7 grid grid-cols-3 gap-6">
              {section.columns.map((col) => (
                <div key={col.id} className="space-y-2.5">
                  <div style={{ fontFamily: headingFont }} className="text-[13px] font-bold">
                    {col.heading}
                  </div>
                  <ul className="space-y-1.5 text-[12px]" style={{ color: s.muted }}>
                    {col.links.map((link, idx) => (
                      <li key={`${link}-${idx}`}>{link}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>

          <div
            style={{ borderTop: `1px solid ${s.border}`, color: s.muted }}
            className="pt-5 flex items-center justify-between text-[11px]"
          >
            <span>{section.copyright}</span>
            <div className="flex items-center gap-4">
              {section.legalLinks.map((link, idx) => (
                <span key={`${link}-${idx}`}>{link}</span>
              ))}
            </div>
          </div>
        </div>
      );
    }
  }
}
