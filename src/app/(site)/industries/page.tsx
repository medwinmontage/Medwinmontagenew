import type { Metadata } from 'next';
import PageHead from '@/components/site/PageHead';
import BookButton from '@/components/site/BookButton';
import JsonLd from '@/components/site/JsonLd';
import { LinkCards } from '@/components/site/Sections';
import { INDUSTRIES, industryBySlug } from '@/content/industries';
import { BUSINESS_GROUPS } from '@/content/businesses';
import { serviceBySlug } from '@/content/services';
import BusinessFinder from '@/components/site/BusinessFinder';
import { breadcrumbJsonLd, getSeo, pageMetadata } from '@/lib/seo';

const TRAIL = [{ name: 'Home', path: '/' }, { name: 'Industries', path: '/industries' }];

export async function generateMetadata(): Promise<Metadata> {
  return pageMetadata(await getSeo(), {
    path: '/industries', title: 'Industries, Creators, Clubs & Academies We Help',
    description: 'Video, design, website and marketing help for shops, clinics, schools, YouTubers, content creators, clubs, academies, apps and 150 kinds of business.',
    keywords: ['small business marketing Tamil Nadu', 'restaurant marketing', 'clinic marketing', 'school marketing', 'jewellery shop marketing', 'real estate marketing'],
  });
}

export default async function IndustriesPage() {
  const seo = await getSeo();
  return (
    <>
      <PageHead trail={TRAIL} title="Industries we help" intro={['A biryani shop and a dental clinic should not have the same marketing. Choose your kind of business to see video ideas, the services that suit it and the care we take.']}><BookButton /></PageHead>
      <section className="section !pt-4"><div className="container-x"><LinkCards items={INDUSTRIES.map((i) => ({ href: `/industries/${i.slug}`, name: i.name, text: i.short }))} /></div></section>
      <section id="all" className="section section-alt">
        <div className="container-x">
          <h2 className="h-section mb-3">Every kind of business we help</h2>
          <p className="lede max-w-[66ch] mb-8">Search for yours to see what usually helps and where to start.</p>
          <BusinessFinder groups={BUSINESS_GROUPS.map((g) => ({
            name: g.name, help: g.help, types: g.types,
            page: g.page ? { href: `/industries/${g.page}`, name: industryBySlug(g.page)!.name } : undefined,
            services: g.services.map((x) => ({ href: `/services/${x}`, name: serviceBySlug(x)!.name })),
          }))} />
        </div>
      </section>
      <JsonLd data={[breadcrumbJsonLd(seo, TRAIL)]} />
    </>
  );
}
