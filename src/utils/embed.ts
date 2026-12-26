export type EmbedKind = 'youtube' | 'drive' | 'canva' | 'unknown';

export interface ParsedEmbed {
  kind: EmbedKind;
  embedUrl: string | null;
  openUrl: string | null;
  thumbnailUrl: string | null;
  id: string | null;
  isValidHttps: boolean;
}

const YOUTUBE_ID_RE = /^[A-Za-z0-9_-]{11}$/;
const DRIVE_ID_RE = /^[A-Za-z0-9_-]{10,120}$/;

export function parseSafeHttpsUrl(rawUrl: string | null | undefined): URL | null {
  if (!rawUrl) return null;
  const trimmed = rawUrl.trim();
  if (!trimmed) return null;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'https:') return null;
    return parsed;
  } catch {
    return null;
  }
}

export function extractYouTubeId(rawUrl: string | null | undefined): string | null {
  const url = parseSafeHttpsUrl(rawUrl);
  if (!url) return null;
  const host = url.hostname.toLowerCase().replace(/^www\./, '').replace(/^m\./, '');

  if (host === 'youtu.be') {
    const candidate = url.pathname.split('/').filter(Boolean)[0] ?? '';
    return YOUTUBE_ID_RE.test(candidate) ? candidate : null;
  }

  if (host === 'youtube.com' || host === 'youtube-nocookie.com') {
    const vParam = url.searchParams.get('v');
    if (vParam && YOUTUBE_ID_RE.test(vParam)) return vParam;

    const parts = url.pathname.split('/').filter(Boolean);
    if (
      parts.length >= 2 &&
      (parts[0] === 'embed' || parts[0] === 'shorts' || parts[0] === 'live')
    ) {
      const candidate = parts[1];
      return YOUTUBE_ID_RE.test(candidate) ? candidate : null;
    }
  }

  return null;
}

export function extractGoogleDriveFileId(rawUrl: string | null | undefined): string | null {
  const url = parseSafeHttpsUrl(rawUrl);
  if (!url) return null;
  const host = url.hostname.toLowerCase();

  if (host !== 'drive.google.com' && host !== 'docs.google.com') {
    return null;
  }

  // Các dạng: /file/d/{id}/view, /document/d/{id}/edit, /presentation/d/{id}/edit, /spreadsheets/d/{id}/edit
  const match = url.pathname.match(/\/d\/([A-Za-z0-9_-]{10,120})(?:\/|$)/);
  if (match && DRIVE_ID_RE.test(match[1])) {
    return match[1];
  }

  // Dạng: open?id={id} hoặc uc?id={id}
  const idParam = url.searchParams.get('id');
  if (idParam && DRIVE_ID_RE.test(idParam)) {
    return idParam;
  }

  return null;
}

export function normalizeCanvaEmbedUrl(rawUrl: string | null | undefined): string | null {
  const url = parseSafeHttpsUrl(rawUrl);
  if (!url) return null;
  const host = url.hostname.toLowerCase().replace(/^www\./, '');
  if (host !== 'canva.com' && !host.endsWith('.canva.com')) {
    return null;
  }
  if (!url.pathname.includes('/design/')) {
    return null;
  }
  if (!url.searchParams.has('embed')) {
    url.searchParams.set('embed', '');
  }
  return url.toString();
}

export function parseEmbedUrl(rawUrl: string | null | undefined): ParsedEmbed {
  const safeUrl = parseSafeHttpsUrl(rawUrl);
  if (!safeUrl) {
    return {
      kind: 'unknown',
      embedUrl: null,
      openUrl: null,
      thumbnailUrl: null,
      id: null,
      isValidHttps: false,
    };
  }

  const ytId = extractYouTubeId(safeUrl.toString());
  if (ytId) {
    return {
      kind: 'youtube',
      embedUrl: `https://www.youtube-nocookie.com/embed/${ytId}`,
      openUrl: `https://www.youtube.com/watch?v=${ytId}`,
      thumbnailUrl: `https://img.youtube.com/vi/${ytId}/hqdefault.jpg`,
      id: ytId,
      isValidHttps: true,
    };
  }

  const driveId = extractGoogleDriveFileId(safeUrl.toString());
  if (driveId) {
    return {
      kind: 'drive',
      embedUrl: `https://drive.google.com/file/d/${driveId}/preview`,
      openUrl: safeUrl.toString(),
      thumbnailUrl: null,
      id: driveId,
      isValidHttps: true,
    };
  }

  const canvaUrl = normalizeCanvaEmbedUrl(safeUrl.toString());
  if (canvaUrl) {
    return {
      kind: 'canva',
      embedUrl: canvaUrl,
      openUrl: safeUrl.toString(),
      thumbnailUrl: null,
      id: null,
      isValidHttps: true,
    };
  }

  return {
    kind: 'unknown',
    embedUrl: null,
    openUrl: safeUrl.toString(),
    thumbnailUrl: null,
    id: null,
    isValidHttps: true,
  };
}

export function isSafeImageSrc(rawUrl: string | null | undefined): boolean {
  if (!rawUrl) return false;
  const trimmed = rawUrl.trim();
  if (!trimmed) return false;
  if (trimmed.startsWith('/') && !trimmed.startsWith('//')) return true;
  return parseSafeHttpsUrl(trimmed) !== null;
}
