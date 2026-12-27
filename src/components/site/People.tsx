import Icon from './Icon';
import BrandIcon from './BrandIcon';
import { TEAM } from '@/lib/team';
import { telHref, whatsappHref } from '@/lib/links';

/** Everyone a visitor can reach, each number with a call and a WhatsApp button. */
export default function People() {
  return (
    <ul className="border-b border-line-strong">
      {TEAM.map((p) => (
        <li key={p.name} className="grid sm:grid-cols-[minmax(0,1fr)_minmax(0,1.5fr)] gap-x-8 gap-y-3 py-6 border-t border-line-strong">
          <div>
            <h3 className="font-display font-semibold text-xl">{p.name}</h3>
            <p className="text-sm text-muted mt-1">{p.role}</p>
          </div>
          <div className="flex flex-col gap-3">
            {p.phones.map((n) => (
              <div key={n} className="flex flex-wrap items-center justify-between gap-3">
                <a href={telHref(n)!} className="font-bold text-lg tabular-nums hover:text-accent-ink">{n}</a>
                <span className="flex gap-2">
                  <a href={telHref(n)!} className="btn btn-ghost" aria-label={`Call ${p.name} on ${n}`}><Icon name="phone" /> Call</a>
                  <a href={whatsappHref(n)!} target="_blank" rel="noopener noreferrer" className="btn btn-primary" aria-label={`WhatsApp ${p.name} on ${n}`}><BrandIcon name="whatsapp" /> WhatsApp</a>
                </span>
              </div>
            ))}
          </div>
        </li>
      ))}
    </ul>
  );
}
