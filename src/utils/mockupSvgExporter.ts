import type { ColorPalette, DesignSystem } from '../types/designSystem';
import type {
  AnnouncementSection,
  BenefitsBentoSection,
  CtaBannerSection,
  EventsStripSection,
  FeatureCardsSection,
  FooterSection,
  HeroCenteredSection,
  HeroSplitSection,
  MockupMedia,
  MockupSection,
  NavbarSection,
  SectionSurfaceTone,
  TestimonialsSection,
  WebsiteMockup,
} from '../types/mockup';
import { getOptimalOnColor } from './colorMath';
import { renderIllustrationInnerSvg } from './mockupIllustrations';
import { getFontFamilyStack } from './typeScale';

function escapeXml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

export function wrapTextLines(text: string, maxCharsPerLine: number, maxLines = 4): string[] {
  const clean = text.trim().replace(/\s+/g, ' ');
  if (!clean) return [];
  const words = clean.split(' ');
  const lines: string[] = [];
  let current = '';

  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (candidate.length <= maxCharsPerLine) {
      current = candidate;
    } else {
      if (current) {
        lines.push(current);
        current = word;
      } else {
        lines.push(word.slice(0, maxCharsPerLine));
        current = word.slice(maxCharsPerLine);
      }
      if (lines.length >= maxLines) break;
    }
  }

  if (lines.length < maxLines && current) {
    lines.push(current);
  } else if (lines.length === maxLines && current && lines[maxLines - 1] !== current) {
    const last = lines[maxLines - 1];
    lines[maxLines - 1] =
      last.length > maxCharsPerLine - 1 ? `${last.slice(0, maxCharsPerLine - 1)}…` : `${last}…`;
  }

  return lines.slice(0, maxLines);
}

function renderTextLines(
  lines: string[],
  x: number,
  startY: number,
  lineHeightPx: number,
  attrs: string
): string {
  return lines
    .map((line, i) => `<text x="${x}" y="${startY + i * lineHeightPx}" ${attrs}>${escapeXml(line)}</text>`)
    .join('\n  ');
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

interface ResolvedSurface {
  bg: string;
  cardBg: string;
  fg: string;
  muted: string;
  border: string;
  eyebrow: string;
}

function resolveSurfaceColors(
  tone: SectionSurfaceTone,
  defaultTone: Exclude<SectionSurfaceTone, 'auto'>,
  palette: ColorPalette,
  wireframe: boolean
): ResolvedSurface {
  const effective = tone === 'auto' ? defaultTone : tone;
  if (wireframe) {
    if (effective === 'dark') {
      return {
        bg: '#18181B',
        cardBg: '#27272A',
        fg: '#F4F4F5',
        muted: '#A1A1AA',
        border: '#3F3F46',
        eyebrow: '#D4D4D8',
      };
    }
    if (effective === 'accent') {
      return {
        bg: '#27272A',
        cardBg: '#3F3F46',
        fg: '#FAFAFA',
        muted: '#D4D4D8',
        border: '#52525B',
        eyebrow: '#E4E4E7',
      };
    }
    return {
      bg: effective === 'surface' ? '#FFFFFF' : '#F4F4F5',
      cardBg: effective === 'surface' ? '#F4F4F5' : '#FFFFFF',
      fg: '#18181B',
      muted: '#52525B',
      border: '#D4D4D8',
      eyebrow: '#52525B',
    };
  }

  switch (effective) {
    case 'dark': {
      const darkBg = '#14090B';
      return {
        bg: darkBg,
        cardBg: '#201013',
        fg: '#F7F5F2',
        muted: '#C2B7B4',
        border: '#352225',
        eyebrow: palette.accentSecondary,
      };
    }
    case 'accent': {
      const onAccent = getOptimalOnColor(palette.accent);
      const isDarkAccent = onAccent === '#FFFFFF';
      return {
        bg: palette.accent,
        cardBg: isDarkAccent ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.06)',
        fg: onAccent,
        muted: isDarkAccent ? '#E5DCE0' : '#3A3A3C',
        border: isDarkAccent ? 'rgba(255,255,255,0.22)' : 'rgba(0,0,0,0.16)',
        eyebrow: palette.accentSecondary,
      };
    }
    case 'surface':
      return {
        bg: palette.surface,
        cardBg: palette.background,
        fg: palette.textPrimary,
        muted: palette.textSecondary,
        border: palette.border,
        eyebrow: palette.accent,
      };
    case 'canvas':
    default:
      return {
        bg: palette.background,
        cardBg: palette.surface,
        fg: palette.textPrimary,
        muted: palette.textSecondary,
        border: palette.border,
        eyebrow: palette.accent,
      };
  }
}

