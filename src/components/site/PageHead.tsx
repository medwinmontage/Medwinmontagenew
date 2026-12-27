import Link from 'next/link';
import { ReactNode } from 'react';

export type Crumb = { name: string; path: string };

/** Top of every inner page, in the style of the home page hero. */
export default function PageHead({ trail, title, intro, children }: { trail: Crumb[]; title: string; intro?: string[]; children?: ReactNode }) {
  return (
    <div className="relative pt-28 md:pt-36 pb-12 md:pb-16">
      <div className="hero-bg" aria-hidden><div className="light light-a" /></div>
      <div className="container-x relative z-10">
        <nav aria-label="Breadcrumb" className="text-sm text-muted mb-6">
          <ol className="flex flex-wrap gap-x-2">
            {trail.map((t, i) => (
              <li key={t.path} className="flex gap-2">
                {i > 0 && <span aria-hidden>/</span>}
                {i < trail.length - 1 ? <Link href={t.path} className="link-plain">{t.name}</Link> : <span aria-current="page" className="text-ink-2">{t.name}</span>}
              </li>
            ))}
          </ol>
        </nav>
        <h1 className="font-display font-extrabold text-4xl sm:text-5xl md:text-[3.4rem] leading-[1.08] tracking-[-0.03em] max-w-[22ch]">{title}</h1>
        {intro && intro.length > 0 && (
          <div className="flex flex-col gap-4 mt-6">{intro.map((p, i) => <p key={i} className="lede max-w-[68ch]">{p}</p>)}</div>
        )}
        {children && <div className="mt-8 flex flex-wrap gap-3.5">{children}</div>}
      </div>
    </div>
  );
}
