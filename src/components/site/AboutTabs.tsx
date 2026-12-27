import Link from 'next/link';

const TABS = [['/about', 'Medwin Montage'], ['/about/medwin-levay-e', 'Medwin Levay E'], ['/about/vision', 'Vision']] as const;

/** Moves between the three About pages. */
export default function AboutTabs({ current }: { current: (typeof TABS)[number][0] }) {
  return (
    <nav aria-label="About pages" className="border-b border-line overflow-x-auto">
      <ul className="container-x flex gap-7 whitespace-nowrap">
        {TABS.map(([href, label]) => (
          <li key={href}>
            <Link href={href} aria-current={current === href ? 'page' : undefined} className={`inline-block py-4 text-[15px] font-bold border-b-[3px] ${current === href ? 'border-accent' : 'border-transparent text-muted hover:text-ink'}`}>{label}</Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
