// Browser-only: sends a video from the admin's own phone or laptop straight to storage.
import { MAX_VIDEO_MB, VIDEO_TYPES, VideoExt } from './media';

/** Judged by the file's first bytes, not its name. */
async function sniffVideo(file: File): Promise<VideoExt | null> {
  const head = new Uint8Array(await file.slice(0, 12).arrayBuffer());
  const ascii = (a: number, b: number) => String.fromCharCode(...Array.from(head.slice(a, b)));
  if (head.length >= 12 && ascii(4, 8) === 'ftyp') return ascii(8, 12) === 'qt  ' ? 'mov' : 'mp4';
  if (head[0] === 0x1a && head[1] === 0x45 && head[2] === 0xdf && head[3] === 0xa3) return 'webm';
  return null;
}

type Signed = { mode: 'direct'; uploadUrl: string; publicUrl: string } | { mode: 'local' };

function send(method: string, url: string, body: FormData, onProgress: (percent: number) => void, signal: AbortSignal, headers: Record<string, string> = {}) {
  return new Promise<{ ok: boolean; body: string }>((resolve, reject) => {
    const xhr = new XMLHttpRequest(); // fetch cannot report upload progress
    xhr.open(method, url);
    Object.entries(headers).forEach(([k, v]) => xhr.setRequestHeader(k, v));
    xhr.upload.onprogress = (e) => { if (e.lengthComputable) onProgress(Math.min(99, Math.round((e.loaded / e.total) * 100))); };
    xhr.onload = () => resolve({ ok: xhr.status >= 200 && xhr.status < 300, body: xhr.responseText });
    xhr.onerror = () => reject(new Error('The upload stopped. Check your internet connection and try again.'));
    xhr.onabort = () => reject(new DOMException('Upload cancelled', 'AbortError'));
    signal.addEventListener('abort', () => xhr.abort(), { once: true });
    xhr.send(body);
  });
}

/** Uploads the file and returns its public address. Errors carry a message fit to show the admin. */
export async function uploadVideoFile(file: File, onProgress: (percent: number) => void, signal: AbortSignal): Promise<string> {
  const ext = await sniffVideo(file);
  if (!ext) throw new Error('Choose an MP4, MOV or WebM video.');
  if (file.size > MAX_VIDEO_MB * 1048576) {
    throw new Error(`This video is ${(file.size / 1048576).toFixed(0)} MB. The limit is ${MAX_VIDEO_MB} MB, so export a shorter or lighter version, or put it on YouTube and paste the link.`);
  }
  const res = await fetch('/api/upload/video/sign', {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ext, size: file.size }), signal,
  });
  const signed = (await res.json().catch(() => null)) as (Signed & { error?: string }) | null;
  if (!res.ok || !signed) throw new Error(signed?.error || 'The upload could not start. Try again.');

  const fd = new FormData();
  if (signed.mode === 'local') {
    fd.append('file', file);
    const out = await send('POST', '/api/upload/video', fd, onProgress, signal);
    const data = JSON.parse(out.body || '{}') as { url?: string; error?: string };
    if (!out.ok || !data.url) throw new Error(data.error || 'The upload failed. Try again.');
    onProgress(100);
    return data.url;
  }
  // Same request supabase-js makes for uploadToSignedUrl, sent by hand so progress can be shown.
  fd.append('cacheControl', '31536000');
  fd.append('', new File([file], `video.${ext}`, { type: VIDEO_TYPES[ext] }));
  const anon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  const out = await send('PUT', signed.uploadUrl, fd, onProgress, signal, anon ? { apikey: anon } : {});
  if (!out.ok) { console.error('Video upload refused', out.body); throw new Error('Storage refused the video. Check that it is an MP4, MOV or WebM under 50 MB.'); }
  onProgress(100);
  return signed.publicUrl;
}