interface FontContext {
  heading: string;
  body: string;
  mono: string;
  headingWeight: number;
  bodyWeight: number;
  radius: number;
  shadowAttr: string;
}

function renderMediaBlock(
  media: MockupMedia,
  x: number,
  y: number,
  w: number,
  h: number,
  radius: number,
  palette: ColorPalette,
  wireframe: boolean,
  clipId: string
): string {
  const inner = media.customDataUrl && !wireframe
    ? `<image href="${escapeXml(media.customDataUrl)}" x="0" y="0" width="${w}" height="${h}" preserveAspectRatio="xMidYMid slice" />`
    : renderIllustrationInnerSvg(media.illustration, palette, w, h, wireframe, clipId);

  return `
  <defs>
    <clipPath id="${clipId}">
      <rect x="0" y="0" width="${w}" height="${h}" rx="${radius}" />
    </clipPath>
  </defs>
  <g transform="translate(${x}, ${y})" clip-path="url(#${clipId})">
    ${inner}
  </g>
  <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${radius}" fill="none" stroke="${palette.border}" stroke-width="1" />`;
}

function renderAnnouncementSvg(
  section: AnnouncementSection,
  y: number,
  width: number,
  palette: ColorPalette,
  fonts: FontContext,
  wireframe: boolean
): { svg: string; height: number } {
  const h = 38;
  const s = resolveSurfaceColors(section.surfaceTone, 'accent', palette, wireframe);
  return {
    height: h,
    svg: `
  <g transform="translate(0, ${y})">
    <rect width="${width}" height="${h}" fill="${s.bg}" />
    <text x="64" y="24" fill="${s.fg}" font-family="${fonts.body}" font-size="12" font-weight="500">${escapeXml(section.leftText)}</text>
    <text x="${width - 64}" y="24" text-anchor="end" fill="${s.muted}" font-family="${fonts.body}" font-size="12">${escapeXml(section.rightText)}</text>
  </g>`,
  };
}

function renderNavbarSvg(
  section: NavbarSection,
  y: number,
  width: number,
  palette: ColorPalette,
  fonts: FontContext,
  wireframe: boolean
): { svg: string; height: number } {
  const h = 76;
  const s = resolveSurfaceColors(section.surfaceTone, 'surface', palette, wireframe);
  const onAccent = getOptimalOnColor(palette.accent);
  const links = section.links.slice(0, 6);
  const linkStartX = 480;
  const linkStep = 92;

  const linksSvg = links
    .map(
      (link, idx) =>
        `<text x="${linkStartX + idx * linkStep}" y="43" fill="${s.muted}" font-family="${fonts.body}" font-size="13.5" font-weight="500">${escapeXml(link)}</text>`
    )
    .join('\n    ');

  const btnR = Math.min(10, Math.max(4, Math.round(fonts.radius * 0.75)));

  return {
    height: h,
    svg: `
  <g transform="translate(0, ${y})">
    <rect width="${width}" height="${h}" fill="${s.bg}" />
    <line x1="0" y1="${h}" x2="${width}" y2="${h}" stroke="${s.border}" stroke-width="1" />
    <rect x="64" y="20" width="36" height="36" rx="${btnR}" fill="${palette.accent}" />
    <text x="82" y="43" text-anchor="middle" fill="${onAccent}" font-family="${fonts.heading}" font-size="13" font-weight="700">${escapeXml(section.brandMark.slice(0, 3))}</text>
    <text x="112" y="36" fill="${s.fg}" font-family="${fonts.heading}" font-size="15" font-weight="700">${escapeXml(section.brandName)}</text>
    <text x="112" y="52" fill="${s.muted}" font-family="${fonts.mono}" font-size="9.5" letter-spacing="0.8">${escapeXml(section.brandSubtitle)}</text>
    ${linksSvg}
    <rect x="${width - 260}" y="20" width="90" height="36" rx="${btnR}" fill="${s.bg}" stroke="${s.border}" stroke-width="1.2" />
    <text x="${width - 215}" y="43" text-anchor="middle" fill="${s.fg}" font-family="${fonts.body}" font-size="13" font-weight="600">${escapeXml(section.secondaryCta)}</text>
    <rect x="${width - 158}" y="20" width="94" height="36" rx="${btnR}" fill="${palette.accent}" />
    <text x="${width - 111}" y="43" text-anchor="middle" fill="${onAccent}" font-family="${fonts.body}" font-size="13" font-weight="600">${escapeXml(section.primaryCta)}</text>
  </g>`,
  };
}

