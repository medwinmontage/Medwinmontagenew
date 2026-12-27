import Link from 'next/link';
import Icon from './Icon';
import BookButton from './BookButton';
import type { BookPreset } from './ModalContext';
import type { ServiceCard } from '@/lib/siteData';

/** Services as an index: names you can scan, each leading to its own page. */
export function ServiceRows({ items, notes }: { items: ServiceCard[]; notes?: Record<string, string> }) {
  return (
    <ul className="grid md:grid-cols-2 md:gap-x-14 border-b border-line-strong md:border-b-0">
      {items.map((s) => (
        <li key={s.name}>
          {s.slug ? (
            <Link href={`/services/${s.slug}`} className="row-link">
              <span><span className="name block">{s.name}</span><span className="block text-[15px] text-muted mt-1.5 max-w-[46ch]">{notes?.[s.slug] ?? s.short}</span></span>
              <Icon name="arrow-up-right" />
            </Link>
          ) : (
            <BookButton preset={{ mode: 'service', service: s.pick }} className="row-link w-full text-left">
              <span><span className="name block">{s.name}</span><span className="block text-[15px] text-muted mt-1.5 max-w-[46ch]">{s.short}</span></span>
              <Icon name="plus" />
            </BookButton>
          )}
        </li>
      ))}
    </ul>
  );
}

export function Questions({ items, title = 'Questions people ask' }: { items: { question: string; answer: string }[]; title?: string }) {
  if (items.length === 0) return null;
  return (
    <section id="faq" className="section">
      <div className="container-x grid lg:grid-cols-[minmax(0,.7fr)_minmax(0,1.3fr)] gap-8 lg:gap-16">
        <h2 className="h-section max-w-[12ch]">{title}</h2>
        <div>
          {items.map((f) => (
            <details key={f.question} className="qa">
              <summary>{f.question}<Icon name="plus" /></summary>
              <p>{f.answer}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

/** The orange panel. One tap on a choice opens the form with that answer already given. */
export function BookBand({ eventTypes, services }: { eventTypes: string[]; services: string[] }) {
  return (
    <section id="book" className="book-band overflow-hidden" aria-labelledby="book-title">
      <h2 id="book-title" className="sr-only">Book an event or a service</h2>
      <div className="book-split container-x grid lg:grid-cols-2">
        <div className="py-14 lg:py-24 lg:pr-28">
          <h3 className="font-display font-bold text-4xl sm:text-5xl tracking-[-0.035em]">Book an event</h3>
          <p className="mt-4 text-[17px] font-medium max-w-[36ch]">Tap yours, then add the date and place.</p>
          <div className="flex flex-wrap gap-2 mt-7">
            {eventTypes.slice(0, 7).map((t) => <BookButton key={t} preset={{ mode: 'event', eventType: t }} className="pick">{t}</BookButton>)}
            <BookButton preset={{ mode: 'event' }} className="pick !bg-black !text-white">All events</BookButton>
          </div>
        </div>
        <div className="py-14 lg:py-24 lg:pl-28 border-t-[6px] border-black lg:border-0">
          <h3 className="font-display font-bold text-4xl sm:text-5xl tracking-[-0.035em]">Book a service</h3>
          <p className="mt-4 text-[17px] font-medium max-w-[36ch]">Tap what you need, then tell us who to call.</p>
          <div className="flex flex-wrap gap-2 mt-7">
            {services.map((t) => <BookButton key={t} preset={{ mode: 'service', service: t }} className="pick">{t}</BookButton>)}
          </div>
        </div>
      </div>
    </section>
  );
}

/** Closing call to action on inner pages. */
export function BookStrip({ title, text, preset, whatsapp }: { title: string; text: string; preset?: BookPreset; whatsapp?: string | null }) {
  return (
    <section className="book-band">
      <div className="container-x py-14 md:py-16 grid md:grid-cols-[1fr_auto] gap-7 items-center">
        <div>
          <h2 className="font-display font-bold text-3xl sm:text-4xl tracking-[-0.03em] max-w-[22ch]">{title}</h2>
          <p className="mt-3 text-[17px] font-medium max-w-[52ch]">{text}</p>
        </div>
        <div className="flex flex-wrap gap-3">
          <BookButton preset={preset} className="btn btn-lg !bg-black !text-white">Book now</BookButton>
          {whatsapp && <a href={whatsapp} target="_blank" rel="noopener noreferrer" className="btn btn-lg !border-black/60 hover:!border-black !text-black">Ask on WhatsApp</a>}
        </div>
      </div>
    </section>
  );
}

export function LinkList({ items }: { items: { href: string; name: string; text: string }[] }) {
  return (
    <ul className="grid md:grid-cols-2 md:gap-x-14 border-b border-line-strong md:border-b-0">
      {items.map((s) => (
        <li key={s.href}>
          <Link href={s.href} className="row-link">
            <span><span className="name block">{s.name}</span><span className="block text-[15px] text-muted mt-1.5 max-w-[46ch]">{s.text}</span></span>
            <Icon name="arrow-up-right" />
          </Link>
        </li>
      ))}
    </ul>
  );
}
