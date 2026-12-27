import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import PageHead from '@/components/site/PageHead';
import BookButton from '@/components/site/BookButton';
import JsonLd from '@/components/site/JsonLd';
import { BookStrip, LinkList, Questions, ServiceRows } from '@/components/site/Sections';
import { locationBySlug, LOCATIONS } from '@/content/locations';
import { breadcrumbJsonLd, faqJsonLd, getSeo, pageMetadata, serviceJsonLd } from '@/lib/seo';
import { getShell, listServices } from '@/lib/siteData';
import { whatsappHref } from '@/lib/links';

type Props = { params: { slug: string } };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const l = locationBySlug(params.slug);
  if (!l) return {};
  return pageMetadata(await getSeo(), { path: `/locations/${l.slug}`, title: l.title, description: l.description, keywords: l.keywords });
}

export default async function LocationPage({ params }: Props) {
  const l = locationBySlug(params.slug);
  if (!l) notFound();
  const [seo, cards, { content }] = await Promise.all([getSeo(), listServices(), getShell()]);
  const trail = [{ name: 'Home', path: '/' }, { name: 'Areas we serve', path: '/locations' }, { name: l.name, path: `/locations/${l.slug}` }];
  const faqs = l.faqs.map((f) => ({ question: f.q, answer: f.a }));
  // For a town, the form opens with that town already typed in.
  const preset = l.type === 'City' ? { place: l.name } : undefined;
  const wa = whatsappHref(content?.whatsappNumber, `Hi Medwin Montage, I am contacting you from ${l.type === 'Place' ? 'outside India' : l.name}.`);
  const notes = Object.fromEntries(l.work.map((w) => [w.service, w.text]));
  const chosen = l.work.map((w) => cards.find((c) => c.slug === w.service)).filter((c): c is NonNullable<typeof c> => !!c);

  return (
    <>
      <PageHead trail={trail} title={l.h1} intro={l.intro}>
        <BookButton preset={preset} />
        {wa && <a href={wa} target="_blank" rel="noopener noreferrer" className="btn btn-secondary btn-lg">Ask on WhatsApp</a>}
      </PageHead>
      <section className="section">
        <div className="container-x">
          <h2 className="h-section mb-9">{l.type === 'Place' ? 'What we do remotely' : `What we do for ${l.slug === 'india' ? 'India' : l.name}`}</h2>
          <ServiceRows items={chosen} notes={notes} />
        </div>
      </section>
      <section className="section section-alt">
        <div className="container-x">
          <h2 className="h-section mb-9">How it works from here</h2>
          <ul className="grid md:grid-cols-3 gap-8 lg:gap-12">
            {l.how.map((h) => <li key={h.name}><h3 className="font-display font-semibold text-xl">{h.name}</h3><p className="text-[15px] text-muted mt-2">{h.text}</p></li>)}
          </ul>
          {l.nearby && <p className="mt-10 text-[15px] text-ink-2 max-w-[75ch]">We also take work in {l.nearby.slice(0, -1).join(', ')} and {l.nearby[l.nearby.length - 1]}.</p>}
        </div>
      </section>
      <Questions items={faqs} />
      <section className="section !pt-0">
        <div className="container-x">
          <h2 className="font-display font-bold text-2xl sm:text-3xl mb-6">Other areas</h2>
          <LinkList items={LOCATIONS.filter((x) => x.slug !== l.slug).slice(0, 7).map((x) => ({ href: `/locations/${x.slug}`, name: x.name, text: x.work.map((w) => cards.find((c) => c.slug === w.service)?.name).filter(Boolean).slice(0, 3).join(', ') }))} />
        </div>
      </section>
      <BookStrip title={l.type === 'City' ? `Working on something in ${l.name}?` : 'Tell us what you are working on'} text="Send the details and a phone number. We reply with questions, a price and a date." preset={preset} whatsapp={wa} />
      <JsonLd data={[
        serviceJsonLd(seo, { name: l.title, description: l.description, path: `/locations/${l.slug}`, areas: l.type === 'Place' ? [] : [l.slug === 'india' ? 'India' : l.name, ...(l.nearby ?? [])] }),
        faqJsonLd(faqs), breadcrumbJsonLd(seo, trail),
      ]} />
    </>
  );
}
