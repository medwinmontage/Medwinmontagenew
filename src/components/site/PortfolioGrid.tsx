'use client';
import { useEffect, useRef, useState } from 'react';
import Icon from './Icon';
import Modal from '@/components/ui/Modal';
import { parseVideoUrl, ParsedVideo, playerUrl, posterFor } from '@/lib/media';

export type Work = { id: string; category: string; tag: string; title: string; client?: string | null; completedAt?: string | null; videoUrl?: string | null; thumbnailUrl?: string | null };

/** A silent loop that plays only while it is on screen, and never on Data Saver or "reduce motion". */
export function SilentLoop({ src, poster, className }: { src: string; poster?: string; className?: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  const [load, setLoad] = useState(false);
  useEffect(() => {
    const v = ref.current;
    const saving = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
    if (!v || saving || window.matchMedia('(prefers-reduced-motion: reduce)').matches || typeof IntersectionObserver === 'undefined') return;
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { setLoad(true); requestAnimationFrame(() => v.play().catch(() => {})); } else v.pause();
    }, { threshold: 0.4 });
    io.observe(v);
    return () => io.disconnect();
  }, []);
  // Without a saved cover, ask for the first frame so the card is not an empty black box.
  return <video ref={ref} src={load || !poster ? src : undefined} poster={poster || undefined} muted loop playsInline autoPlay={load} preload={poster ? 'none' : 'metadata'} tabIndex={-1} aria-hidden className={className} />;
}

function Player({ video, poster, title }: { video: ParsedVideo; poster: string; title: string }) {
  const frame = playerUrl(video);
  if (frame) return <iframe src={frame} title={title} allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowFullScreen className="w-full aspect-video bg-black" />;
  if (video.kind !== 'file') return null;
  return <video src={video.src} poster={poster || undefined} controls autoPlay playsInline className="w-full max-h-[68dvh] bg-black" />;
}

export default function PortfolioGrid({ items, filters = true }: { items: Work[]; filters?: boolean }) {
  const [filter, setFilter] = useState('All');
  const [open, setOpen] = useState<Work | null>(null);
  const cats = Array.from(new Set(items.map((i) => i.category).filter(Boolean)));
  const visible = filter === 'All' || !cats.includes(filter) ? items : items.filter((i) => i.category === filter);
  const opened = parseVideoUrl(open?.videoUrl);

  return (
    <>
      {filters && cats.length > 1 && (
        <div className="flex gap-2 mb-7 overflow-x-auto pb-2 -mx-5 px-5 sm:mx-0 sm:px-0 sm:flex-wrap" role="group" aria-label="Filter work by category">
          {['All', ...cats].map((c) => <button key={c} type="button" onClick={() => setFilter(c)} aria-pressed={filter === c} className="chip flex-shrink-0 !rounded-lg !min-h-[44px]">{c}</button>)}
        </div>
      )}
      <ul className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {visible.map((p, i) => {
          const video = parseVideoUrl(p.videoUrl);
          const poster = posterFor(video, p.thumbnailUrl);
          const wide = i % 7 === 0; // a larger one now and then keeps a long page from looking like a spreadsheet
          return (
            <li key={p.id} className={wide ? 'col-span-2 lg:row-span-2' : ''}>
              <button type="button" onClick={() => setOpen(p)} aria-label={`${video ? 'Play' : 'View'}: ${p.title}`} className={`work-card h-full ${wide ? 'aspect-[4/3] lg:aspect-auto' : 'aspect-[4/5]'}`}>
                {video?.kind === 'file'
                  ? <SilentLoop src={video.src} poster={poster} className="absolute inset-0 w-full h-full object-cover" />
                  : poster ? <img src={poster} alt="" loading="lazy" decoding="async" className="absolute inset-0 w-full h-full object-cover" /> : <span className="stripes absolute inset-0 opacity-30" aria-hidden />}
                {video && <span className="go"><Icon name="play" className="fill-current" /></span>}
                <span className="cap">
                  <span className={`block font-display font-semibold leading-tight ${wide ? 'text-xl sm:text-2xl' : 'text-[15px] sm:text-lg'}`}>{p.title}</span>
                  <span className="block text-[13px] text-white/75 mt-1">{p.client || p.category}</span>
                </span>
              </button>
            </li>
          );
        })}
      </ul>
      <Modal open={!!open} onClose={() => setOpen(null)} title={open?.title} size="xl">
        {open && (
          <div>
            {opened ? <Player video={opened} poster={posterFor(opened, open.thumbnailUrl)} title={open.title} /> : open.thumbnailUrl ? <img src={open.thumbnailUrl} alt={open.title} className="w-full max-h-[68dvh] object-contain bg-black" /> : null}
            <p className="text-sm text-muted mt-4">{[open.category, open.client, open.completedAt].filter(Boolean).join(', ')}</p>
          </div>
        )}
      </Modal>
    </>
  );
}
