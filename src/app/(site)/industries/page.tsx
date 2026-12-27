import type { Metadata } from 'next';
import PageHead from '@/components/site/PageHead';
import BookButton from '@/components/site/BookButton';
import JsonLd from '@/components/site/JsonLd';
import { LinkCards } from '@/components/site/Sections';
import { INDUSTRIES } from '@/content/industries';
import { breadcrumbJsonLd, getSeo, pageMetadata } from '@/lib/seo';

const TRAIL = [{ name: 'Home', path: '/' }, { name: 'Industries', path: '/industries' }];

export async function generateMetadata(): Promise<Metadata> {
  return pageMetadata(await getSeo(), {
    path: '/industries', title: 'Industries: Marketing for Local Businesses',
    description: 'Video, design, website and marketing ideas for restaurants, clinics, schools, jewellers, real estate, gyms, salons, textiles, hotels and weddings.',
    keywords: ['small business marketing Tamil Nadu', 'restaurant marketing', 'clinic marketing', 'school marketing', 'jewellery shop marketing', 'real estate marketing'],
  });
}

export default async function IndustriesPage() {
  const seo = await getSeo();
  return (
    <>
      <PageHead trail={TRAIL} title="Industries we help" intro={['A biryani shop and a dental clinic should not have the same marketing. Choose your kind of business to see video ideas, the services that suit it and the care we take.']}><BookButton /></PageHead>
      <section className="section !pt-4"><div className="container-x"><LinkCards items={INDUSTRIES.map((i) => ({ href: `/industries/${i.slug}`, name: i.name, text: i.short }))} /></div></section>
      <JsonLd data={[breadcrumbJsonLd(seo, TRAIL)]} />
    </>
  );
}
