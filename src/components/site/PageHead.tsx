import Link from 'next/link';
import { ReactNode } from 'react';

export type Crumb = { name: string; path: string };

/** Top of every inner page: where you are, what the page is, and the first thing to do. */
export default function PageHead({ trail, title, intro, children }: { trail: Crumb[]; title: string; intro?: string[]; children?: ReactNode }) {
  return (
    <div className="border-b border-line">
      <div className="container-x pt-8 pb-14 md:pt-12 md:pb-20">
        <nav aria-label="Breadcrumb" className="text-sm text-muted mb-8">
          <ol className="flex flex-wrap gap-x-2">
            {trail.map((t, i) => (
              <li key={t.path} className="flex gap-2">
                {i > 0 && <span aria-hidden>/</span>}
                {i < trail.length - 1 ? <Link href={t.path} className="link-plain underline underline-offset-4 decoration-[var(--line-strong)]">{t.name}</Link> : <span aria-current="page" className="text-ink-2">{t.name}</span>}
              </li>
            ))}
          </ol>
        </nav>
        <h1 className="font-display font-bold text-[2.1rem] sm:text-5xl md:text-[3.4rem] leading-[1.15] tracking-[-0.035em] max-w-[20ch]">{title}</h1>
        {intro && intro.length > 0 && (
          <div className={`mt-7 grid gap-5 ${intro.length > 1 ? 'md:grid-cols-2 md:gap-12' : ''}`}>
            {intro.map((p, i) => <p key={i} className="text-[17px] leading-relaxed text-ink-2 max-w-[62ch]">{p}</p>)}
          </div>
        )}
        {children && <div className="mt-9 flex flex-wrap gap-3">{children}</div>}
      </div>
    </div>
  );
}