function renderHeroSplitSvg(
  section: HeroSplitSection,
  y: number,
  width: number,
  palette: ColorPalette,
  fonts: FontContext,
  wireframe: boolean
): { svg: string; height: number } {
  const s = resolveSurfaceColors(section.surfaceTone, 'canvas', palette, wireframe);
  const onAccent = getOptimalOnColor(palette.accent);
  const headlineLines = wrapTextLines(section.headline, 24, 3);
  const descLines = wrapTextLines(section.description, 52, 3);
  const descStartY = 122 + headlineLines.length * 50 + 10;
  const ctaY = descStartY + descLines.length * 24 + 22;
  const highlightsY = ctaY + 76;
  const h = Math.max(472, highlightsY + 34);
  const btnR = Math.min(10, Math.max(4, Math.round(fonts.radius * 0.75)));
  const cardR = Math.min(20, Math.max(6, Math.round(fonts.radius * 1.25)));

  const highlightsText = section.highlights.filter(Boolean).join('   •   ');

  return {
    height: h,
    svg: `
  <g transform="translate(0, ${y})">
    <rect width="${width}" height="${h}" fill="${s.bg}" />
    <line x1="64" y1="68" x2="88" y2="68" stroke="${palette.accentSecondary}" stroke-width="2.5" />
    <text x="98" y="72" fill="${s.eyebrow}" font-family="${fonts.mono}" font-size="11" font-weight="600" letter-spacing="1.2">${escapeXml(section.eyebrow)}</text>
    ${renderTextLines(
      headlineLines,
      64,
      122,
      50,
      `fill="${s.fg}" font-family="${fonts.heading}" font-size="44" font-weight="${fonts.headingWeight}"`
    )}
    ${renderTextLines(
      descLines,
      64,
      descStartY,
      24,
      `fill="${s.muted}" font-family="${fonts.body}" font-size="16" font-weight="${fonts.bodyWeight}"`
    )}
    <rect x="64" y="${ctaY}" width="184" height="44" rx="${btnR}" fill="${palette.accent}" />
    <text x="156" y="${ctaY + 27}" text-anchor="middle" fill="${onAccent}" font-family="${fonts.body}" font-size="14" font-weight="600">${escapeXml(section.primaryCta)}</text>
    <rect x="262" y="${ctaY}" width="184" height="44" rx="${btnR}" fill="${palette.surface}" stroke="${s.border}" stroke-width="1.2" />
    <text x="354" y="${ctaY + 27}" text-anchor="middle" fill="${palette.textPrimary}" font-family="${fonts.body}" font-size="14" font-weight="600">${escapeXml(section.secondaryCta)}</text>
    <text x="64" y="${highlightsY}" fill="${s.muted}" font-family="${fonts.body}" font-size="12.5" font-weight="500">${escapeXml(highlightsText)}</text>

    <!-- Right Showcase Media Card -->
    <g ${fonts.shadowAttr}>
      <rect x="648" y="54" width="568" height="360" rx="${cardR}" fill="${palette.surface}" stroke="${s.border}" stroke-width="1" />
    </g>
    ${renderMediaBlock(section.media, 656, 62, 552, 296, Math.max(4, cardR - 4), palette, wireframe, `clip-${section.id}`)}
    <rect x="656" y="356" width="552" height="50" rx="0" fill="${wireframe ? '#27272A' : '#1D0F12'}" />
    <text x="676" y="386" fill="#F8FAFC" font-family="${fonts.body}" font-size="12.5" font-weight="500">${escapeXml(section.media.caption ?? '')}</text>
    <text x="1188" y="386" text-anchor="end" fill="${wireframe ? '#E4E4E7' : palette.accentSecondary}" font-family="${fonts.body}" font-size="12.5" font-weight="600">${escapeXml(section.media.badgeText ?? '')}</text>
  </g>`,
  };
}

