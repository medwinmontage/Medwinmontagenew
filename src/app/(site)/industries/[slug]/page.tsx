import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import PageHead from '@/components/site/PageHead';
import BookButton from '@/components/site/BookButton';
import JsonLd from '@/components/site/JsonLd';
import { BookPanel, InfoCards, LinkChips, Questions, ServiceCards } from '@/components/site/Sections';
import { INDUSTRIES, industryBySlug } from '@/content/industries';
import { breadcrumbJsonLd, faqJsonLd, getSeo, pageMetadata, serviceJsonLd } from '@/lib/seo';
import { getShell, listServices } from '@/lib/siteData';
import { whatsappHref } from '@/lib/links';

type Props = { params: { slug: string } };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const i = industryBySlug(params.slug);
  if (!i) return {};
  return pageMetadata(await getSeo(), { path: `/industries/${i.slug}`, title: i.title, description: i.description, keywords: i.keywords });
}

export default async function IndustryPage({ params }: Props) {
  const x = industryBySlug(params.slug);
  if (!x) notFound();
  const [seo, cards, { content }] = await Promise.all([getSeo(), listServices(), getShell()]);
  const trail = [{ name: 'Home', path: '/' }, { name: 'Industries', path: '/industries' }, { name: x.name, path: `/industries/${x.slug}` }];
  const faqs = x.faqs.map((f) => ({ question: f.q, answer: f.a }));
  const wa = whatsappHref(content?.whatsappNumber, `Hi Medwin Montage, I need help with marketing for ${x.name.toLowerCase()}.`);

  return (
    <>
      <PageHead trail={trail} title={x.h1} intro={x.intro}>
        <BookButton />
        {wa && <a href={wa} target="_blank" rel="noopener noreferrer" className="btn btn-secondary btn-lg">Ask on WhatsApp</a>}
      </PageHead>
      <section className="section">
        <div className="container-x">
          <h2 className="h-section mb-10">Ideas that work</h2>
          <InfoCards items={x.ideas} />
        </div>
      </section>
      <section className="section section-alt">
        <div className="max-w-3xl mx-auto px-5 sm:px-6 text-center">
          <h2 className="h-section mb-5">The care we take</h2>
          <p className="lede">{x.care}</p>
        </div>
      </section>
      <section className="section">
        <div className="container-x">
          <h2 className="h-section mb-9">Services that suit you</h2>
          <ServiceCards items={x.services.map((s) => cards.find((c) => c.slug === s)).filter((c): c is NonNullable<typeof c> => !!c)} />
        </div>
      </section>
      <Questions items={faqs} />
      <section className="section !pb-0">
        <div className="container-x">
          <h2 className="font-display font-extrabold text-2xl sm:text-3xl mb-6">Other businesses we help</h2>
          <LinkChips items={INDUSTRIES.filter((i) => i.slug !== x.slug).map((i) => ({ href: `/industries/${i.slug}`, name: i.name }))} />
        </div>
      </section>
      <BookPanel title="Tell us about your business" text="A few lines are enough. We call back with ideas, a price and a date." whatsapp={wa} />
      <JsonLd data={[serviceJsonLd(seo, { name: x.title, description: x.description, path: `/industries/${x.slug}`, audience: x.name }), faqJsonLd(faqs), breadcrumbJsonLd(seo, trail)]} />
    </>
  );
}
