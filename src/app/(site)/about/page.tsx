import type { Metadata } from 'next';
import PageHead from '@/components/site/PageHead';
import AboutTabs from '@/components/site/AboutTabs';
import BookButton from '@/components/site/BookButton';
import JsonLd from '@/components/site/JsonLd';
import { BookStrip, ServiceRows } from '@/components/site/Sections';
import { breadcrumbJsonLd, getSeo, pageMetadata, siteBase } from '@/lib/seo';
import { listServices } from '@/lib/siteData';
import { TEAM } from '@/lib/team';
import { BRAND_NAME, BRAND_TAGLINE, LOCKUP_DARK } from '@/lib/brand';

const TRAIL = [{ name: 'Home', path: '/' }, { name: 'About Medwin Montage', path: '/about' }];

export async function generateMetadata(): Promise<Metadata> {
  return pageMetadata(await getSeo(), {
    path: '/about', title: 'About Us: Creative Freelance Team, Thanjavur',
    description: 'Medwin Montage is a freelance creative and digital team from Thanjavur, Tamil Nadu: video, design, websites and marketing with quality, on time, at a friendly price.',
    keywords: ['about Medwin Montage', 'freelance creative agency Thanjavur', 'creative team Tamil Nadu'],
  });
}

export default async function AboutPage() {
  const [seo, cards] = await Promise.all([getSeo(), listServices()]);
  return (
    <>
      <AboutTabs current="/about" />
      <PageHead trail={TRAIL} title="About Medwin Montage" intro={[
        'Medwin Montage is a freelance creative and digital services team based in Thanjavur, Tamil Nadu. We make videos, designs and websites, and help businesses get seen by the people nearby who need them.',
        'It started with video editing. Clients who liked their video asked for a poster, then a website, then someone to run the page. So the team grew around what people kept asking for.',
      ]}><BookButton /></PageHead>

      <section className="section">
        <div className="container-x">
          <h2 className="h-section mb-10">Three things we hold on to</h2>
          <ul className="grid md:grid-cols-3 gap-9 lg:gap-14">
            {[
              ['High quality', 'We would rather redo a cut than send one we are not happy with. You see the work before it is final.'],
              ['Timely delivery', 'A wedding, a festival offer and an admission season do not wait. We agree the date first and plan backwards from it.'],
              ['Friendly price', 'You get a clear quote with everything in it. If your budget is small, we tell you what is worth doing first.'],
            ].map(([t, d]) => <li key={t} className="border-t-[3px] border-accent pt-5"><h3 className="font-display font-semibold text-2xl">{t}</h3><p className="text-[17px] text-muted mt-3">{d}</p></li>)}
          </ul>
        </div>
      </section>

      <section className="section section-alt">
        <div className="container-x grid lg:grid-cols-2 gap-12 lg:gap-16 items-center">
          <div className="bg-black rounded-[10px] border border-line-strong px-8 py-14"><img src={LOCKUP_DARK} alt={`${BRAND_NAME}, ${BRAND_TAGLINE}`} width={900} height={425} loading="lazy" className="w-full max-w-md mx-auto h-auto" /></div>
          <div>
            <h2 className="h-section">What the logo means</h2>
            <p className="lede !text-[var(--text-2)] mt-5 max-w-[56ch]">The clapperboard is where we began, with video. The M is our name. The arrow rising out of it is what every job is for: helping the client grow.</p>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container-x">
          <h2 className="h-section mb-9">The people you will talk to</h2>
          <ul className="grid sm:grid-cols-3 gap-8">
            {TEAM.map((p) => <li key={p.name} className="border-t border-line-strong pt-5"><h3 className="font-display font-semibold text-xl">{p.name}</h3><p className="text-muted mt-1">{p.role}</p></li>)}
          </ul>
          <p className="lede mt-8 max-w-[62ch]">Around them is a crew of freelance videographers, editors, designers and developers who join by project.</p>
          <h2 className="h-section mt-16 mb-9">What we do</h2>
          <ServiceRows items={cards} />
        </div>
      </section>
      <BookStrip title="Have work for us?" text="Tell us what you need and when you need it." />
      <JsonLd data={[{ '@context': 'https://schema.org', '@type': 'AboutPage', url: `${siteBase(seo)}/about`, name: 'About Medwin Montage', about: { '@id': `${siteBase(seo)}/#business` } }, breadcrumbJsonLd(seo, TRAIL)]} />
    </>
  );
}
