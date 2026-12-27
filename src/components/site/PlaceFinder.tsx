'use client';
import { useMemo, useState } from 'react';
import { useModals } from './ModalContext';

export type PlaceRow = { name: string; detail: string; note?: string };
export type PlaceGroup = { title: string; text?: string; rows: PlaceRow[] };

/** A searchable list of places. Each has a Book button that opens the form with that place filled in. */
export default function PlaceFinder({ label, placeholder, groups }: { label: string; placeholder: string; groups: PlaceGroup[] }) {
  const { openBook } = useModals();
  const [q, setQ] = useState('');
  const shown = useMemo(() => {
    const t = q.trim().toLowerCase();
    if (!t) return groups;
    return groups.map((g) => ({ ...g, rows: g.rows.filter((r) => `${r.name} ${r.detail}`.toLowerCase().includes(t)) })).filter((g) => g.rows.length > 0);
  }, [q, groups]);
  const count = shown.reduce((n, g) => n + g.rows.length, 0);

  return (
    <div>
      <label className="block max-w-md mb-8">
        <span className="label">{label}</span>
        <input type="search" className="input" value={q} onChange={(e) => setQ(e.target.value)} placeholder={placeholder} autoComplete="off" />
      </label>
      <p className="sr-only" role="status">{q ? `${count} found` : ''}</p>
      {count === 0 && <p className="empty">Nothing matches “{q}”. Check the spelling, or send us the place on WhatsApp and we will tell you how we can help.</p>}
      {shown.map((g) => (
        <section key={g.title} className="mb-10 last:mb-0">
          <h3 className="font-display font-bold text-xl">{g.title}</h3>
          {g.text && <p className="text-sm text-muted mt-1.5 max-w-[70ch]">{g.text}</p>}
          <ul className="grid sm:grid-cols-2 lg:grid-cols-3 gap-x-8 mt-4">
            {g.rows.map((r) => (
              <li key={r.name} className="flex items-center justify-between gap-3 py-3 border-t border-line">
                <span className="min-w-0">
                  <span className="block font-bold text-[15px]">{r.name}</span>
                  <span className="block text-[13px] text-muted">{r.detail}</span>
                  {r.note && <span className="block text-[13px] text-accent-ink font-semibold">{r.note}</span>}
                </span>
                <button type="button" onClick={() => openBook({ place: r.name })} className="btn btn-secondary btn-sm flex-shrink-0" aria-label={`Book for ${r.name}`}>Book</button>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
