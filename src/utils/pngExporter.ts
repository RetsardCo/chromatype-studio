import type { DesignSystem } from '../types/designSystem';
import type { StudioProjectFile, WebsiteMockup } from '../types/mockup';

function parseSvgDimensions(svgMarkup: string): { width: number; height: number } {
  const widthMatch = svgMarkup.match(/\bwidth="(\d+(?:\.\d+)?)"/);
  const heightMatch = svgMarkup.match(/\bheight="(\d+(?:\.\d+)?)"/);
  const width = widthMatch ? Number(widthMatch[1]) : 1280;
  const height = heightMatch ? Number(heightMatch[1]) : 940;
  return {
    width: Number.isFinite(width) && width > 0 ? width : 1280,
    height: Number.isFinite(height) && height > 0 ? height : 940,
  };
}

/**
 * Rasterizes an SVG string to a crisp PNG Blob in the browser using an offscreen Canvas.
 * Clamps maximum pixel dimension to 14,000px to avoid exceeding browser canvas limits.
 */
export async function svgToPngBlob(svgMarkup: string, scale = 2): Promise<Blob> {
  if (typeof document === 'undefined') {
    throw new Error('PNG export is only available in a browser environment.');
  }

  if (document.fonts?.ready) {
    try {
      await document.fonts.ready;
    } catch {
      // proceed even if font readiness rejects
    }
  }

  const { width, height } = parseSvgDimensions(svgMarkup);
  const maxDim = Math.max(width, height);
  const safeScale = maxDim * scale > 14000 ? 14000 / maxDim : scale;
  const outWidth = Math.max(1, Math.round(width * safeScale));
  const outHeight = Math.max(1, Math.round(height * safeScale));

  const svgDataUri = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svgMarkup)}`;

  const image = await new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Failed to render SVG into image for PNG export.'));
    img.src = svgDataUri;
  });

  const canvas = document.createElement('canvas');
  canvas.width = outWidth;
  canvas.height = outHeight;

  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Could not acquire 2D canvas context for PNG export.');
  }

  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(image, 0, 0, outWidth, outHeight);

  return await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (!blob) {
          reject(new Error('Canvas failed to produce PNG output.'));
          return;
        }
        resolve(blob);
      },
      'image/png',
      1.0
    );
  });
}

export function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function downloadTextFile(content: string, filename: string, mimeType: string): void {
  const blob = new Blob([content], { type: mimeType });
  downloadBlob(blob, filename);
}

/**
 * Downscales and compresses a student-uploaded image so it fits safely in localStorage
 * and embeds cleanly inside SVG & PNG exports without external URLs.
 */
export async function compressImageFileToDataUrl(
  file: File,
  maxWidth = 960,
  quality = 0.82
): Promise<string> {
  const rawDataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result);
      } else {
        reject(new Error('Could not read uploaded image file.'));
      }
    };
    reader.onerror = () => reject(new Error('Could not read uploaded image file.'));
    reader.readAsDataURL(file);
  });

  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const el = new Image();
    el.onload = () => resolve(el);
    el.onerror = () => reject(new Error('Unsupported or corrupted image file.'));
    el.src = rawDataUrl;
  });

  const scale = img.naturalWidth > maxWidth ? maxWidth / img.naturalWidth : 1;
  const targetW = Math.max(1, Math.round(img.naturalWidth * scale));
  const targetH = Math.max(1, Math.round(img.naturalHeight * scale));

  const canvas = document.createElement('canvas');
  canvas.width = targetW;
  canvas.height = targetH;
  const ctx = canvas.getContext('2d');
  if (!ctx) return rawDataUrl;

  ctx.drawImage(img, 0, 0, targetW, targetH);
  return canvas.toDataURL('image/jpeg', quality);
}

export function serializeStudioProject(system: DesignSystem, mockup: WebsiteMockup): string {
  const payload: StudioProjectFile = {
    version: 1,
    exportedAt: new Date().toISOString(),
    system,
    mockup,
  };
  return JSON.stringify(payload, null, 2);
}

export function parseStudioProject(jsonText: string): StudioProjectFile {
  let parsed: unknown;
  try {
    parsed = JSON.parse(jsonText);
  } catch {
    throw new Error('Invalid JSON file.');
  }

  if (!parsed || typeof parsed !== 'object') {
    throw new Error('Project file must be a JSON object.');
  }

  const candidate = parsed as Partial<StudioProjectFile>;
  if (
    candidate.version !== 1 ||
    !candidate.system ||
    !candidate.system.palette ||
    !candidate.system.typography ||
    !candidate.system.tokens ||
    !candidate.mockup ||
    !Array.isArray(candidate.mockup.sections)
  ) {
    throw new Error('Unrecognized ChromaType Studio project format.');
  }

  return candidate as StudioProjectFile;
}
