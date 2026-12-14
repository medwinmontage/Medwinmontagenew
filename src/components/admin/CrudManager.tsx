'use client';
import { useEffect, useState } from 'react';
import Icon from '@/components/site/Icon';
import { prepareImage, capturePoster } from '@/lib/clientImage';
import { uploadVideoFile } from '@/lib/videoUpload';
import { parseVideoUrl } from '@/lib/media';

type Field = { key: string; label: string; type: 'text' | 'textarea' | 'list' | 'checkbox' | 'select' | 'video' | 'image'; options?: readonly string[]; uploadOnly?: boolean };

export default function CrudManager({ collection, label, fields, titleField }: {
  collection: string; label: string; fields: readonly Field[]; titleField: string;
}) {
  const [items, setItems] = useState<any[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState('');

  async function load() {
    setLoading(true);
    const res = await fetch(`/api/crud/${collection}`);
    setItems(await res.json());
    setLoading(false);
  }
  useEffect(() => { load(); }, [collection]);

  async function addNew() {
    const blank: any = {};
    fields.forEach((f) => { blank[f.key] = f.type === 'list' ? [] : f.type === 'checkbox' ? false : f.type === 'select' ? f.options?.[0] : ''; });
    blank.enabled = true;
    const res = await fetch(`/api/crud/${collection}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(blank) });
    const created = await res.json().catch(() => ({}));
    if (!res.ok || !created.id) { setNotice(created.error || 'Could not add that. Please try again.'); return; }
    setNotice('');
    await load();
    setEditingId(created.id);
  }
  async function toggleEnabled(item: any) {
    await fetch(`/api/crud/${collection}/${item.id}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ enabled: !item.enabled }) });
    load();
  }
  async function move(item: any, dir: -1 | 1) {
    const idx = items.findIndex((i) => i.id === item.id);
    const swapIdx = idx + dir;
    if (swapIdx < 0 || swapIdx >= items.length) return;
    const other = items[swapIdx];
    await Promise.all([
      fetch(`/api/crud/${collection}/${item.id}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ order: other.order }) }),
      fetch(`/api/crud/${collection}/${other.id}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ order: item.order }) }),
    ]);
    load();
  }
  async function remove(id: string) {
    await fetch(`/api/crud/${collection}/${id}`, { method: 'DELETE' });
    load();
  }
  async function save(id: string, data: Record<string, any>): Promise<string> {
    const res = await fetch(`/api/crud/${collection}/${id}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) }).catch(() => null);
    if (!res?.ok) return (await res?.json().catch(() => ({})))?.error || 'Could not save. Please try again.';
    setEditingId(null);
    load();
    return '';
  }

  if (loading) return <p className="text-sm text-muted" role="status">Loading…</p>;

  return (
    <div>
      <div className="flex justify-between items-center gap-3 flex-wrap mb-6">
        <h2 className="font-display font-extrabold text-2xl sm:text-3xl">{label}</h2>
        <button onClick={addNew} className="btn btn-primary"><Icon name="plus" /> Add</button>
      </div>
      {notice && <p className="form-error mb-4" role="alert">{notice}</p>}
      {items.length === 0 ? (
        <p className="empty">No {label.toLowerCase()} yet. Add one to show this on the site.</p>
      ) : (
        <div className="flex flex-col gap-3">
          {items.map((item, idx) => (
            <div key={item.id} className={`card p-4 transition-colors ${editingId === item.id ? '!border-accent/60' : ''}`}>
              <div className="flex justify-between items-center gap-3 flex-wrap">
                <span className="font-bold text-[14.5px]">{item[titleField] || '(untitled)'}</span>
                <div className="flex gap-1.5 flex-wrap items-center">
                  <button type="button" role="switch" aria-checked={item.enabled} aria-label="Show on site" title="Show on site" onClick={() => toggleEnabled(item)} className="switch" />
                  <button onClick={() => move(item, -1)} disabled={idx === 0} aria-label="Move up" title="Move up" className="btn btn-ghost btn-sm"><Icon name="arrow-up" /></button>
                  <button onClick={() => move(item, 1)} disabled={idx === items.length - 1} aria-label="Move down" title="Move down" className="btn btn-ghost btn-sm"><Icon name="arrow-down" /></button>
                  <button onClick={() => setEditingId(editingId === item.id ? null : item.id)} className="btn btn-ghost btn-sm">{editingId === item.id ? 'Close' : 'Edit'}</button>
                  <button onClick={() => remove(item.id)} className="btn btn-ghost btn-sm">Delete</button>
                </div>
              </div>
              {editingId === item.id && <EditForm item={item} fields={fields} onSave={(data) => save(item.id, data)} />}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function EditForm({ item, fields, onSave }: { item: any; fields: readonly Field[]; onSave: (data: any) => Promise<string> | string | void }) {
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [draft, setDraft] = useState<any>(() => {
    const d: any = {};
    fields.forEach((f) => { d[f.key] = f.type === 'list' ? (item[f.key] || []).join(', ') : item[f.key]; });
    return d;
  });

  async function submit() {
    if (busy) return;
    const data: any = {};
    fields.forEach((f) => {
      if (f.type === 'list') data[f.key] = String(draft[f.key] || '').split(',').map((s: string) => s.trim()).filter(Boolean);
      else data[f.key] = draft[f.key];
    });
    setBusy(true); setError('');
    const problem = await onSave(data);
    setBusy(false);
    if (problem) setError(problem);
  }

  return (
    <div className="mt-4 pt-4 border-t border-dashed border-line flex flex-col gap-3">
      {fields.map((f) => {
        const Wrap = f.type === 'video' || f.type === 'image' ? 'div' : 'label'; // these contain their own buttons/labels
        return (
        <Wrap key={f.key} className="field">
          <span className="label">{f.label}</span>
          {f.type === 'textarea' || f.type === 'list' ? (
            <textarea className="input" value={draft[f.key] || ''} onChange={(e) => setDraft((d: any) => ({ ...d, [f.key]: e.target.value }))} />
          ) : f.type === 'checkbox' ? (
            <input type="checkbox" checked={!!draft[f.key]} onChange={(e) => setDraft((d: any) => ({ ...d, [f.key]: e.target.checked }))} />
          ) : f.type === 'video' || f.type === 'image' ? (
            <MediaInput kind={f.type} uploadOnly={f.uploadOnly} value={draft[f.key] || ''} onChange={(v) => setDraft((d: any) => ({ ...d, [f.key]: v }))} onPoster={f.type === 'video' ? (url) => setDraft((d: any) => (d.thumbnailUrl ? d : { ...d, thumbnailUrl: url })) : undefined} />
          ) : f.type === 'select' ? (
            <select className="input" value={draft[f.key] || ''} onChange={(e) => setDraft((d: any) => ({ ...d, [f.key]: e.target.value }))}>
              {f.options?.map((o) => <option key={o} value={o}>{o}</option>)}
            </select>
          ) : (
            <input className="input" value={draft[f.key] || ''} onChange={(e) => setDraft((d: any) => ({ ...d, [f.key]: e.target.value }))} />
          )}
        </Wrap>
        );
      })}
      {error && <p className="form-error" role="alert">{error}</p>}
      <button onClick={submit} disabled={busy} className="btn btn-primary w-fit">{busy ? 'Saving…' : 'Save changes'}</button>
    </div>
  );
}

async function uploadImageFile(file: File): Promise<string> {
  const fd = new FormData(); fd.append('file', await prepareImage(file)); fd.append('folder', 'posters');
  const res = await fetch('/api/upload', { method: 'POST', body: fd }).catch(() => null);
  const d = await res?.json().catch(() => ({}));
  if (!res?.ok) throw new Error(d?.error || 'The image could not be uploaded.');
  return d.url as string;
}

/** A link box with an "Upload from my device" button (video or image) and a plain-words status. */
// Big files make the page slow on phones and use up the storage plan's monthly download allowance
// (every visitor who scrolls past downloads the video). Warn, don't block.
const VIDEO_WARN_MB = 15;
function fileLabel(url: string): string {
  const last = url.split(/[?#]/)[0].split('/').pop() || '';
  try { return decodeURIComponent(last) || 'Uploaded video'; } catch { return last || 'Uploaded video'; }
}

function MediaInput({ kind, value, onChange, onPoster, uploadOnly = false }: { kind: 'video' | 'image'; value: string; onChange: (v: string) => void; onPoster?: (url: string) => void; uploadOnly?: boolean }) {
  const [busy, setBusy] = useState('');
  const [err, setErr] = useState('');
  const [sizeNote, setSizeNote] = useState('');
  const parsed = kind === 'video' ? parseVideoUrl(value) : null;
  const notUploaded = uploadOnly && kind === 'video' && !!value && parsed?.kind !== 'file';

  async function pick(file: File | undefined) {
    if (!file) return;
    setErr('');
    try {
      if (kind === 'video') {
        const mb = file.size / (1024 * 1024);
        setSizeNote(mb > VIDEO_WARN_MB
          ? `This video is ${mb.toFixed(0)} MB. For a fast page, export short clips at 720p (10–20 seconds, under ${VIDEO_WARN_MB} MB) — in CapCut: Export → 720p, 30 fps, "Recommended" bitrate.`
          : '');
        setBusy('Uploading video… this can take a minute for large files.');
        const [url, poster] = await Promise.all([uploadVideoFile(file), capturePoster(file)]);
        onChange(url);
        if (poster && onPoster) { try { onPoster(await uploadImageFile(poster)); } catch { /* the thumbnail is optional */ } }
      } else {
        setBusy('Uploading image…');
        onChange(await uploadImageFile(file));
      }
    } catch (e) {
      setErr(e instanceof Error ? e.message : 'The upload failed. Please try again.');
    } finally {
      setBusy('');
    }
  }

  return (
    <div className="flex flex-col gap-2">
      <div className="flex gap-2 flex-wrap items-center">
        {uploadOnly
          ? <span className="text-sm text-muted flex-1 min-w-[12rem] truncate" data-testid="media-filename">{value ? (notUploaded ? 'A link (not an uploaded file)' : fileLabel(value)) : 'No video yet'}</span>
          : <input className="input flex-1 min-w-[12rem]" value={value} placeholder="https://…" onChange={(e) => onChange(e.target.value)} />}
        <label className={`btn btn-secondary btn-sm cursor-pointer ${busy ? 'opacity-60 pointer-events-none' : ''}`}>
          Upload from my device
          <input type="file" className="sr-only" accept={kind === 'video' ? 'video/mp4,video/webm,video/quicktime,.mp4,.webm,.mov' : 'image/*'} onChange={(e) => { pick(e.target.files?.[0]); e.target.value = ''; }} />
        </label>
        {value && <button type="button" className="btn btn-ghost btn-sm" onClick={() => onChange('')}>Remove</button>}
      </div>
      {busy && <p className="text-xs text-muted" role="status">{busy}</p>}
      {err && <p className="form-error" role="alert">{err}</p>}
      {sizeNote && !err && <p className="text-xs text-muted" role="status" data-testid="video-size-note">⚠ {sizeNote}</p>}
      {notUploaded && !busy && <p className="text-xs text-muted" role="status">⚠ This project still uses a YouTube / Vimeo / web link. Press &ldquo;Upload from my device&rdquo; to replace it with your own video file.</p>}
      {kind === 'video' && value && !busy && !notUploaded && (parsed
        ? <p className="text-xs text-muted">✓ This video will play automatically (muted, looping) on the card.</p>
        : <p className="text-xs text-muted" role="status">⚠ This link cannot play on the card (Google Drive, Instagram and similar pages cannot autoplay). Upload the video file instead, or use a YouTube, Vimeo or direct .mp4 link.</p>)}
      {kind === 'image' && value && !busy && <img src={value} alt="" className="h-20 w-auto rounded-lg border border-line object-cover self-start" />}
    </div>
  );
}
