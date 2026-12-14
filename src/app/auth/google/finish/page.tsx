import type { Metadata } from 'next';
import SiteBar from '@/components/site/SiteBar';
import GoogleFinish from '@/components/site/GoogleFinish';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: 'Finish signing up', robots: { index: false, follow: false } };

export default function GoogleFinishPage() {
  return (
    <>
      <SiteBar />
      <main className="relative min-h-[70vh]">
        <GoogleFinish />
      </main>
    </>
  );
}
