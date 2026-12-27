import type { Metadata } from 'next';
import PageHead from '@/components/site/PageHead';
import BookButton from '@/components/site/BookButton';
import JsonLd from '@/components/site/JsonLd';
import { LinkCards } from '@/components/site/Sections';
import { LOCATIONS } from '@/content/locations';
import { breadcrumbJsonLd, getSeo, pageMetadata } from '@/lib/seo';

const TRAIL = [{ name: 'Home', path: '/' }, { name: 'Areas we serve', path: '/locations' }];

export async function generateMetadata(): Promise<Metadata> {
  return pageMetadata(await getSeo(), {
    path: '/locations', title: 'Areas We Serve: Tamil Nadu, Kerala, India & World',
    description: 'All 38 districts of Tamil Nadu, 14 districts of Kerala, every Indian state and clients worldwide. Find your place and see how we work there.',
    keywords: ['creative agency Tamil Nadu', 'digital services Kerala', 'videographer Thanjavur Trichy', 'remote creative team India'],
  });
}

export default async function LocationsPage() {
  const seo = await getSeo();
  return (
    <>
      <PageHead trail={TRAIL} title="Areas we serve" intro={[
        'Our base is Thanjavur. We drive out for shoots and events in the towns around us, and further across Tamil Nadu when the date works.',
        'Editing, design, websites, SEO and ads are done online, so those are open to everyone, in Kerala, across India and in other countries.',
      ]}><BookButton /></PageHead>
      <section className="section !pt-4"><div className="container-x"><LinkCards items={LOCATIONS.map((l) => ({ href: `/locations/${l.slug}`, name: l.name, text: ({ 'tamil-nadu': 'All 38 districts, with same-day shoots near Thanjavur.', kerala: 'All 14 districts, from Kasaragod to Thiruvananthapuram.', india: 'All 28 states and 8 union territories.', worldwide: '198 countries and regions, with call times on your clock.' } as Record<string, string>)[l.slug] ?? (l.nearby ? `Also ${l.nearby.slice(0, 3).join(', ')} and nearby.` : l.h1) }))} /></div></section>
      <JsonLd data={[breadcrumbJsonLd(seo, TRAIL)]} />
    </>
  );
}
