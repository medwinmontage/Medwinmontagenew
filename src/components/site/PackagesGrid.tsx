'use client';
import { useModals } from './ModalContext';
import Icon from './Icon';

type Pkg = { id: string; name: string; desc: string; features: string[]; popular: boolean };

export default function PackagesGrid({ packages }: { packages: Pkg[] }) {
  const { openQuote } = useModals();
  if (packages.length === 0) return null;
  return (
    <section id="packages" className="section section-alt">
      <div className="container-x">
        <div className="flex flex-wrap items-end justify-between gap-6 mb-10">
          <h2 className="h-section max-w-[18ch]">Packages, priced for your work</h2>
          <button type="button" onClick={openQuote} className="btn btn-primary btn-lg">Ask for a quote</button>
        </div>
        <ul className="grid sm:grid-cols-2 lg:grid-cols-3 gap-px bg-line-strong border border-line-strong">
          {packages.map((p) => (
            <li key={p.id} className="bg-paper-2 p-6 sm:p-7 flex flex-col">
              <h3 className="font-display font-semibold text-xl">{p.name}</h3>
              {p.popular && <p className="text-sm font-bold text-accent-ink mt-1">Popular</p>}
              <p className="text-[15px] text-muted mt-3">{p.desc}</p>
              <ul className="text-[15px] flex flex-col gap-2 mt-5">
                {p.features.map((f) => <li key={f} className="flex gap-2.5"><Icon name="check" className="w-4 h-4 mt-1 flex-shrink-0 text-accent-ink" /><span>{f}</span></li>)}
              </ul>
              <button type="button" onClick={openQuote} className="text-link text-[15px] self-start mt-6 pt-1" aria-label={`Ask for a quote for ${p.name}`}>Ask for a quote</button>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
