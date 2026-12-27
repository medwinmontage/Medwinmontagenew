import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import PageHead from '@/components/site/PageHead';
import BookButton from '@/components/site/BookButton';
import Icon from '@/components/site/Icon';
import JsonLd from '@/components/site/JsonLd';
import { BookStrip, LinkList, Questions, ServiceRows } from '@/components/site/Sections';
import { serviceBySlug } from '@/content/services';
import { INDUSTRIES } from '@/content/industries';
import { LOCATIONS } from '@/content/locations';
import { breadcrumbJsonLd, faqJsonLd, getSeo, pageMetadata, serviceJsonLd } from '@/lib/seo';
import { adminItems, getShell, listServices } from '@/lib/siteData';
import { whatsappHref } from '@/lib/links';

type Props = { params: { slug: string } };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const s = serviceBySlug(params.slug);
  if (!s) return {};
  return pageMetadata(await getSeo(), { path: `/services/${s.slug}`, title: s.title, description: s.description, keywords: s.keywords });
}

export default async function ServicePage({ params }: Props) {
  const s = serviceBySlug(params.slug);
  const cards = await listServices();
  if (!s || !cards.some((c) => c.slug === s.slug)) notFound(); // also hidden when switched off in the admin panel
  const [seo, items, { content }] = await Promise.all([getSeo(), adminItems(s), getShell()]);
  const trail = [{ name: 'Home', path: '/' }, { name: 'Services', path: '/services' }, { name: s.name, path: `/services/${s.slug}` }];
  const preset = s.book === 'event' ? { mode: 'event' as const } : { mode: 'service' as const, service: s.pick };
  const faqs = s.faqs.map((f) => ({ question: f.q, answer: f.a }));
  const wa = whatsappHref(content?.whatsappNumber, `Hi Medwin Montage, I want to know more about ${s.name.toLowerCase()}.`);
  const places = LOCATIONS.filter((l) => l.work.some((w) => w.service === s.slug));

  return (
    <>
      <PageHead trail={trail} title={s.h1} intro={s.intro}>
        <BookButton preset={preset}>{s.book === 'event' ? 'Book an event' : 'Book this service'}</BookButton>
        {wa && <a href={wa} target="_blank" rel="noopener noreferrer" className="btn btn-secondary btn-lg">Ask on WhatsApp</a>}
      </PageHead>

      <section className="section">
        <div className="container-x">
          <h2 className="h-section mb-10">What we do</h2>
          <ul className="grid sm:grid-cols-2 lg:grid-cols-3 gap-x-12 gap-y-9">
            {s.includes.map((x) => (
              <li key={x.name}><h3 className="font-display font-semibold text-lg">{x.name}</h3><p className="text-[15px] text-muted mt-2">{x.text}</p></li>
            ))}
          </ul>
          {items.length > 0 && <p className="mt-10 text-[15px] text-ink-2 max-w-[75ch]"><b>You can ask for:</b> {items.join(', ')}.</p>}
        </div>
      </section>

      <section className="section section-alt">
        <div className="container-x grid lg:grid-cols-2 gap-12 lg:gap-16">
          <div>
            <h2 className="font-display font-bold text-2xl sm:text-3xl mb-6">What we need from you</h2>
            <ul className="flex flex-col gap-3.5">
              {s.need.map((n) => <li key={n} className="flex gap-3 text-[17px]"><Icon name="check" className="w-5 h-5 mt-1 flex-shrink-0 text-accent-ink" />{n}</li>)}
            </ul>
          </div>
          <div>
            <h2 className="font-display font-bold text-2xl sm:text-3xl mb-5">Who it helps</h2>
            <div className="[&_ul]:!grid-cols-1">
              <LinkList items={INDUSTRIES.filter((i) => s.industries.includes(i.slug)).map((i) => ({ href: `/industries/${i.slug}`, name: i.name, text: i.short }))} />
            </div>
          </div>
        </div>
      </section>

      <Questions items={faqs} />

      <section className="section !pt-0">
        <div className="container-x">
          <h2 className="font-display font-bold text-2xl sm:text-3xl mb-6">Goes well with</h2>
          <ServiceRows items={cards.filter((c) => c.slug && s.related.includes(c.slug))} />
          {places.length > 0 && (
            <p className="mt-10 text-[15px] text-ink-2">
              {s.name} by area: {places.map((l, i) => <span key={l.slug}>{i > 0 && ', '}<a href={`/locations/${l.slug}`} className="underline underline-offset-4 decoration-accent hover:text-accent-ink">{l.name}</a></span>)}.
            </p>
          )}
        </div>
      </section>

      <BookStrip title={`Ready to start with ${s.name.startsWith('AI') || s.name === 'SEO' ? s.name : s.name.toLowerCase()}?`} text="Send the details now. We call you back, agree the price and date, and only then begin." preset={preset} whatsapp={wa} />
      <JsonLd data={[serviceJsonLd(seo, { name: s.name, description: s.description, path: `/services/${s.slug}` }), faqJsonLd(faqs), breadcrumbJsonLd(seo, trail)]} />
    </>
  );
}
