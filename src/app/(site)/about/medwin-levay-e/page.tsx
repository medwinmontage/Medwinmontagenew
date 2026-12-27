import type { Metadata } from 'next';
import Link from 'next/link';
import PageHead from '@/components/site/PageHead';
import AboutTabs from '@/components/site/AboutTabs';
import BookButton from '@/components/site/BookButton';
import JsonLd from '@/components/site/JsonLd';
import { breadcrumbJsonLd, getSeo, pageMetadata, siteBase } from '@/lib/seo';

const TRAIL = [{ name: 'Home', path: '/' }, { name: 'About', path: '/about' }, { name: 'Medwin Levay E', path: '/about/medwin-levay-e' }];

export async function generateMetadata(): Promise<Metadata> {
  return pageMetadata(await getSeo(), {
    path: '/about/medwin-levay-e', title: 'Medwin Levay E, Founder',
    description: 'Medwin Levay E is a student founder and video editor from Thanjavur who started Medwin Montage at 16 to give quality creative work at a friendly price.',
    keywords: ['Medwin Levay E', 'Medwin Montage founder', 'young entrepreneur Thanjavur', 'student founder Tamil Nadu'],
  });
}

// Kept deliberately light on personal details: no school, address or date of birth.
export default async function FounderPage() {
  const seo = await getSeo();
  const base = siteBase(seo);
  return (
    <>
      <AboutTabs current="/about/medwin-levay-e" />
      <PageHead trail={TRAIL} title="Medwin Levay E, founder" intro={[
        'Medwin is a student founder and video editor from Thanjavur. He started Medwin Montage at 16, because he loved editing videos and saw that many small businesses could not afford good ones.',
        'He studies Computer Science with Mathematics, and brings both sides to the work: the eye of an editor and the patience to build the systems behind it.',
      ]} />
      <section className="section">
        <div className="container-x grid lg:grid-cols-[minmax(0,.7fr)_minmax(0,1.3fr)] gap-8 lg:gap-16">
          <h2 className="h-section">How it began</h2>
          <div className="flex flex-col gap-5 text-lg leading-relaxed max-w-[62ch]">
            <p>Editing came first. He has been freelancing as a video editor for more than three years, working on reels, event films and promos, and learning each tool by using it on real jobs.</p>
            <p>Clients soon asked for more than video: a poster for the same offer, a page to send people to, someone to post every week. Instead of sending them elsewhere, he brought together people who could do it well.</p>
            <p>That became Medwin Montage. Medwin still looks after the creative side, and works with managers and a freelance crew so that every client has someone to call.</p>
          </div>
        </div>
      </section>
      <section className="section section-alt">
        <div className="container-x">
          <h2 className="h-section mb-10">What he works on</h2>
          <ul className="grid sm:grid-cols-2 lg:grid-cols-3 gap-9">
            {[
              ['Video editing', 'Reels, event films and promos, cut in CapCut and DaVinci Resolve.'],
              ['AI content', 'AI-assisted videos and voiceovers that are checked and finished by hand.'],
              ['Digital products', 'Websites and booking tools, including the one you are using now.'],
            ].map(([t, d]) => <li key={t}><h3 className="font-display font-semibold text-xl">{t}</h3><p className="text-[17px] text-muted mt-2">{d}</p></li>)}
          </ul>
        </div>
      </section>
      <section className="book-band">
        <div className="container-x py-16 md:py-24">
          <p className="font-display font-bold text-3xl sm:text-5xl leading-[1.12] tracking-[-0.035em] max-w-[24ch]">Give quality service at a friendly price.</p>
          <p className="mt-5 text-[17px] font-medium max-w-[50ch]">That is why he started this agency while still a student.</p>
          <div className="flex flex-wrap gap-3 mt-8">
            <Link href="/about/vision" className="btn btn-lg !bg-black !text-white">Read the vision</Link>
            <BookButton className="btn btn-lg !border-black/60 hover:!border-black !text-black">Work with us</BookButton>
          </div>
        </div>
      </section>
      <JsonLd data={[
        { '@context': 'https://schema.org', '@type': 'ProfilePage', url: `${base}/about/medwin-levay-e`, mainEntity: { '@type': 'Person', '@id': `${base}/about/medwin-levay-e#person`, name: 'Medwin Levay E', jobTitle: 'Founder', url: `${base}/about/medwin-levay-e`, worksFor: { '@id': `${base}/#business` }, knowsAbout: ['Video editing', 'AI video', 'Website development', 'Digital marketing'] } },
        breadcrumbJsonLd(seo, TRAIL),
      ]} />
    </>
  );
}
