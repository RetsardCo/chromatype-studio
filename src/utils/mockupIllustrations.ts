import type { ColorPalette } from '../types/designSystem';
import type { MockupIllustrationId } from '../types/mockup';

export const ILLUSTRATION_OPTIONS: Array<{
  id: MockupIllustrationId;
  label: string;
  hint: string;
}> = [
  { id: 'lab-monitors', label: 'Computing Lab Monitors', hint: 'Studio computers & warm campus scene' },
  { id: 'code-editor', label: 'Game Engine & Code IDE', hint: 'Dark editor with syntax & metrics' },
  { id: 'scene-3d', label: '3D Viewport & Lighting', hint: 'Sculpted geometry & studio rim light' },
  { id: 'wireframe-sketch', label: 'Paper & UI Wireframes', hint: 'Sketched grid & flow cards' },
  { id: 'ui-dashboard', label: 'Analytics Dashboard', hint: 'Clean interface cards & charts' },
  { id: 'campus-abstract', label: 'Geometric Campus Banner', hint: 'Editorial architectural blocks' },
];

function escapeXmlText(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

/**
 * Generates pure SVG markup placed inside a translated/clipped box [0..w, 0..h]
 * so both the live React preview and standalone SVG/PNG exporter share identical art.
 */
export function renderIllustrationInnerSvg(
  id: MockupIllustrationId,
  palette: ColorPalette,
  w: number,
  h: number,
  wireframe: boolean,
  uid = 'scene'
): string {
  if (wireframe) {
    const label = escapeXmlText(
      ILLUSTRATION_OPTIONS.find((item) => item.id === id)?.label ?? 'Image Placeholder'
    );
    return `
      <rect width="${w}" height="${h}" fill="#E5E7EB" />
      <line x1="0" y1="0" x2="${w}" y2="${h}" stroke="#9CA3AF" stroke-width="1.5" stroke-dasharray="6 6" />
      <line x1="${w}" y1="0" x2="0" y2="${h}" stroke="#9CA3AF" stroke-width="1.5" stroke-dasharray="6 6" />
      <rect x="${w * 0.5 - 108}" y="${h * 0.5 - 18}" width="216" height="36" rx="8" fill="#F9FAFB" stroke="#9CA3AF" stroke-width="1.2" />
      <text x="${w * 0.5}" y="${h * 0.5 + 5}" text-anchor="middle" fill="#374151" font-family="ui-monospace, monospace" font-size="12" font-weight="600">${label}</text>
    `;
  }

  switch (id) {
    case 'lab-monitors': {
      // Warm campus computing lab illustration matching the hero showcase mood
      const wall = palette.accent;
      const highlight = palette.accentSecondary;
      const gradId = `labWall-${uid}`;
      return `
        <defs>
          <linearGradient id="${gradId}" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="${wall}" stop-opacity="0.92" />
            <stop offset="100%" stop-color="#D9531E" stop-opacity="0.88" />
          </linearGradient>
        </defs>
        <rect width="${w}" height="${h}" fill="url(#${gradId})" />
        <!-- Window and daylight sky on right -->
        <rect x="${w * 0.72}" y="${h * 0.08}" width="${w * 0.28}" height="${h * 0.62}" fill="#E0F2FE" />
        <rect x="${w * 0.72}" y="${h * 0.50}" width="${w * 0.28}" height="${h * 0.20}" fill="#BBF7D0" opacity="0.7" />
        <line x1="${w * 0.85}" y1="${h * 0.08}" x2="${w * 0.85}" y2="${h * 0.70}" stroke="#FFFFFF" stroke-width="3" />
        <!-- Classroom chalkboard -->
        <rect x="${w * 0.10}" y="${h * 0.14}" width="${w * 0.42}" height="${h * 0.26}" rx="4" fill="#1E293B" stroke="#94A3B8" stroke-width="2" />
        <line x1="${w * 0.14}" y1="${h * 0.22}" x2="${w * 0.34}" y2="${h * 0.22}" stroke="#E2E8F0" stroke-width="2" stroke-opacity="0.5" />
        <line x1="${w * 0.14}" y1="${h * 0.29}" x2="${w * 0.44}" y2="${h * 0.29}" stroke="${highlight}" stroke-width="2" stroke-opacity="0.7" />
        <!-- Lab desk surface -->
        <polygon points="0,${h * 0.78} ${w},${h * 0.62} ${w},${h} 0,${h}" fill="#E2E8F0" />
        <polygon points="0,${h * 0.78} ${w},${h * 0.62} ${w},${h * 0.65} 0,${h * 0.82}" fill="#CBD5E1" />
        <!-- Monitor 1 (foreground left) -->
        <rect x="${w * 0.16}" y="${h * 0.35}" width="${w * 0.26}" height="${h * 0.28}" rx="8" fill="#111827" stroke="#334155" stroke-width="2" />
        <rect x="${w * 0.175}" y="${h * 0.37}" width="${w * 0.23}" height="${h * 0.23}" rx="4" fill="#0F172A" />
        <rect x="${w * 0.19}" y="${h * 0.39}" width="${w * 0.08}" height="${h * 0.10}" rx="3" fill="${highlight}" opacity="0.85" />
        <rect x="${w * 0.285}" y="${h * 0.39}" width="${w * 0.10}" height="${h * 0.18}" rx="3" fill="#38BDF8" opacity="0.35" />
        <rect x="${w * 0.27}" y="${h * 0.63}" width="${w * 0.04}" height="${h * 0.08}" fill="#475569" />
        <rect x="${w * 0.24}" y="${h * 0.70}" width="${w * 0.10}" height="${h * 0.02}" rx="2" fill="#334155" />
        <!-- Monitor 2 (center) -->
        <rect x="${w * 0.47}" y="${h * 0.31}" width="${w * 0.24}" height="${h * 0.25}" rx="8" fill="#111827" stroke="#334155" stroke-width="2" />
        <rect x="${w * 0.485}" y="${h * 0.33}" width="${w * 0.21}" height="${h * 0.20}" rx="4" fill="#1E293B" />
        <circle cx="${w * 0.59}" cy="${h * 0.43}" r="${Math.min(w, h) * 0.055}" fill="${palette.accent}" />
        <circle cx="${w * 0.59}" cy="${h * 0.43}" r="${Math.min(w, h) * 0.032}" fill="${highlight}" />
        <rect x="${w * 0.575}" y="${h * 0.56}" width="${w * 0.03}" height="${h * 0.07}" fill="#475569" />
        <!-- Stylized developer silhouettes -->
        <circle cx="${w * 0.34}" cy="${h * 0.48}" r="${Math.min(w, h) * 0.06}" fill="#451A03" />
        <path d="M ${w * 0.26} ${h * 0.88} Q ${w * 0.34} ${h * 0.56} ${w * 0.44} ${h * 0.88} Z" fill="${palette.accent}" />
        <circle cx="${w * 0.66}" cy="${h * 0.44}" r="${Math.min(w, h) * 0.055}" fill="#1E293B" />
        <path d="M ${w * 0.57} ${h * 0.84} Q ${w * 0.66} ${h * 0.52} ${w * 0.76} ${h * 0.84} Z" fill="#F8FAFC" />
      `;
    }
    case 'code-editor': {
      return `
        <rect width="${w}" height="${h}" fill="#141820" />
        <rect x="${w * 0.06}" y="${h * 0.09}" width="${w * 0.88}" height="${h * 0.82}" rx="10" fill="#1E2430" stroke="#334155" stroke-width="1.5" />
        <circle cx="${w * 0.11}" cy="${h * 0.16}" r="4.5" fill="#EF4444" />
        <circle cx="${w * 0.145}" cy="${h * 0.16}" r="4.5" fill="#F59E0B" />
        <circle cx="${w * 0.18}" cy="${h * 0.16}" r="4.5" fill="#10B981" />
        <line x1="${w * 0.06}" y1="${h * 0.23}" x2="${w * 0.94}" y2="${h * 0.23}" stroke="#334155" stroke-width="1" />
        <rect x="${w * 0.10}" y="${h * 0.31}" width="${w * 0.26}" height="8" rx="4" fill="#60A5FA" opacity="0.85" />
        <rect x="${w * 0.39}" y="${h * 0.31}" width="${w * 0.18}" height="8" rx="4" fill="${palette.accentSecondary}" opacity="0.9" />
        <rect x="${w * 0.14}" y="${h * 0.44}" width="${w * 0.38}" height="8" rx="4" fill="#A78BFA" opacity="0.85" />
        <rect x="${w * 0.55}" y="${h * 0.44}" width="${w * 0.22}" height="8" rx="4" fill="#94A3B8" opacity="0.55" />
        <rect x="${w * 0.18}" y="${h * 0.57}" width="${w * 0.48}" height="8" rx="4" fill="#34D399" opacity="0.8" />
        <rect x="${w * 0.14}" y="${h * 0.70}" width="${w * 0.30}" height="8" rx="4" fill="#F472B6" opacity="0.8" />
        <rect x="${w * 0.47}" y="${h * 0.70}" width="${w * 0.28}" height="8" rx="4" fill="#E2E8F0" opacity="0.4" />
        <rect x="${w * 0.68}" y="${h * 0.58}" width="${w * 0.20}" height="${h * 0.24}" rx="6" fill="${palette.accent}" opacity="0.9" />
        <text x="${w * 0.78}" y="${h * 0.73}" text-anchor="middle" fill="#FFFFFF" font-family="ui-monospace, monospace" font-size="11" font-weight="700">60 FPS</text>
      `;
    }
    case 'scene-3d': {
      const gradId = `glow3d-${uid}`;
      return `
        <defs>
          <radialGradient id="${gradId}" cx="55%" cy="42%" r="55%">
            <stop offset="0%" stop-color="#4ADE80" stop-opacity="0.75" />
            <stop offset="48%" stop-color="${palette.accent}" stop-opacity="0.65" />
            <stop offset="100%" stop-color="#090D16" stop-opacity="1" />
          </radialGradient>
        </defs>
        <rect width="${w}" height="${h}" fill="#090D16" />
        <rect width="${w}" height="${h}" fill="url(#${gradId})" />
        <!-- 3D grid floor -->
        <line x1="0" y1="${h * 0.78}" x2="${w}" y2="${h * 0.78}" stroke="#34D399" stroke-opacity="0.3" stroke-width="1" />
        <line x1="${w * 0.20}" y1="${h * 0.78}" x2="0" y2="${h}" stroke="#34D399" stroke-opacity="0.28" stroke-width="1" />
        <line x1="${w * 0.50}" y1="${h * 0.78}" x2="${w * 0.50}" y2="${h}" stroke="#34D399" stroke-opacity="0.28" stroke-width="1" />
        <line x1="${w * 0.80}" y1="${h * 0.78}" x2="${w}" y2="${h}" stroke="#34D399" stroke-opacity="0.28" stroke-width="1" />
        <!-- Sculpted 3D polyhedron -->
        <polygon points="${w * 0.50},${h * 0.16} ${w * 0.67},${h * 0.42} ${w * 0.50},${h * 0.72} ${w * 0.33},${h * 0.42}" fill="${palette.accentSecondary}" fill-opacity="0.88" stroke="#FFFFFF" stroke-opacity="0.5" stroke-width="1.5" />
        <polygon points="${w * 0.50},${h * 0.16} ${w * 0.67},${h * 0.42} ${w * 0.50},${h * 0.48}" fill="#FFFFFF" fill-opacity="0.32" />
        <circle cx="${w * 0.30}" cy="${h * 0.56}" r="${Math.min(w, h) * 0.11}" fill="#10B981" fill-opacity="0.65" />
        <rect x="${w * 0.08}" y="${h * 0.12}" width="66" height="22" rx="11" fill="#0F172A" fill-opacity="0.75" stroke="#4ADE80" stroke-opacity="0.5" />
        <text x="${w * 0.08 + 33}" y="${h * 0.12 + 15}" text-anchor="middle" fill="#BBF7D0" font-family="ui-monospace, monospace" font-size="10" font-weight="600">PBR 3D</text>
      `;
    }
    case 'wireframe-sketch': {
      return `
        <rect width="${w}" height="${h}" fill="#E7E5E4" />
        <!-- Blueprint grid -->
        <line x1="0" y1="${h * 0.25}" x2="${w}" y2="${h * 0.25}" stroke="#D6D3D1" stroke-width="1" />
        <line x1="0" y1="${h * 0.50}" x2="${w}" y2="${h * 0.50}" stroke="#D6D3D1" stroke-width="1" />
        <line x1="0" y1="${h * 0.75}" x2="${w}" y2="${h * 0.75}" stroke="#D6D3D1" stroke-width="1" />
        <line x1="${w * 0.25}" y1="0" x2="${w * 0.25}" y2="${h}" stroke="#D6D3D1" stroke-width="1" />
        <line x1="${w * 0.50}" y1="0" x2="${w * 0.50}" y2="${h}" stroke="#D6D3D1" stroke-width="1" />
        <line x1="${w * 0.75}" y1="0" x2="${w * 0.75}" y2="${h}" stroke="#D6D3D1" stroke-width="1" />
        <!-- Tilted wireframe sheet -->
        <g transform="rotate(-6 ${w * 0.5} ${h * 0.5})">
          <rect x="${w * 0.14}" y="${h * 0.12}" width="${w * 0.72}" height="${h * 0.76}" rx="6" fill="#FFFFFF" stroke="#78716C" stroke-width="1.5" />
          <rect x="${w * 0.19}" y="${h * 0.19}" width="${w * 0.28}" height="${h * 0.18}" rx="4" fill="#F5F5F4" stroke="#57534E" stroke-width="1.2" />
          <rect x="${w * 0.51}" y="${h * 0.19}" width="${w * 0.29}" height="${h * 0.18}" rx="4" fill="${palette.accentSecondary}" fill-opacity="0.35" stroke="${palette.accent}" stroke-width="1.2" />
          <rect x="${w * 0.19}" y="${h * 0.43}" width="${w * 0.61}" height="${h * 0.10}" rx="4" fill="#F5F5F4" stroke="#A8A29E" stroke-width="1.2" />
          <circle cx="${w * 0.27}" cy="${h * 0.68}" r="14" fill="none" stroke="${palette.accent}" stroke-width="2" />
          <line x1="${w * 0.34}" y1="${h * 0.68}" x2="${w * 0.52}" y2="${h * 0.68}" stroke="#57534E" stroke-width="1.5" />
          <rect x="${w * 0.53}" y="${h * 0.60}" width="${w * 0.26}" height="${h * 0.16}" rx="4" fill="${palette.accent}" fill-opacity="0.16" stroke="${palette.accent}" stroke-width="1.2" />
        </g>
      `;
    }
    case 'ui-dashboard': {
      return `
        <rect width="${w}" height="${h}" fill="${palette.background}" />
        <rect x="${w * 0.06}" y="${h * 0.08}" width="${w * 0.88}" height="${h * 0.84}" rx="12" fill="${palette.surface}" stroke="${palette.border}" stroke-width="1.5" />
        <rect x="${w * 0.06}" y="${h * 0.08}" width="${w * 0.22}" height="${h * 0.84}" rx="12" fill="${palette.accent}" fill-opacity="0.09" />
        <rect x="${w * 0.10}" y="${h * 0.16}" width="${w * 0.14}" height="10" rx="5" fill="${palette.accent}" />
        <rect x="${w * 0.10}" y="${h * 0.27}" width="${w * 0.12}" height="7" rx="3.5" fill="${palette.textSecondary}" opacity="0.4" />
        <rect x="${w * 0.10}" y="${h * 0.36}" width="${w * 0.13}" height="7" rx="3.5" fill="${palette.textSecondary}" opacity="0.3" />
        <rect x="${w * 0.33}" y="${h * 0.16}" width="${w * 0.27}" height="${h * 0.28}" rx="8" fill="${palette.background}" stroke="${palette.border}" />
        <rect x="${w * 0.63}" y="${h * 0.16}" width="${w * 0.26}" height="${h * 0.28}" rx="8" fill="${palette.accent}" />
        <rect x="${w * 0.33}" y="${h * 0.50}" width="${w * 0.56}" height="${h * 0.34}" rx="8" fill="${palette.background}" stroke="${palette.border}" />
        <rect x="${w * 0.38}" y="${h * 0.66}" width="18" height="${h * 0.14}" rx="4" fill="${palette.accent}" opacity="0.45" />
        <rect x="${w * 0.45}" y="${h * 0.58}" width="18" height="${h * 0.22}" rx="4" fill="${palette.accent}" opacity="0.7" />
        <rect x="${w * 0.52}" y="${h * 0.62}" width="18" height="${h * 0.18}" rx="4" fill="${palette.accentSecondary}" />
        <rect x="${w * 0.59}" y="${h * 0.54}" width="18" height="${h * 0.26}" rx="4" fill="${palette.accent}" />
      `;
    }
    case 'campus-abstract': {
      return `
        <rect width="${w}" height="${h}" fill="${palette.accent}" />
        <circle cx="${w * 0.78}" cy="${h * 0.26}" r="${Math.min(w, h) * 0.34}" fill="${palette.accentSecondary}" opacity="0.9" />
        <rect x="${w * 0.10}" y="${h * 0.22}" width="${w * 0.46}" height="${h * 0.58}" rx="12" fill="${palette.surface}" opacity="0.96" />
        <rect x="${w * 0.15}" y="${h * 0.32}" width="${w * 0.28}" height="12" rx="6" fill="${palette.accent}" />
        <rect x="${w * 0.15}" y="${h * 0.46}" width="${w * 0.36}" height="8" rx="4" fill="${palette.textSecondary}" opacity="0.45" />
        <rect x="${w * 0.15}" y="${h * 0.55}" width="${w * 0.30}" height="8" rx="4" fill="${palette.textSecondary}" opacity="0.35" />
        <rect x="${w * 0.15}" y="${h * 0.66}" width="76" height="22" rx="6" fill="${palette.accentSecondary}" />
      `;
    }
  }
}
