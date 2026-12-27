import BookButton from './BookButton';
import { SilentLoop } from './PortfolioGrid';
import { MARK_LARGE } from '@/lib/brand';
import { parseVideoUrl, posterFor } from '@/lib/media';

// The stages of a job, laid out like tracks in an editing timeline: start %, width %, tone.
const LANES: [string, [number, number, '' | 'is-hot' | 'is-warm'][]][] = [
  ['Shoot', [[2, 24, 'is-warm'], [31, 13, '']]],
  ['Edit', [[17, 35, 'is-hot'], [57, 13, '']]],
  ['Design', [[39, 21, 'is-warm'], [65, 11, '']]],
  ['Website', [[49, 31, ''], [84, 13, 'is-warm']]],
  ['Promote', [[69, 28, 'is-hot']]],
];

/** The clapper closes once, then the monitor plays the newest portfolio video (or shows the mark until there is one). */
export default function Hero({ eyebrow, headline, sub, stats, reel }: {
  eyebrow: string; headline: string; sub: string; stats: { value: string; label: string }[]; reel?: { videoUrl?: string | null; thumbnailUrl?: string | null };
}) {
  const video = parseVideoUrl(reel?.videoUrl);
  const poster = posterFor(video, reel?.thumbnailUrl);
  return (
    <section id="home">
      <div className="container-x pt-10 pb-14 md:pt-16 md:pb-20 grid lg:grid-cols-[minmax(0,1.12fr)_minmax(0,.88fr)] gap-12 lg:gap-16 items-center">
        <div>
          <h1 className="font-display font-bold text-[2.55rem] sm:text-6xl lg:text-[4.2rem] leading-[1.02] tracking-[-0.045em]">{headline.replace(/\*/g, '')}</h1>
          <p className="text-[17px] md:text-lg text-ink-2 leading-relaxed max-w-[52ch] mt-6">{sub}</p>
          <div className="flex flex-col min-[420px]:flex-row flex-wrap gap-3 mt-8">
            <BookButton preset={{ mode: 'event' }} className="btn btn-primary btn-lg">Book an event</BookButton>
            <BookButton preset={{ mode: 'service' }} className="btn btn-secondary btn-lg">Book a service</BookButton>
          </div>
          {eyebrow && <p className="text-sm text-muted mt-6">{eyebrow}</p>}
        </div>
        <div className="monitor">
          <div className="clap clap-top" aria-hidden><div className="stripes" /></div>
          <div className="clap clap-bottom" aria-hidden><div className="stripes" /></div>
          <div className="monitor-screen">
            {video?.kind === 'file' ? <SilentLoop src={video.src} poster={poster} className="absolute inset-0 w-full h-full object-cover" />
              : poster ? <img src={poster} alt="" className="absolute inset-0 w-full h-full object-cover" />
                : <img src={MARK_LARGE} alt="" className="absolute inset-0 m-auto h-[66%] w-auto" />}
          </div>
          <div className="tl !mt-1" aria-hidden>
            {LANES.map(([name, clips]) => (
              <div key={name} className="tl-track">
                <span className="text-xs font-semibold text-muted">{name}</span>
                <div className="tl-lane">{clips.map(([left, width, tone], i) => <span key={i} className={`tl-clip ${tone}`} style={{ left: `${left}%`, width: `${width}%` }} />)}</div>
              </div>
            ))}
            <div className="tl-playhead" />
          </div>
        </div>
      </div>
      {stats.length > 0 && (
        <div className="border-y border-line-strong">
          <dl className="container-x grid grid-cols-2 lg:grid-cols-4">
            {stats.map((s, i) => (
              <div key={s.label} className={`py-5 flex flex-col sm:flex-row sm:flex-wrap sm:items-baseline gap-x-2.5 ${i % 2 ? 'pl-5' : ''} lg:pl-0`}>
                <dt className="order-2 text-sm text-muted">{s.label}</dt>
                <dd className="font-display font-bold text-2xl tracking-[-0.03em]">{s.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      )}
    </section>
  );
}
