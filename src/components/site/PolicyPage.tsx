import { Fragment, ReactNode } from 'react';
import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';
import type { Metadata } from 'next';
import PageHead from './PageHead';
import JsonLd from './JsonLd';
import { breadcrumbJsonLd, getSeo, pageMetadata } from '@/lib/seo';
import { getShell } from '@/lib/siteData';
import { parsePolicy, POLICIES, PolicyKey, POLICY_UPDATED, policyHref, policyText } from '@/content/policies';

export async function policyMetadata(key: PolicyKey): Promise<Metadata> {
  const p = POLICIES[key];
  return pageMetadata(await getSeo(), { path: p.path, title: p.title, description: p.description });
}

/** Emails, phone numbers and the names of our other policies become links. */
function linked(text: string, self: PolicyKey): ReactNode {
  const parts = text.split(/([\w.+-]+@[\w-]+\.[\w.]*\w|\+91[ \d]{10,13}\d|Privacy Policy|Terms & Conditions|Refund Policy)/g);
  return parts.map((t, i) => {
    if (i % 2 === 0) return <Fragment key={i}>{t}</Fragment>;
    if (t.includes('@')) return <a key={i} href={`mailto:${t}`} className="underline font-semibold break-words">{t}</a>;
    if (t.startsWith('+')) return <a key={i} href={`tel:${t.replace(/\s/g, '')}`} className="underline font-semibold whitespace-nowrap">{t}</a>;
    const key = (Object.keys(POLICIES) as PolicyKey[]).find((k) => POLICIES[k].title === t)!;
    return key === self ? t : <Link key={i} href={POLICIES[key].path} className="underline font-semibold">{t}</Link>;
  });
}

export default async function PolicyPage({ policy }: { policy: PolicyKey }) {
  const p = POLICIES[policy];
  if (!p) notFound();
  const [seo, { content }] = await Promise.all([getSeo(), getShell()]);
  const href = policyHref(policy, content);
  if (href !== p.path) redirect(href);
  const { text, own } = policyText(policy, content);
  const sections = parsePolicy(text);
  const trail = [{ name: 'Home', path: '/' }, { name: p.title, path: p.path }];
  const date = own && content?.updatedAt ? content.updatedAt.toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Asia/Kolkata' }) : POLICY_UPDATED;
  const contents = sections.filter((s) => s.heading);
  return (
    <>
      <PageHead trail={trail} title={p.title} intro={[p.intro, `Last updated: ${date}`]} />
      <section className="section !pt-8">
        <div className="container-x grid lg:grid-cols-[250px_minmax(0,1fr)] gap-10 lg:gap-16 items-start">
          {contents.length > 2 && (
            <nav aria-label="On this page" className="hidden lg:block lg:sticky lg:top-28 text-sm">
              <h2 className="font-sans text-sm font-extrabold tracking-normal mb-3">On this page</h2>
              <ul className="flex flex-col">
                {contents.map((s) => <li key={s.id}><a href={`#${s.id}`} className="link-plain inline-block py-1 text-ink-2">{s.heading}</a></li>)}
              </ul>
            </nav>
          )}
          <div className="max-w-[72ch] flex flex-col gap-10">
            {sections.map((s, i) => (
              <section key={s.id || i} id={s.id || undefined} className="scroll-mt-28">
                {s.heading && <h2 className="font-display font-bold text-xl sm:text-2xl mb-4">{s.heading}</h2>}
                <div className="flex flex-col gap-3.5 text-ink-2 leading-relaxed">
                  {s.blocks.map((b, j) => ('list' in b
                    ? <ul key={j} className="list-disc pl-5 flex flex-col gap-2 marker:text-accent">{b.list.map((t) => <li key={t}>{linked(t, policy)}</li>)}</ul>
                    : <p key={j}>{linked(b.p, policy)}</p>))}
                </div>
              </section>
            ))}
            <p className="text-sm text-muted border-t border-line pt-6">See also: {(Object.keys(POLICIES) as PolicyKey[]).filter((k) => k !== policy).map((k, i) => <Fragment key={k}>{i > 0 && ' and '}<Link href={POLICIES[k].path} className="underline font-semibold">{POLICIES[k].title}</Link></Fragment>)}</p>
          </div>
        </div>
      </section>
      <JsonLd data={[breadcrumbJsonLd(seo, trail)]} />
    </>
  );
}
