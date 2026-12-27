import type { Metadata } from 'next';
import PageHead from '@/components/site/PageHead';
import AboutTabs from '@/components/site/AboutTabs';
import JsonLd from '@/components/site/JsonLd';
import { BookStrip } from '@/components/site/Sections';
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
      <AboutTabs current="/about/vision" />
      <PageHead trail={TRAIL} title="The vision of Medwin Levay E" />
      <section className="section">
        <div className="container-x">
          <blockquote className="font-display font-semibold text-2xl sm:text-4xl leading-[1.25] tracking-[-0.03em] max-w-[30ch] sm:max-w-[34ch]">{vision}</blockquote>
          <p className="mt-6 text-muted">Medwin Levay E, Founder</p>
        </div>
      </section>
      <section className="section section-alt">
        <div className="container-x grid lg:grid-cols-[minmax(0,.7fr)_minmax(0,1.3fr)] gap-8 lg:gap-16">
          <h2 className="h-section">Why start at 16?</h2>
          <div className="flex flex-col gap-5 text-lg leading-relaxed max-w-[62ch]">
            <p>Because the need was already there. A tea shop, a tuition centre or a new tailor has a story worth showing, but a big agency’s price puts it out of reach.</p>
            <p>Starting young meant low costs and long practice. It also meant proving, job by job, that age does not decide the quality of the work.</p>
          </div>
        </div>
      </section>
      <section className="section">
        <div className="container-x">
          <h2 className="h-section mb-10">What we are working towards</h2>
          <ul className="grid md:grid-cols-2 gap-x-14 gap-y-10">
            {[
              ['Good work within reach', 'A small business should be able to buy one good video, not be forced into a yearly contract.'],
              ['Work for young creators', 'Editors, designers and developers in small towns should find paid projects without moving to a metro.'],
              ['Technology that saves time', 'Use AI and better tools for the slow parts, and keep people in charge of the parts that matter.'],
              ['From Thanjavur to anywhere', 'Serve the shop next door and a client abroad with the same care.'],
            ].map(([t, d]) => <li key={t}><h3 className="font-display font-semibold text-xl">{t}</h3><p className="text-[17px] text-muted mt-2 max-w-[50ch]">{d}</p></li>)}
          </ul>
        </div>
      </section>
      <BookStrip title="Be part of it" text="Bring us your idea, whatever its size." />
      <JsonLd data={[breadcrumbJsonLd(seo, TRAIL)]} />
    </>
  );
}
