import type { Metadata } from 'next';
import PageHead from '@/components/site/PageHead';
import AboutTabs from '@/components/site/AboutTabs';
import JsonLd from '@/components/site/JsonLd';
import { BookPanel, InfoCards } from '@/components/site/Sections';
import { breadcrumbJsonLd, getSeo, pageMetadata } from '@/lib/seo';
import { getShell } from '@/lib/siteData';

const TRAIL = [{ name: 'Home', path: '/' }, { name: 'About', path: '/about' }, { name: 'Vision', path: '/about/vision' }];
const VISION = 'To build Medwin Montage into a trusted creative & digital service brand that delivers high-quality, affordable, and timely solutions while continuously innovating and growing with technology.';

export async function generateMetadata(): Promise<Metadata> {
  return pageMetadata(await getSeo(), {
    path: '/about/vision', title: 'The Vision of Medwin Levay E',
    description: 'Why Medwin Levay E started a creative and digital agency at 16: quality service at a friendly price, delivered on time, for businesses of every size.',
    keywords: ['Medwin Levay E vision', 'Medwin Montage vision', 'affordable creative agency Tamil Nadu'],
  });
}

export default async function VisionPage() {
  const [seo, { content }] = await Promise.all([getSeo(), getShell()]);
  // The text after the word "Vision" in Admin → Content → Who, so it can be edited there.
  const vision = content?.whoText.split(/\n+\s*Vision\s*\n+/i)[1]?.trim() || VISION;
  return (
    <>
      <PageHead trail={TRAIL} title="The vision of Medwin Levay E" />
      <AboutTabs current="/about/vision" />
      <section className="section">
        <div className="container-x">
          <blockquote className="font-display font-bold text-2xl sm:text-[2rem] leading-snug max-w-[40ch]">{vision}</blockquote>
          <p className="mt-6 text-muted">Medwin Levay E, Founder</p>
        </div>
      </section>
      <section className="section section-alt">
        <div className="container-x grid lg:grid-cols-[minmax(0,.7fr)_minmax(0,1.3fr)] gap-8 lg:gap-16">
          <h2 className="h-section">Why start at 16?</h2>
          <div className="flex flex-col gap-5 lede max-w-[62ch]">
            <p>Because the need was already there. A tea shop, a tuition centre or a new tailor has a story worth showing, but a big agency’s price puts it out of reach.</p>
            <p>Starting young meant low costs and long practice. It also meant proving, job by job, that age does not decide the quality of the work.</p>
          </div>
        </div>
      </section>
      <section className="section">
        <div className="container-x">
          <h2 className="h-section mb-10">What we are working towards</h2>
          <InfoCards items={[
            { name: 'Good work within reach', text: 'A small business should be able to buy one good video, not be forced into a yearly contract.' },
            { name: 'Work for young creators', text: 'Editors, designers and developers in small towns should find paid projects without moving to a metro.' },
            { name: 'Technology that saves time', text: 'Use AI and better tools for the slow parts, and keep people in charge of the parts that matter.' },
            { name: 'From Thanjavur to anywhere', text: 'Serve the shop next door and a client abroad with the same care.' },
          ]} />
        </div>
      </section>
      <BookPanel title="Be part of it" text="Bring us your idea, whatever its size." />
      <JsonLd data={[breadcrumbJsonLd(seo, TRAIL)]} />
    </>
  );
}
