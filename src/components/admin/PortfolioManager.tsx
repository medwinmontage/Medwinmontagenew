'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import Icon from '@/components/site/Icon';
import { Field, FormError } from '@/components/ui/Field';
import { capturePoster, prepareImage } from '@/lib/clientImage';
import { uploadVideoFile } from '@/lib/videoUpload';
import { MAX_VIDEO_MB, parseVideoUrl, posterFor } from '@/lib/media';

type Item = {
  id: string; title: string; category: string; tag: string; client: string | null; completedAt: string | null;
  videoUrl: string | null; thumbnailUrl: string | null; enabled: boolean; order: number;
};
type Draft = { title: string; category: string; tag: string; client: string; completedAt: string; videoUrl: string; thumbnailUrl: string; enabled: boolean };
const EMPTY: Draft = { title: '', category: '', tag: '', client: '', completedAt: '', videoUrl: '', thumbnailUrl: '', enabled: true };
const CATEGORIES = ['Reels', 'Weddings', 'Events', 'Restaurants', 'Jewellery', 'Real estate', 'Schools', 'Product ads', 'AI videos', 'Posters', 'Websites', 'Branding'];

const json = (method: string, body: unknown) => ({ method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });

async function uploadImage(file: File): Promise<string> {
  const fd = new FormData();
  fd.append('file', await prepareImage(file));
  fd.append('folder', 'posters');
  const res = await fetch('/api/upload', { method: 'POST', body: fd });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || 'The picture could not be uploaded. Try again.');
  return data.url as string;
}

