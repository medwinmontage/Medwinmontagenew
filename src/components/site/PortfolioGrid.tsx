'use client';
import { useEffect, useRef, useState } from 'react';
import Icon from './Icon';
import Modal from '@/components/ui/Modal';
import { parseVideoUrl, ParsedVideo, playerUrl, posterFor } from '@/lib/media';

export type Work = { id: string; category: string; tag: string; title: string; client?: string | null; completedAt?: string | null; videoUrl?: string | null; thumbnailUrl?: string | null };

// Backdrops for items without a picture: black with an orange light from a different corner each time.
const BACKDROPS = [
  'radial-gradient(120% 90% at 0% 0%, rgba(255,106,0,.34), transparent 60%), #0A0A0A',
  'radial-gradient(110% 90% at 100% 10%, rgba(255,138,0,.26), transparent 62%), #111111',
  'radial-gradient(120% 90% at 100% 100%, rgba(255,106,0,.30), transparent 60%), #151515',
];

/** Plays silently while it is on screen. Never on Data Saver or "reduce motion". */
function SilentLoop({ src, poster, className }: { src: string; poster?: string; className?: string }) {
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
  if (frame) return <iframe src={frame} title={title} allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowFullScreen className="w-full aspect-video bg-black rounded-xl" />;
  if (video.kind !== 'file') return null;
  return <video src={video.src} poster={poster || undefined} controls autoPlay playsInline className="w-full max-h-[68dvh] bg-black rounded-xl" />;
}

/** The project cards. A tap opens the video here, with sound. */
export default function PortfolioGrid({ items, filters = true }: { items: Work[]; filters?: boolean }) {
  const [filter, setFilter] = useState('All');
  const [open, setOpen] = useState<Work | null>(null);
  const cats = Array.from(new Set(items.map((i) => i.category).filter(Boolean)));
  const visible = !cats.includes(filter) ? items : items.filter((i) => i.category === filter);
  const opened = parseVideoUrl(open?.videoUrl);

  return (
    <>
      {filters && cats.length > 1 && (
        <div className="flex flex-wrap gap-2 mb-8" role="group" aria-label="Filter projects by category">
          {['All', ...cats].map((c) => <button key={c} type="button" onClick={() => setFilter(c)} aria-pressed={filter === c} className="chip">{c}</button>)}
        </div>
      )}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {visible.map((p, i) => {
          const video = parseVideoUrl(p.videoUrl);
          const poster = posterFor(video, p.thumbnailUrl);
          return (
            <button key={p.id} type="button" onClick={() => setOpen(p)} aria-label={`${video ? 'Play' : 'View'}: ${p.title}`} className="work-card group card card-hover relative block w-full text-left aspect-[16/11] sm:aspect-[4/5] overflow-hidden">
              {video?.kind === 'file'
                ? <SilentLoop src={video.src} poster={poster} className="absolute inset-0 w-full h-full object-cover" />
                : poster ? <img src={poster} alt="" loading="lazy" decoding="async" className="img-zoom absolute inset-0 w-full h-full object-cover" />
                  : <span className="img-zoom absolute inset-0" style={{ background: BACKDROPS[i % BACKDROPS.length] }} />}
              {video && (
                <span className="absolute top-4 right-4 w-11 h-11 rounded-full bg-black/55 border border-white/20 text-white flex items-center justify-center transition-colors duration-300 group-hover:bg-accent group-hover:text-on-accent group-hover:border-accent">
                  <Icon name="play" className="w-4 h-4 translate-x-px" />
                </span>
              )}
              <span className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent flex flex-col justify-end p-5">
                <span className="text-xs font-bold text-[#FFB347] mb-1.5">{p.tag || p.category}</span>
                <span className="font-display font-bold text-white text-xl leading-tight">{p.title}</span>
                {p.client && <span className="text-xs text-[#C6C6C6] mt-1.5">{p.client}{p.completedAt ? `, ${p.completedAt}` : ''}</span>}
              </span>
            </button>
          );
        })}
      </div>
      <Modal open={!!open} onClose={() => setOpen(null)} title={open?.title} size="xl">
        {open && (
          <div>
            {opened ? <Player video={opened} poster={posterFor(opened, open.thumbnailUrl)} title={open.title} /> : open.thumbnailUrl ? <img src={open.thumbnailUrl} alt={open.title} className="w-full max-h-[68dvh] object-contain bg-black rounded-xl" /> : null}
            <p className="text-sm text-muted mt-4">{[open.category, open.client, open.completedAt].filter(Boolean).join(', ')}</p>
          </div>
        )}
      </Modal>
    </>
  );
}
