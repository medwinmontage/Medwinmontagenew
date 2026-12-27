import type { Metadata } from 'next';
import PageHead from '@/components/site/PageHead';
import CrewForm from '@/components/site/CrewForm';
import JsonLd from '@/components/site/JsonLd';
import { getSeo, pageMetadata, breadcrumbJsonLd, locationLabel } from '@/lib/seo';

export async function generateMetadata(): Promise<Metadata> {
  const seo = await getSeo();
  const where = locationLabel(seo);
  return pageMetadata(seo, {
    path: '/join-as-crew',
    title: 'Join as Crew',
    description: `Apply to work with ${seo.businessName} as a freelance videographer, photographer, editor, designer, developer or marketer${where ? ` in and around ${where}` : ''}.`,
  });
}

export default async function JoinAsCrewPage() {
  const seo = await getSeo();
  const trail = [{ name: 'Home', path: '/' }, { name: 'Join as Crew', path: '/join-as-crew' }];
  return (
    <>
      <PageHead trail={trail} title="Join our crew" intro={['We work with freelancers on shoots, edits, design, websites and campaigns. Freshers are welcome. Tell us what you do and show us something you have made. Fields marked * are required.']} />
      <div className="max-w-3xl mx-auto px-5 sm:px-6 py-14"><CrewForm /></div>
      {seo.structuredData && <JsonLd data={[breadcrumbJsonLd(seo, trail)]} />}
    </>
  );
}