export default function PortfolioManager() {
  const [items, setItems] = useState<Item[] | null>(null);
  const [error, setError] = useState('');
  const [editing, setEditing] = useState<string | null>(null); // 'new' or an item id
  const [confirming, setConfirming] = useState<string | null>(null);

  const load = useCallback(async () => {
    const res = await fetch('/api/portfolio', { cache: 'no-store' }).catch(() => null);
    if (!res?.ok) { setError('The portfolio could not be loaded. Refresh the page.'); return; }
    setItems(await res.json());
  }, []);
  useEffect(() => { load(); }, [load]);

  async function patch(id: string, body: object) {
    setError('');
    const res = await fetch(`/api/portfolio/${id}`, json('PATCH', body)).catch(() => null);
    if (!res?.ok) setError((await res?.json().catch(() => null))?.error || 'The change was not saved. Try again.');
    await load();
  }
  async function move(index: number, dir: -1 | 1) {
    if (!items) return;
    const next = [...items];
    const j = index + dir;
    if (j < 0 || j >= next.length) return;
    [next[index], next[j]] = [next[j], next[index]];
    setItems(next);
    const results = await Promise.all(next.map((v, order) => (v.order === order ? null : fetch(`/api/portfolio/${v.id}`, json('PATCH', { order })).catch(() => null))));
    if (results.some((r) => r !== null && !r?.ok)) setError('The new order was not fully saved. Try again.');
    load();
  }
  async function remove(id: string) {
    setError(''); setConfirming(null);
    const res = await fetch(`/api/portfolio/${id}`, { method: 'DELETE' }).catch(() => null);
    if (!res?.ok) setError('The item was not deleted. Try again.');
    load();
  }

  const current = editing && editing !== 'new' ? items?.find((i) => i.id === editing) : undefined;

  return (
    <div>
      <div className="flex justify-between items-center gap-3 flex-wrap mb-2">
        <h2 className="font-display font-extrabold text-2xl sm:text-3xl">Portfolio</h2>
        {!editing && <button type="button" onClick={() => setEditing('new')} className="btn btn-primary"><Icon name="plus" /> Add video</button>}
      </div>
      <p className="text-sm text-muted max-w-[68ch] mb-6">
        Videos play silently on the site as visitors scroll, and open full size with sound when tapped. Each file can be up to {MAX_VIDEO_MB} MB; the free plan holds about 1 GB in total. For longer films, paste a YouTube link.
      </p>
      <FormError className="mb-4">{error}</FormError>

      {editing && (
        <Editor
          key={editing}
          item={current}
          onCancel={() => setEditing(null)}
          onSaved={() => { setEditing(null); load(); }}
        />
      )}

      {items === null ? <p className="text-sm text-muted" role="status">Loading…</p> : items.length === 0 && !editing ? (
        <p className="empty">No work here yet. Press “Add video” and choose a video from this device.</p>
      ) : (
        <ul className="flex flex-col gap-3">
          {items.map((item, i) => {
            const video = parseVideoUrl(item.videoUrl);
            const poster = posterFor(video, item.thumbnailUrl);
            return (
              <li key={item.id} className="card p-3 sm:p-4 flex flex-wrap items-center gap-4">
                <span className="w-28 aspect-video rounded-lg bg-black overflow-hidden flex items-center justify-center flex-shrink-0 text-white/60">
                  {poster ? <img src={poster} alt="" className="w-full h-full object-contain" /> : <Icon name="film" className="w-6 h-6" />}
                </span>
                <div className="min-w-0 flex-1 basis-44">
                  <h3 className="font-sans font-bold text-[15px] tracking-normal leading-snug break-words">{item.title || 'Untitled'}</h3>
                  <p className="text-xs text-muted mt-1">{[item.category, item.client].filter(Boolean).join(', ')}</p>
                  <p className={`text-xs font-bold mt-1 ${item.enabled ? 'text-[var(--ok)]' : 'text-muted'}`}>
                    {item.enabled ? 'Showing on the site' : 'Hidden'}{!video && !item.thumbnailUrl ? ', no video added' : ''}
                  </p>
                </div>
                {confirming === item.id ? (
                  <div className="flex flex-wrap items-center gap-2" role="group" aria-label={`Delete ${item.title}`}>
                    <span className="text-sm font-semibold">Delete this for good?</span>
                    <button type="button" className="btn btn-sm bg-[var(--bad)] text-white dark:text-black" onClick={() => remove(item.id)}>Delete</button>
                    <button type="button" className="btn btn-ghost btn-sm" onClick={() => setConfirming(null)}>Keep it</button>
                  </div>
                ) : (
                  <div className="flex flex-wrap items-center gap-1.5">
                    <button type="button" className="btn btn-ghost btn-sm" onClick={() => move(i, -1)} disabled={i === 0} aria-label={`Move ${item.title} up`}><Icon name="arrow-up" /></button>
                    <button type="button" className="btn btn-ghost btn-sm" onClick={() => move(i, 1)} disabled={i === items.length - 1} aria-label={`Move ${item.title} down`}><Icon name="arrow-down" /></button>
                    <button type="button" className="btn btn-ghost btn-sm" onClick={() => patch(item.id, { enabled: !item.enabled })}>{item.enabled ? 'Hide' : 'Show'}</button>
                    <button type="button" className="btn btn-ghost btn-sm" onClick={() => { setEditing(item.id); window.scrollTo({ top: 0, behavior: 'smooth' }); }}>Edit</button>
                    <button type="button" className="btn btn-ghost btn-sm" onClick={() => setConfirming(item.id)}>Delete</button>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

function Editor({ item, onCancel, onSaved }: { item?: Item; onCancel: () => void; onSaved: () => void }) {
  const [draft, setDraft] = useState<Draft>(() => (item ? {
    title: item.title, category: item.category, tag: item.tag, client: item.client || '', completedAt: item.completedAt || '',
    videoUrl: item.videoUrl || '', thumbnailUrl: item.thumbnailUrl || '', enabled: item.enabled,
  } : EMPTY));
  const isFile = (url: string) => parseVideoUrl(url)?.kind === 'file';
  const [source, setSource] = useState<'device' | 'link'>(draft.videoUrl && !isFile(draft.videoUrl) ? 'link' : 'device');
  const [progress, setProgress] = useState<number | null>(null);
  const [fileName, setFileName] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const abort = useRef<AbortController | null>(null);
  const fresh = useRef<string[]>([]); // files uploaded in this form, cleared again if it is not saved
  const set = <K extends keyof Draft>(k: K, v: Draft[K]) => setDraft((d) => ({ ...d, [k]: v }));

  function discard(keep: string[] = []) {
    const urls = fresh.current.filter((u) => !keep.includes(u));
    fresh.current = [];
    if (urls.length) fetch('/api/upload/video', { ...json('DELETE', { urls }), keepalive: true }).catch(() => {});
  }
  // Warn before leaving while a video is still going up.
  useEffect(() => {
    if (progress === null) return;
    const warn = (e: BeforeUnloadEvent) => { e.preventDefault(); e.returnValue = ''; };
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [progress]);
  useEffect(() => () => abort.current?.abort(), []);

  async function onVideo(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setError(''); setFileName(file.name); setProgress(0);
    abort.current = new AbortController();
    try {
      const url = await uploadVideoFile(file, setProgress, abort.current.signal);
      fresh.current.push(url);
      // The cover picture is a frame from the video. If the browser cannot read the file, it is simply skipped.
      const frame = await capturePoster(file);
      const cover = frame ? await uploadImage(frame).catch(() => '') : '';
      if (cover) fresh.current.push(cover);
      setDraft((d) => ({
        ...d, videoUrl: url, thumbnailUrl: cover,
        title: d.title || file.name.replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' ').trim(),
      }));
    } catch (err) {
      if (!(err instanceof DOMException && err.name === 'AbortError')) setError(err instanceof Error ? err.message : 'The upload failed. Try again.');
    } finally {
      setProgress(null); abort.current = null;
    }
  }
  async function onCover(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setBusy(true); setError('');
    try { const url = await uploadImage(file); fresh.current.push(url); set('thumbnailUrl', url); }
    catch (err) { setError(err instanceof Error ? err.message : 'The picture could not be uploaded.'); }
    finally { setBusy(false); }
  }
  async function save(e: React.FormEvent) {
    e.preventDefault();
    if (busy || progress !== null) return;
    if (!draft.videoUrl && !draft.thumbnailUrl) { setError('Add a video or a picture first.'); return; }
    if (draft.videoUrl && !parseVideoUrl(draft.videoUrl)) { setError('That link is not a YouTube or Vimeo video. Copy the link from the Share button and paste it here.'); return; }
    if (!draft.title.trim()) { setError('Add a title.'); return; }
    if (!draft.category.trim()) { setError('Add a category, for example Weddings.'); return; }
    setBusy(true); setError('');
    const res = await fetch(item ? `/api/portfolio/${item.id}` : '/api/portfolio', json(item ? 'PATCH' : 'POST', draft)).catch(() => null);
    setBusy(false);
    if (!res?.ok) { setError((await res?.json().catch(() => null))?.error || 'This was not saved. Check your connection and try again.'); return; }
    discard([draft.videoUrl, draft.thumbnailUrl]);
    onSaved();
  }
  function cancel() { abort.current?.abort(); discard(); onCancel(); }

  const video = parseVideoUrl(draft.videoUrl);
  const poster = posterFor(video, draft.thumbnailUrl);
  const tab = (id: 'device' | 'link', label: string) => (
    <button type="button" aria-pressed={source === id} onClick={() => { setSource(id); setError(''); }} className="chip">{label}</button>
  );

  return (
    <form noValidate onSubmit={save} className="card p-5 sm:p-6 mb-6 !border-accent/60">
      <h3 className="font-display font-bold text-lg mb-4">{item ? 'Edit this work' : 'Add video'}</h3>
      <div className="grid lg:grid-cols-[minmax(0,1fr)_minmax(0,320px)] gap-6">
        <div className="flex flex-col gap-4">
          <div className="flex flex-wrap gap-2" role="group" aria-label="Where is the video?">
            {tab('device', 'From this device')}{tab('link', 'YouTube or Vimeo link')}
          </div>

          {source === 'device' ? (
            progress !== null ? (
              <div className="rounded-[10px] border border-line-strong p-4">
                <div className="flex justify-between gap-3 text-sm font-semibold mb-2">
                  <span className="truncate">Uploading {fileName}</span><span className="tabular-nums">{progress}%</span>
                </div>
                <div className="h-2 rounded-full bg-line-strong overflow-hidden" role="progressbar" aria-valuenow={progress} aria-valuemin={0} aria-valuemax={100} aria-label="Upload progress">
                  <div className="h-full bg-accent transition-[width] duration-200" style={{ width: `${progress}%` }} />
                </div>
                <div className="flex justify-between items-center gap-3 mt-3">
                  <p className="text-xs text-muted">Keep this page open until it finishes.</p>
                  <button type="button" onClick={() => abort.current?.abort()} className="btn btn-ghost btn-sm">Stop upload</button>
                </div>
              </div>
            ) : (
              <label className="flex flex-col items-center gap-2 text-center rounded-[10px] border border-dashed border-line-strong hover:border-accent focus-within:border-accent p-6 cursor-pointer transition-colors">
                <Icon name="arrow-up" className="w-6 h-6 text-accent-ink" />
                <span className="font-bold text-sm">{isFile(draft.videoUrl) ? 'Replace the video' : 'Choose a video'}</span>
                <span className="text-xs text-muted">MP4, MOV or WebM, up to {MAX_VIDEO_MB} MB</span>
                <input type="file" accept="video/mp4,video/quicktime,video/webm,.mp4,.mov,.webm" className="sr-only" onChange={onVideo} />
              </label>
            )
          ) : (
            <Field label="Video link">
              <input className="input" inputMode="url" placeholder="https://youtu.be/…" value={isFile(draft.videoUrl) ? '' : draft.videoUrl} onChange={(e) => set('videoUrl', e.target.value)} />
            </Field>
          )}

          <Field label="Title *"><input className="input" maxLength={120} value={draft.title} onChange={(e) => set('title', e.target.value)} placeholder="Reception highlights, Thanjavur" /></Field>
          <div className="grid min-[460px]:grid-cols-2 gap-4">
            <Field label="Category *" hint="Visitors filter by this.">
              <input className="input" list="portfolio-categories" maxLength={60} value={draft.category} onChange={(e) => set('category', e.target.value)} placeholder="Weddings" />
            </Field>
            <datalist id="portfolio-categories">{CATEGORIES.map((c) => <option key={c} value={c} />)}</datalist>
            <Field label="Client (optional)"><input className="input" maxLength={120} value={draft.client} onChange={(e) => set('client', e.target.value)} /></Field>
          </div>
          <label className="flex items-center gap-2.5 text-sm font-semibold"><input type="checkbox" checked={draft.enabled} onChange={(e) => set('enabled', e.target.checked)} /> Show on the website</label>
        </div>

        <div className="flex flex-col gap-3">
          <div className="aspect-video rounded-[10px] bg-black overflow-hidden flex items-center justify-center text-sm text-white/60">
            {video?.kind === 'file' ? <video key={video.src} src={video.src} poster={poster || undefined} controls playsInline preload="metadata" className="w-full h-full object-contain" />
              : poster ? <img src={poster} alt="" className="w-full h-full object-contain" /> : 'Preview'}
          </div>
          <div className="flex flex-wrap gap-2">
            <label className={`btn btn-ghost btn-sm cursor-pointer focus-within:border-accent ${busy ? 'opacity-50' : ''}`}>
              {draft.thumbnailUrl ? 'Change cover picture' : 'Add cover picture'}
              <input type="file" accept="image/png,image/jpeg,image/webp" className="sr-only" onChange={onCover} disabled={busy} />
            </label>
            {draft.thumbnailUrl && <button type="button" className="btn btn-ghost btn-sm" onClick={() => set('thumbnailUrl', '')}>Remove cover</button>}
          </div>
          <p className="hint !mt-0">The cover shows before the video starts. It is taken from the video automatically.</p>
        </div>
      </div>
      <FormError className="mt-4">{error}</FormError>
      <div className="flex flex-wrap gap-3 mt-5">
        <button type="submit" disabled={busy || progress !== null} className="btn btn-primary">{busy ? 'Saving…' : item ? 'Save changes' : 'Add to portfolio'}</button>
        <button type="button" onClick={cancel} className="btn btn-ghost">Cancel</button>
      </div>
    </form>
  );
}