function renderHeroCenteredSvg(
  section: HeroCenteredSection,
  y: number,
  width: number,
  palette: ColorPalette,
  fonts: FontContext,
  wireframe: boolean
): { svg: string; height: number } {
  const h = 560;
  const s = resolveSurfaceColors(section.surfaceTone, 'canvas', palette, wireframe);
  const onAccent = getOptimalOnColor(palette.accent);
  const headlineLines = wrapTextLines(section.headline, 36, 2);
  const descLines = wrapTextLines(section.description, 68, 2);
  const btnR = Math.min(10, Math.max(4, Math.round(fonts.radius * 0.75)));
  const cardR = Math.min(20, Math.max(6, Math.round(fonts.radius * 1.25)));

  return {
    height: h,
    svg: `
  <g transform="translate(0, ${y})">
    <rect width="${width}" height="${h}" fill="${s.bg}" />
    <text x="${width / 2}" y="58" text-anchor="middle" fill="${s.eyebrow}" font-family="${fonts.mono}" font-size="11" font-weight="600" letter-spacing="1.4">${escapeXml(section.eyebrow)}</text>
    ${renderTextLines(
      headlineLines,
      width / 2,
      106,
      50,
      `text-anchor="middle" fill="${s.fg}" font-family="${fonts.heading}" font-size="42" font-weight="${fonts.headingWeight}"`
    )}
    ${renderTextLines(
      descLines,
      width / 2,
      172 + (headlineLines.length - 1) * 44,
      24,
      `text-anchor="middle" fill="${s.muted}" font-family="${fonts.body}" font-size="16" font-weight="${fonts.bodyWeight}"`
    )}
    <rect x="${width / 2 - 188}" y="244" width="180" height="44" rx="${btnR}" fill="${palette.accent}" />
    <text x="${width / 2 - 98}" y="271" text-anchor="middle" fill="${onAccent}" font-family="${fonts.body}" font-size="14" font-weight="600">${escapeXml(section.primaryCta)}</text>
    <rect x="${width / 2 + 8}" y="244" width="180" height="44" rx="${btnR}" fill="${palette.surface}" stroke="${s.border}" stroke-width="1.2" />
    <text x="${width / 2 + 98}" y="271" text-anchor="middle" fill="${palette.textPrimary}" font-family="${fonts.body}" font-size="14" font-weight="600">${escapeXml(section.secondaryCta)}</text>

    <g ${fonts.shadowAttr}>
      <rect x="220" y="314" width="840" height="212" rx="${cardR}" fill="${palette.surface}" stroke="${s.border}" stroke-width="1" />
    </g>
    ${renderMediaBlock(section.media, 228, 322, 824, 196, Math.max(4, cardR - 4), palette, wireframe, `clip-${section.id}`)}
  </g>`,
  };
}

function renderFeatureCardsSvg(
  section: FeatureCardsSection,
  y: number,
  width: number,
  palette: ColorPalette,
  fonts: FontContext,
  wireframe: boolean
): { svg: string; height: number } {
  const h = 490;
  const s = resolveSurfaceColors(section.surfaceTone, 'surface', palette, wireframe);
  const subLines = wrapTextLines(section.subheading, 48, 3);
  const cardR = Math.min(18, Math.max(6, fonts.radius));
  const cards = section.cards.slice(0, 3);
  const cardW = 368;
  const gap = 24;
  const startX = 64;

  const cardsSvg = cards
    .map((card, idx) => {
      const cx = startX + idx * (cardW + gap);
      const descLines = wrapTextLines(card.description, 44, 3);
      return `
    <g transform="translate(${cx}, 148)" ${fonts.shadowAttr}>
      <rect width="${cardW}" height="304" rx="${cardR}" fill="${palette.surface}" stroke="${s.border}" stroke-width="1" />
      ${renderMediaBlock(card.media, 0, 0, cardW, 146, cardR, palette, wireframe, `clip-${section.id}-${idx}`)}
      <text x="20" y="176" fill="${s.eyebrow}" font-family="${fonts.mono}" font-size="10.5" font-weight="700" letter-spacing="0.8">${escapeXml(card.tag)}</text>
      <text x="20" y="204" fill="${palette.textPrimary}" font-family="${fonts.heading}" font-size="18" font-weight="700">${escapeXml(card.title)}</text>
      ${renderTextLines(
        descLines,
        20,
        228,
        18,
        `fill="${palette.textSecondary}" font-family="${fonts.body}" font-size="12.5"`
      )}
      <text x="20" y="286" fill="${palette.accent}" font-family="${fonts.body}" font-size="12.5" font-weight="700">${escapeXml(card.linkText)}</text>
    </g>`;
    })
    .join('\n');

  return {
    height: h,
    svg: `
  <g transform="translate(0, ${y})">
    <rect width="${width}" height="${h}" fill="${s.bg}" />
    <text x="64" y="54" fill="${s.eyebrow}" font-family="${fonts.mono}" font-size="11" font-weight="600" letter-spacing="1.2">${escapeXml(section.eyebrow)}</text>
    <text x="64" y="88" fill="${s.fg}" font-family="${fonts.heading}" font-size="30" font-weight="${fonts.headingWeight}">${escapeXml(section.heading)}</text>
    ${renderTextLines(
      subLines,
      816,
      58,
      19,
      `fill="${s.muted}" font-family="${fonts.body}" font-size="13.5"`
    )}
    ${cardsSvg}
  </g>`,
  };
}

