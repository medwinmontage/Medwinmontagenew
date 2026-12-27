import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import PageHead from '@/components/site/PageHead';
import BookButton from '@/components/site/BookButton';
import JsonLd from '@/components/site/JsonLd';
import { BookPanel, InfoCards, LinkChips, Questions, ServiceCards } from '@/components/site/Sections';
import { locationBySlug, LOCATIONS } from '@/content/locations';
import { breadcrumbJsonLd, faqJsonLd, getSeo, pageMetadata, serviceJsonLd } from '@/lib/seo';
import { getShell, listServices } from '@/lib/siteData';
import { whatsappHref } from '@/lib/links';
import { placeList } from '@/lib/placeLists';
import PlaceFinder from '@/components/site/PlaceFinder';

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
  const list = placeList(l.slug);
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
          <ServiceCards items={chosen} notes={notes} />
        </div>
      </section>
      {list && (
        <section id="find" className="section !pt-0">
          <div className="container-x">
            <h2 className="h-section mb-3">{list.title}</h2>
            <p className="lede max-w-[70ch] mb-8">{list.text}</p>
            <PlaceFinder label={list.label} placeholder={list.placeholder} groups={list.groups} />
          </div>
        </section>
      )}
      <section className="section section-alt">
        <div className="container-x">
          <h2 className="h-section mb-9">How it works from here</h2>
          <InfoCards items={l.how} />
          {l.nearby && !list && <p className="mt-10 text-[15px] text-ink-2 max-w-[75ch]">We also take work in {l.nearby.slice(0, -1).join(', ')} and {l.nearby[l.nearby.length - 1]}.</p>}
        </div>
      </section>
      <Questions items={faqs} />
      <section className="section !pb-0">
        <div className="container-x">
          <h2 className="font-display font-extrabold text-2xl sm:text-3xl mb-6">Other areas</h2>
          <LinkChips items={LOCATIONS.filter((x) => x.slug !== l.slug).map((x) => ({ href: `/locations/${x.slug}`, name: x.name }))} />
        </div>
      </section>
      <BookPanel title={l.type === 'City' ? `Working on something in ${l.name}?` : 'Tell us what you are working on'} text="Send the details and a phone number. We reply with questions, a price and a date." preset={preset} whatsapp={wa} />
      <JsonLd data={[
        serviceJsonLd(seo, { name: l.title, description: l.description, path: `/locations/${l.slug}`, ...(list ? { areas: list.areas.names, areaType: list.areas.type } : { areas: [l.name, ...(l.nearby ?? [])] }) }),
        faqJsonLd(faqs), breadcrumbJsonLd(seo, trail),
      ]} />
    </>
  );
}
