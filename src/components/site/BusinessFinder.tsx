'use client';
import { useState } from 'react';
import Link from 'next/link';

export type BusinessCard = { name: string; help: string; page?: { href: string; name: string }; services: { href: string; name: string }[]; types: string[] };

/** Every kind of business we help, in groups, with what usually helps that group. */
export default function BusinessFinder({ groups }: { groups: BusinessCard[] }) {
  const [q, setQ] = useState('');
  const t = q.trim().toLowerCase();
  const shown = groups.filter((g) => !t || `${g.name} ${g.types.join(' ')}`.toLowerCase().includes(t));
  return (
    <div>
      <label className="block max-w-md mb-8">
        <span className="label">Find your business</span>
        <input type="search" className="input" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Bakery, YouTuber, turf, tuition centre" autoComplete="off" />
      </label>
      {shown.length === 0 && <p className="empty">“{q}” is not on the list, but we may still be able to help. Press Book now and tell us about it.</p>}
      <div className="grid md:grid-cols-2 gap-5">
        {shown.map((g) => (
          <section key={g.name} className="card p-6">
            <h3 className="font-display font-bold text-xl">{g.name}</h3>
            <p className="text-sm text-ink-2 mt-2">{g.help}</p>
            <ul className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted mt-4">
              {g.types.map((x) => <li key={x} className={t && x.toLowerCase().includes(t) ? 'font-bold text-accent-ink' : ''}>{x}</li>)}
            </ul>
            <p className="text-sm mt-5 flex flex-wrap gap-x-5 gap-y-2">
              {g.page && <Link href={g.page.href} className="link-accent">{g.page.name}</Link>}
              {g.services.map((s) => <Link key={s.href} href={s.href} className="link-plain font-semibold underline underline-offset-4 decoration-[var(--line-strong)]">{s.name}</Link>)}
            </p>
          </section>
        ))}
      </div>
    </div>
  );
}
