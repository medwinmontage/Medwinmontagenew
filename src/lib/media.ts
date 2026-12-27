// Video links, shared by the browser and the server (no server-only imports).
//   file    – an .mp4 / .webm / .mov file uploaded in the admin panel, or any direct https link
//   youtube – played through the privacy-friendly youtube-nocookie.com embed
//   vimeo   – played through player.vimeo.com
// Ids are matched strictly because they are placed inside an iframe URL.

export type ParsedVideo =
  | { kind: 'file'; src: string }
  | { kind: 'youtube'; id: string }
  | { kind: 'vimeo'; id: string };

export type VideoExt = 'mp4' | 'webm' | 'mov';
export const VIDEO_TYPES: Record<VideoExt, string> = { mp4: 'video/mp4', webm: 'video/webm', mov: 'video/quicktime' };
export const MAX_VIDEO_MB = 50; // the most Supabase's free plan accepts for one file

const YT_ID = /^[A-Za-z0-9_-]{11}$/;
const VIMEO_ID = /^\d{5,12}$/;
const FILE_EXT = /\.(mp4|webm|mov|m4v)$/i;

export function parseVideoUrl(raw: string | null | undefined): ParsedVideo | null {
  const value = raw?.trim();
  if (!value) return null;
  if (value.startsWith('/uploads/')) return FILE_EXT.test(value) ? { kind: 'file', src: value } : null;

  let u: URL;
  try { u = new URL(value); } catch { return null; }
  if (u.protocol !== 'https:' && u.protocol !== 'http:') return null;
  const host = u.hostname.replace(/^(www|m)\./, '');
  const parts = u.pathname.split('/').filter(Boolean);

  if (host === 'youtube.com' || host === 'youtube-nocookie.com') {
    const id = u.searchParams.get('v') || (['embed', 'shorts', 'live', 'v'].includes(parts[0]) ? parts[1] : '');
    return id && YT_ID.test(id) ? { kind: 'youtube', id } : null;
  }
  if (host === 'youtu.be') return YT_ID.test(parts[0] || '') ? { kind: 'youtube', id: parts[0] } : null;
  if (host === 'vimeo.com' || host === 'player.vimeo.com') {
    const id = parts.find((p) => VIMEO_ID.test(p));
    return id ? { kind: 'vimeo', id } : null;
  }
  // Any other host: only a direct https link to a video file.
  return u.protocol === 'https:' && FILE_EXT.test(u.pathname) ? { kind: 'file', src: u.toString() } : null;
}

/** The player shown after a visitor taps a video: sound on, with controls. */
export function playerUrl(v: ParsedVideo): string | null {
  if (v.kind === 'youtube') return `https://www.youtube-nocookie.com/embed/${v.id}?autoplay=1&playsinline=1&rel=0`;
  if (v.kind === 'vimeo') return `https://player.vimeo.com/video/${v.id}?autoplay=1&playsinline=1`;
  return null;
}

/** The still picture for a video: the one saved with it, or YouTube's own. */
export function posterFor(v: ParsedVideo | null, saved?: string | null): string {
  return saved || (v?.kind === 'youtube' ? `https://i.ytimg.com/vi/${v.id}/hqdefault.jpg` : '');
}
