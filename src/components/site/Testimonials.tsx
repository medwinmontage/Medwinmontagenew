'use client';
import { useState } from 'react';
import Icon from './Icon';

type T = { id: string; quote: string; name: string; role: string; rating?: number };
const LONG = 240;

function Quote({ t }: { t: T }) {
  const [open, setOpen] = useState(false);
  const long = t.quote.length > LONG;
  return (
    <figure className="break-inside-avoid py-6 border-t border-line-strong">
      {/* Stars only where the customer actually gave a rating. */}
      {t.rating ? (
        <div className="flex gap-0.5 mb-3 text-accent" role="img" aria-label={`Rated ${t.rating} out of 5`}>
          {[1, 2, 3, 4, 5].map((n) => <Icon key={n} name="star" className={`w-4 h-4 ${n <= t.rating! ? 'fill-current' : 'opacity-40'}`} />)}
        </div>
      ) : null}
      <blockquote className="text-[17px] leading-relaxed whitespace-pre-line">{long && !open ? `${t.quote.slice(0, LONG).replace(/\s+\S*$/, '')}…` : t.quote}</blockquote>
      {long && <button type="button" onClick={() => setOpen(!open)} aria-expanded={open} className="text-link text-sm mt-3">{open ? 'Show less' : 'Read all of it'}</button>}
      <figcaption className="mt-4 text-sm"><b>{t.name}</b><span className="block text-muted">{t.role}</span></figcaption>
    </figure>
  );
}

export default function Testimonials({ items }: { items: T[] }) {
  if (items.length === 0) return null;
  return (
    <section id="testimonials" className="section">
      <div className="container-x">
        <h2 className="h-section mb-9 max-w-[18ch]">What clients told us</h2>
        <div className="md:columns-2 lg:columns-3 gap-12">{items.map((t) => <Quote key={t.id} t={t} />)}</div>
      </div>
    </section>
  );
}
