import Link from 'next/link';
import Icon from './Icon';
import BookButton from './BookButton';
import Faq from './Faq';
import type { BookPreset } from './ModalContext';
import type { ServiceCard } from '@/lib/siteData';

const cta = 'text-[13px] font-bold text-accent-ink inline-flex items-center gap-1.5 mt-1';

/** Service cards for the inner pages. The card opens the service's page. */
export function ServiceCards({ items, notes }: { items: ServiceCard[]; notes?: Record<string, string> }) {
  return (
    <ul className={`grid grid-cols-1 sm:grid-cols-2 gap-5 ${items.length === 4 ? 'lg:grid-cols-4' : 'lg:grid-cols-3'}`}>
      {items.map((s) => {
        const body = (
          <>
            <span className="icon-tile"><Icon name={s.icon} /></span>
            <h3 className="font-display font-bold text-lg">{s.name}</h3>
            <p className="text-sm text-muted flex-1">{(s.slug && notes?.[s.slug]) || s.short}</p>
            <span className={cta}>{s.slug ? 'See details' : 'Book'} <Icon name="arrow-right" className="w-4 h-4" /></span>
          </>
        );
        const look = 'card card-hover w-full h-full p-6 text-left flex flex-col gap-3.5';
        return <li key={s.name}>{s.slug ? <Link href={`/services/${s.slug}`} className={look}>{body}</Link> : <BookButton preset={{ mode: 'service', service: s.pick }} className={look}>{body}</BookButton>}</li>;
      })}
    </ul>
  );
}

export function LinkCards({ items }: { items: { href: string; name: string; text: string }[] }) {
  return (
    <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
      {items.map((s) => (
        <li key={s.href}>
          <Link href={s.href} className="card card-hover h-full p-6 flex flex-col gap-2">
            <h3 className="font-display font-bold text-lg">{s.name}</h3>
            <p className="text-sm text-muted flex-1">{s.text}</p>
            <span className={cta}>Open <Icon name="arrow-right" className="w-4 h-4" /></span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

/** Plain cards that explain something and do not link anywhere. */
export function InfoCards({ items }: { items: { name: string; text: string }[] }) {
  return (
    <ul className={`grid grid-cols-1 sm:grid-cols-2 gap-5 ${items.length % 3 === 0 ? 'lg:grid-cols-3' : items.length === 4 ? 'lg:grid-cols-4' : ''}`}>
      {items.map((x) => <li key={x.name} className="card p-6"><h3 className="font-display font-bold text-lg">{x.name}</h3><p className="text-sm text-muted mt-2">{x.text}</p></li>)}
    </ul>
  );
}

export function LinkChips({ items }: { items: { href: string; name: string }[] }) {
  return <ul className="flex flex-wrap gap-2">{items.map((l) => <li key={l.href}><Link href={l.href} className="chip inline-block !py-2.5">{l.name}</Link></li>)}</ul>;
}

export function Questions({ items }: { items: { question: string; answer: string }[] }) {
  return <Faq title="Questions people ask." items={items.map((f, i) => ({ id: `q${i}`, ...f }))} />;
}

/** Closing panel on inner pages, in the style of the "Join as Crew" panel. */
export function BookPanel({ title, text, preset, whatsapp }: { title: string; text: string; preset?: BookPreset; whatsapp?: string | null }) {
  return (
    <section className="section">
      <div className="container-x">
        <div className="relative overflow-hidden rounded-[24px] border border-line bg-[#0A0A0A] text-white px-6 py-10 sm:px-12 sm:py-14 shadow-lift">
          <div aria-hidden className="absolute inset-0" style={{ background: 'radial-gradient(70% 120% at 100% 0%, rgba(255,106,0,.32), transparent 60%), radial-gradient(60% 100% at 0% 100%, rgba(255,138,0,.14), transparent 60%)' }} />
          <div className="relative grid lg:grid-cols-[1fr_auto] gap-7 items-center">
            <div>
              <h2 className="font-display font-extrabold text-3xl sm:text-4xl">{title}</h2>
              <p className="text-[#C6C6C6] text-base md:text-[17px] leading-relaxed max-w-[54ch] mt-3">{text}</p>
            </div>
            <div className="flex flex-wrap gap-3">
              <BookButton preset={preset} className="btn btn-primary btn-cta btn-lg">Book now</BookButton>
              {whatsapp && <a href={whatsapp} target="_blank" rel="noopener noreferrer" className="btn btn-lg !border-white/30 !text-white hover:!border-accent">Ask on WhatsApp</a>}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
