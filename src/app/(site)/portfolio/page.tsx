import type { Metadata } from 'next';
import PageHead from '@/components/site/PageHead';
import PortfolioGrid from '@/components/site/PortfolioGrid';
import JsonLd from '@/components/site/JsonLd';
import { BookStrip } from '@/components/site/Sections';
import { breadcrumbJsonLd, getSeo, pageMetadata } from '@/lib/seo';
import { getPortfolio, getShell } from '@/lib/siteData';
import { whatsappHref } from '@/lib/links';

const TRAIL = [{ name: 'Home', path: '/' }, { name: 'Our work', path: '/portfolio' }];

export async function generateMetadata(): Promise<Metadata> {
  return pageMetadata(await getSeo(), {
    path: '/portfolio', title: 'Our Work: Reels, Event Films & Ads',
    description: 'Watch reels, event films, ads and design work by Medwin Montage, a freelance creative team in Thanjavur, Tamil Nadu.',
    keywords: ['video editing portfolio', 'videographer portfolio Thanjavur', 'reels examples', 'event video samples'],
  });
}

export default async function PortfolioPage() {
  const [seo, items, { content }] = await Promise.all([getSeo(), getPortfolio(), getShell()]);
  const instagram = content?.socialInstagram;
  return (
    <>
      <PageHead trail={TRAIL} title="Our work" intro={items.length ? ['Tap any video to watch it with sound.'] : undefined} />
      <section className="section !pt-10">
        <div className="container-x">
          {items.length > 0 ? <PortfolioGrid items={items} /> : (
            <div className="max-w-[56ch]">
              <p className="text-xl leading-relaxed">Our newest videos are being added here. Until then, you can watch recent work on Instagram, or ask us for samples of the kind of video you need.</p>
              <div className="flex flex-wrap gap-3 mt-7">
                {instagram && <a href={instagram} target="_blank" rel="noopener noreferrer" className="btn btn-primary btn-lg">Watch on Instagram</a>}
                <a href={whatsappHref(content?.whatsappNumber, 'Hi Medwin Montage, please send me samples of your work.') || '/contact'} target="_blank" rel="noopener noreferrer" className="btn btn-secondary btn-lg">Ask for samples</a>
              </div>
            </div>
          )}
        </div>
      </section>
      <BookStrip title="Want something like this?" text="Tell us which one you liked and what yours is for." whatsapp={whatsappHref(content?.whatsappNumber)} />
      <JsonLd data={[breadcrumbJsonLd(seo, TRAIL)]} />
    </>
  );
}
