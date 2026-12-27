import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import PageHead from '@/components/site/PageHead';
import BookButton from '@/components/site/BookButton';
import JsonLd from '@/components/site/JsonLd';
import { BookStrip, LinkList, Questions, ServiceRows } from '@/components/site/Sections';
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
  const at = INDUSTRIES.findIndex((i) => i.slug === x.slug);
  const others = [1, 2, 3, 4].map((n) => INDUSTRIES[(at + n) % INDUSTRIES.length]);

  return (
    <>
      <PageHead trail={trail} title={x.h1} intro={x.intro}>
        <BookButton />
        {wa && <a href={wa} target="_blank" rel="noopener noreferrer" className="btn btn-secondary btn-lg">Ask on WhatsApp</a>}
      </PageHead>
      <section className="section">
        <div className="container-x">
          <h2 className="h-section mb-10">Ideas that work</h2>
          <ul className="grid sm:grid-cols-2 gap-x-14 gap-y-9">
            {x.ideas.map((i) => <li key={i.name}><h3 className="font-display font-semibold text-xl">{i.name}</h3><p className="text-[17px] text-muted mt-2 max-w-[48ch]">{i.text}</p></li>)}
          </ul>
        </div>
      </section>
      <section className="section-alt">
        <div className="container-x py-14 md:py-20 grid lg:grid-cols-[minmax(0,.7fr)_minmax(0,1.3fr)] gap-6 lg:gap-16">
          <h2 className="font-display font-bold text-2xl sm:text-3xl">The care we take</h2>
          <p className="text-lg sm:text-xl leading-relaxed max-w-[58ch]">{x.care}</p>
        </div>
      </section>
      <section className="section !pb-0">
        <div className="container-x">
          <h2 className="h-section mb-9">Services that suit you</h2>
          <ServiceRows items={x.services.map((s) => cards.find((c) => c.slug === s)).filter((c): c is NonNullable<typeof c> => !!c)} />
        </div>
      </section>
      <Questions items={faqs} />
      <section className="section !pt-0">
        <div className="container-x">
          <h2 className="font-display font-bold text-2xl sm:text-3xl mb-6">Other businesses we help</h2>
          <LinkList items={others.map((i) => ({ href: `/industries/${i.slug}`, name: i.name, text: i.short }))} />
        </div>
      </section>
      <BookStrip title="Tell us about your business" text="A few lines are enough. We call back with ideas, a price and a date." whatsapp={wa} />
      <JsonLd data={[serviceJsonLd(seo, { name: x.title, description: x.description, path: `/industries/${x.slug}`, audience: x.name }), faqJsonLd(faqs), breadcrumbJsonLd(seo, trail)]} />
    </>
  );
}