function renderBenefitsBentoSvg(
  section: BenefitsBentoSection,
  y: number,
  width: number,
  palette: ColorPalette,
  fonts: FontContext,
  wireframe: boolean
): { svg: string; height: number } {
  const h = 486;
  const s = resolveSurfaceColors(section.surfaceTone, 'canvas', palette, wireframe);
  const cardR = Math.min(18, Math.max(6, fonts.radius));
  const headingLines = wrapTextLines(section.heading, 28, 2);

  const benefitsSvg = section.benefits
    .slice(0, 3)
    .map((b, idx) => {
      const by = 148 + idx * 66;
      const lines = wrapTextLines(b.description, 58, 2);
      return `
    <g transform="translate(64, ${by})">
      <circle cx="10" cy="8" r="8" fill="none" stroke="${palette.accent}" stroke-width="1.6" />
      <path d="M 6.5 8 L 9 10.5 L 13.5 5.5" fill="none" stroke="${palette.accent}" stroke-width="1.6" stroke-linecap="round" />
      <text x="28" y="12" fill="${s.fg}" font-family="${fonts.heading}" font-size="14.5" font-weight="700">${escapeXml(b.title)}</text>
      ${renderTextLines(
        lines,
        28,
        31,
        17,
        `fill="${s.muted}" font-family="${fonts.body}" font-size="12.5"`
      )}
    </g>`;
    })
    .join('\n');

  const quoteLines = wrapTextLines(section.quoteText, 56, 2);
  const stats = section.stats.slice(0, 4);
  const tileW = 272;
  const tileH = 148;
  const tileGap = 18;

  const statsSvg = stats
    .map((stat, idx) => {
      const col = idx % 2;
      const row = Math.floor(idx / 2);
      const tx = 648 + col * (tileW + tileGap);
      const ty = 80 + row * (tileH + tileGap);

      let bg = palette.surface;
      let fg = palette.textPrimary;
      let muted = palette.textSecondary;
      let border = s.border;

      if (!wireframe && stat.tone === 'accent') {
        bg = palette.accent;
        fg = getOptimalOnColor(palette.accent);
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

      const descLines = wrapTextLines(stat.description, 32, 2);
      return `
    <g transform="translate(${tx}, ${ty})" ${fonts.shadowAttr}>
      <rect width="${tileW}" height="${tileH}" rx="${cardR}" fill="${bg}" stroke="${border}" stroke-width="1" />
      <text x="24" y="48" fill="${fg}" font-family="${fonts.heading}" font-size="28" font-weight="700">${escapeXml(stat.value)}</text>
      <text x="24" y="76" fill="${fg}" font-family="${fonts.heading}" font-size="13.5" font-weight="700">${escapeXml(stat.title)}</text>
      ${renderTextLines(descLines, 24, 98, 17, `fill="${muted}" font-family="${fonts.body}" font-size="12"`)}
    </g>`;
    })
    .join('\n');

  return {
    height: h,
    svg: `
  <g transform="translate(0, ${y})">
    <rect width="${width}" height="${h}" fill="${s.bg}" />
    <text x="64" y="56" fill="${s.eyebrow}" font-family="${fonts.mono}" font-size="11" font-weight="600" letter-spacing="1.2">${escapeXml(section.eyebrow)}</text>
    ${renderTextLines(
      headingLines,
      64,
      90,
      36,
      `fill="${s.fg}" font-family="${fonts.heading}" font-size="29" font-weight="${fonts.headingWeight}"`
    )}
    ${benefitsSvg}
    <g transform="translate(64, 354)">
      <rect width="532" height="92" rx="${cardR}" fill="${palette.surface}" stroke="${s.border}" stroke-width="1" />
      ${renderTextLines(quoteLines, 22, 32, 19, `fill="${palette.textPrimary}" font-family="${fonts.body}" font-size="13"`)}
      <text x="22" y="74" fill="${s.eyebrow}" font-family="${fonts.body}" font-size="11.5" font-weight="600">${escapeXml(section.quoteAuthor)}</text>
    </g>
    ${statsSvg}
  </g>`,
  };
}

function renderEventsStripSvg(
  section: EventsStripSection,
  y: number,
  width: number,
  palette: ColorPalette,
  fonts: FontContext,
  wireframe: boolean
): { svg: string; height: number } {
  const h = 252;
  const s = resolveSurfaceColors(section.surfaceTone, 'surface', palette, wireframe);
  const onAccent = getOptimalOnColor(palette.accent);
  const cardR = Math.min(16, Math.max(6, fonts.radius));
  const btnR = Math.min(10, Math.max(4, Math.round(fonts.radius * 0.75)));
  const cardW = 368;
  const gap = 24;

  const eventsSvg = section.events
    .slice(0, 3)
    .map((ev, idx) => {
      const ex = 64 + idx * (cardW + gap);
      return `
    <g transform="translate(${ex}, 122)" ${fonts.shadowAttr}>
      <rect width="${cardW}" height="88" rx="${cardR}" fill="${palette.surface}" stroke="${s.border}" stroke-width="1" />
      <rect x="16" y="18" width="52" height="52" rx="${Math.max(4, btnR)}" fill="${palette.accent}" />
      <text x="42" y="38" text-anchor="middle" fill="${onAccent}" font-family="${fonts.mono}" font-size="10" font-weight="600">${escapeXml(ev.month)}</text>
      <text x="42" y="58" text-anchor="middle" fill="${onAccent}" font-family="${fonts.heading}" font-size="18" font-weight="700">${escapeXml(ev.day)}</text>
      <text x="82" y="30" fill="${s.eyebrow}" font-family="${fonts.mono}" font-size="10" font-weight="700" letter-spacing="0.8">${escapeXml(ev.tag)}</text>
      <text x="82" y="50" fill="${palette.textPrimary}" font-family="${fonts.heading}" font-size="14.5" font-weight="700">${escapeXml(ev.title)}</text>
      <text x="82" y="69" fill="${palette.textSecondary}" font-family="${fonts.body}" font-size="12">${escapeXml(ev.meta)}</text>
    </g>`;
    })
    .join('\n');

  return {
    height: h,
    svg: `
  <g transform="translate(0, ${y})">
    <rect width="${width}" height="${h}" fill="${s.bg}" />
    <text x="64" y="54" fill="${s.eyebrow}" font-family="${fonts.mono}" font-size="11" font-weight="600" letter-spacing="1.2">${escapeXml(section.eyebrow)}</text>
    <text x="64" y="88" fill="${s.fg}" font-family="${fonts.heading}" font-size="28" font-weight="${fonts.headingWeight}">${escapeXml(section.heading)}</text>
    <rect x="${width - 216}" y="52" width="152" height="38" rx="${btnR}" fill="${palette.surface}" stroke="${s.border}" stroke-width="1.2" />
    <text x="${width - 140}" y="76" text-anchor="middle" fill="${palette.textPrimary}" font-family="${fonts.body}" font-size="12.5" font-weight="600">${escapeXml(section.actionLabel)}</text>
    ${eventsSvg}
  </g>`,
  };
}

function renderTestimonialsSvg(
  section: TestimonialsSection,
  y: number,
  width: number,
  palette: ColorPalette,
  fonts: FontContext,
  wireframe: boolean
): { svg: string; height: number } {
  const h = 330;
  const s = resolveSurfaceColors(section.surfaceTone, 'canvas', palette, wireframe);
  const cardR = Math.min(18, Math.max(6, fonts.radius));
  const cardW = 368;
  const gap = 24;

  const cardsSvg = section.items
    .slice(0, 3)
    .map((item, idx) => {
      const ix = 64 + idx * (cardW + gap);
      const quoteLines = wrapTextLines(`"${item.quote}"`, 44, 4);
      return `
    <g transform="translate(${ix}, 118)" ${fonts.shadowAttr}>
      <rect width="${cardW}" height="172" rx="${cardR}" fill="${palette.surface}" stroke="${s.border}" stroke-width="1" />
      ${renderTextLines(quoteLines, 22, 36, 20, `fill="${palette.textPrimary}" font-family="${fonts.body}" font-size="13.5"`)}
      <text x="22" y="134" fill="${palette.textPrimary}" font-family="${fonts.heading}" font-size="13.5" font-weight="700">${escapeXml(item.author)}</text>
      <text x="22" y="152" fill="${palette.textSecondary}" font-family="${fonts.body}" font-size="11.5">${escapeXml(item.role)}</text>
    </g>`;
    })
    .join('\n');

  return {
    height: h,
    svg: `
  <g transform="translate(0, ${y})">
    <rect width="${width}" height="${h}" fill="${s.bg}" />
    <text x="64" y="54" fill="${s.eyebrow}" font-family="${fonts.mono}" font-size="11" font-weight="600" letter-spacing="1.2">${escapeXml(section.eyebrow)}</text>
    <text x="64" y="88" fill="${s.fg}" font-family="${fonts.heading}" font-size="28" font-weight="${fonts.headingWeight}">${escapeXml(section.heading)}</text>
    ${cardsSvg}
  </g>`,
  };
}

function renderCtaBannerSvg(
  section: CtaBannerSection,
  y: number,
  width: number,
  palette: ColorPalette,
  fonts: FontContext,
  wireframe: boolean
): { svg: string; height: number } {
  const h = 300;
  const outerBg = wireframe ? '#F4F4F5' : palette.background;
  const card = resolveSurfaceColors(section.surfaceTone, 'accent', palette, wireframe);
  const cardR = Math.min(22, Math.max(8, Math.round(fonts.radius * 1.4)));
  const btnR = Math.min(10, Math.max(4, Math.round(fonts.radius * 0.75)));
  const descLines = wrapTextLines(section.description, 68, 2);
  const primaryBtnFill = wireframe ? '#F4F4F5' : palette.accentSecondary;
  const primaryBtnText = wireframe ? '#18181B' : getOptimalOnColor(palette.accentSecondary);

  return {
    height: h,
    svg: `
  <g transform="translate(0, ${y})">
    <rect width="${width}" height="${h}" fill="${outerBg}" />
    <g transform="translate(64, 34)" ${fonts.shadowAttr}>
      <rect width="${width - 128}" height="232" rx="${cardR}" fill="${card.bg}" />
      <line x1="${(width - 128) / 2 - 18}" y1="38" x2="${(width - 128) / 2 + 18}" y2="38" stroke="${card.eyebrow}" stroke-width="2.5" />
      <text x="${(width - 128) / 2}" y="82" text-anchor="middle" fill="${card.fg}" font-family="${fonts.heading}" font-size="30" font-weight="${fonts.headingWeight}">${escapeXml(section.heading)}</text>
      ${renderTextLines(
        descLines,
        (width - 128) / 2,
        114,
        22,
        `text-anchor="middle" fill="${card.muted}" font-family="${fonts.body}" font-size="14.5"`
      )}
      <rect x="${(width - 128) / 2 - 184}" y="164" width="176" height="42" rx="${btnR}" fill="${primaryBtnFill}" />
      <text x="${(width - 128) / 2 - 96}" y="190" text-anchor="middle" fill="${primaryBtnText}" font-family="${fonts.body}" font-size="13.5" font-weight="700">${escapeXml(section.primaryCta)}</text>
      <rect x="${(width - 128) / 2 + 8}" y="164" width="176" height="42" rx="${btnR}" fill="none" stroke="${card.border}" stroke-width="1.2" />
      <text x="${(width - 128) / 2 + 96}" y="190" text-anchor="middle" fill="${card.fg}" font-family="${fonts.body}" font-size="13.5" font-weight="600">${escapeXml(section.secondaryCta)}</text>
    </g>
  </g>`,
  };
}

function renderFooterSvg(
  section: FooterSection,
  y: number,
  width: number,
  palette: ColorPalette,
  fonts: FontContext,
  wireframe: boolean
): { svg: string; height: number } {
  const h = 250;
  const s = resolveSurfaceColors(section.surfaceTone, 'dark', palette, wireframe);
  const onAccent = getOptimalOnColor(palette.accent);
  const descLines = wrapTextLines(section.description, 44, 3);
  const btnR = Math.min(10, Math.max(4, Math.round(fonts.radius * 0.75)));

  const colsSvg = section.columns
    .slice(0, 3)
    .map((col, idx) => {
      const cx = 530 + idx * 230;
      const items = col.links
        .slice(0, 4)
        .map(
          (link, lIdx) =>
            `<text x="0" y="${42 + lIdx * 22}" fill="${s.muted}" font-family="${fonts.body}" font-size="12">${escapeXml(link)}</text>`
        )
        .join('\n      ');
      return `
    <g transform="translate(${cx}, 44)">
      <text x="0" y="16" fill="${s.fg}" font-family="${fonts.heading}" font-size="13" font-weight="700">${escapeXml(col.heading)}</text>
      ${items}
    </g>`;
    })
    .join('\n');

  const legal = section.legalLinks.join('   •   ');

  return {
    height: h,
    svg: `
  <g transform="translate(0, ${y})">
    <rect width="${width}" height="${h}" fill="${s.bg}" />
    <rect x="64" y="42" width="34" height="34" rx="${btnR}" fill="${palette.accent}" />
    <text x="81" y="64" text-anchor="middle" fill="${onAccent}" font-family="${fonts.heading}" font-size="12" font-weight="700">${escapeXml(section.brandMark.slice(0, 3))}</text>
    <text x="108" y="64" fill="${s.fg}" font-family="${fonts.heading}" font-size="16" font-weight="700">${escapeXml(section.brandName)}</text>
    ${renderTextLines(descLines, 64, 96, 18, `fill="${s.muted}" font-family="${fonts.body}" font-size="12"`)}
    <text x="64" y="162" fill="${s.eyebrow}" font-family="${fonts.body}" font-size="11.5" font-weight="500">${escapeXml(section.addressLine)}</text>
    ${colsSvg}
    <line x1="64" y1="194" x2="${width - 64}" y2="194" stroke="${s.border}" stroke-width="1" />
    <text x="64" y="222" fill="${s.muted}" font-family="${fonts.body}" font-size="11">${escapeXml(section.copyright)}</text>
    <text x="${width - 64}" y="222" text-anchor="end" fill="${s.muted}" font-family="${fonts.body}" font-size="11">${escapeXml(legal)}</text>
  </g>`,
  };
}

function renderSectionSvg(
  section: MockupSection,
  y: number,
  width: number,
  palette: ColorPalette,
  fonts: FontContext,
  wireframe: boolean
): { svg: string; height: number } {
  switch (section.type) {
    case 'announcement':
      return renderAnnouncementSvg(section, y, width, palette, fonts, wireframe);
    case 'navbar':
      return renderNavbarSvg(section, y, width, palette, fonts, wireframe);
    case 'hero-split':
      return renderHeroSplitSvg(section, y, width, palette, fonts, wireframe);
    case 'hero-centered':
      return renderHeroCenteredSvg(section, y, width, palette, fonts, wireframe);
    case 'feature-cards':
      return renderFeatureCardsSvg(section, y, width, palette, fonts, wireframe);
    case 'benefits-bento':
      return renderBenefitsBentoSvg(section, y, width, palette, fonts, wireframe);
    case 'events-strip':
      return renderEventsStripSvg(section, y, width, palette, fonts, wireframe);
    case 'testimonials':
      return renderTestimonialsSvg(section, y, width, palette, fonts, wireframe);
    case 'cta-banner':
      return renderCtaBannerSvg(section, y, width, palette, fonts, wireframe);
    case 'footer':
      return renderFooterSvg(section, y, width, palette, fonts, wireframe);
  }
}

export function generateWebsiteMockupSvg(system: DesignSystem, mockup: WebsiteMockup): string {
  const width = 1280;
  const wireframe = mockup.fidelity === 'wireframe';
  const palette = getEffectivePalette(system.palette, wireframe);
  const { typography, tokens } = system;

  const headingStack = getFontFamilyStack(typography.headingFont);
  const bodyStack = getFontFamilyStack(typography.bodyFont);
  const headingFallback =
    headingStack.includes('serif') && !headingStack.includes('sans-serif')
      ? 'Georgia, serif'
      : '-apple-system, BlinkMacSystemFont, sans-serif';
  const bodyFallback =
    bodyStack.includes('serif') && !bodyStack.includes('sans-serif')
      ? 'Georgia, serif'
      : '-apple-system, BlinkMacSystemFont, sans-serif';

  const shadowAlpha = Math.min(0.18, Math.max(0.02, 0.08 * tokens.shadowStrength)).toFixed(3);
  const fonts: FontContext = {
    heading: `${escapeXml(typography.headingFont)}, ${headingFallback}`,
    body: `${escapeXml(typography.bodyFont)}, ${bodyFallback}`,
    mono: `${escapeXml(typography.monoFont)}, ui-monospace, monospace`,
    headingWeight: typography.headingWeight,
    bodyWeight: typography.bodyWeight,
    radius: tokens.baseRadiusPx,
    shadowAttr: tokens.shadowStrength > 0.05 && !wireframe ? 'filter="url(#mockup-shadow)"' : '',
  };

  const visibleSections = mockup.sections.filter((sec) => sec.visible);
  if (visibleSections.length === 0) {
    return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} 420" width="${width}" height="420">
  <rect width="${width}" height="420" fill="${palette.background}" />
  <rect x="64" y="64" width="${width - 128}" height="292" rx="16" fill="${palette.surface}" stroke="${palette.border}" stroke-dasharray="8 8" />
  <text x="${width / 2}" y="200" text-anchor="middle" fill="${palette.textPrimary}" font-family="${fonts.heading}" font-size="22" font-weight="700">${escapeXml(mockup.title)}</text>
  <text x="${width / 2}" y="232" text-anchor="middle" fill="${palette.textSecondary}" font-family="${fonts.body}" font-size="14">No visible sections yet — add or unhide a block in the Website Mockup Builder.</text>
</svg>`;
  }

  let cursorY = 0;
  const chunks: string[] = [];

  for (const section of visibleSections) {
    const rendered = renderSectionSvg(section, cursorY, width, palette, fonts, wireframe);
    chunks.push(rendered.svg);
    cursorY += rendered.height;
  }

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${cursorY}" width="${width}" height="${cursorY}">
  <defs>
    <filter id="mockup-shadow" x="-8%" y="-8%" width="116%" height="122%">
      <feDropShadow dx="0" dy="6" stdDeviation="10" flood-color="#000000" flood-opacity="${shadowAlpha}" />
    </filter>
  </defs>
  <rect width="${width}" height="${cursorY}" fill="${palette.background}" />
  ${chunks.join('\n')}
</svg>`;
}
