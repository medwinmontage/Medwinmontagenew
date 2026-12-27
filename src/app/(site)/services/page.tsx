import type { Metadata } from 'next';
import PageHead from '@/components/site/PageHead';
import BookButton from '@/components/site/BookButton';
import JsonLd from '@/components/site/JsonLd';
import { BookStrip, ServiceRows } from '@/components/site/Sections';
import { breadcrumbJsonLd, getSeo, pageMetadata } from '@/lib/seo';
import { getShell, listServices } from '@/lib/siteData';
import { whatsappHref } from '@/lib/links';

const TRAIL = [{ name: 'Home', path: '/' }, { name: 'Services', path: '/services' }];

export async function generateMetadata(): Promise<Metadata> {
  return pageMetadata(await getSeo(), {
    path: '/services', title: 'Services: Video, Design, Websites & Marketing',
    description: 'Video editing, videography, event coverage, AI video, graphic design, social media, websites, SEO, ads and branding from one freelance team in Thanjavur.',
    keywords: ['creative services Thanjavur', 'digital services Tamil Nadu', 'video editing', 'website design', 'social media management', 'SEO services'],
  });
}

export default async function ServicesPage() {
  const [seo, cards, { content }] = await Promise.all([getSeo(), listServices(), getShell()]);
  return (
    <>
      <PageHead trail={TRAIL} title="Our services" intro={['Take one, or let us handle all of it. The people who film your video can also edit it, design the poster, build the website and run the ads, so you explain your business only once.']}>
        <BookButton preset={{ mode: 'service' }}>Book a service</BookButton>
        <BookButton preset={{ mode: 'event' }} className="btn btn-secondary btn-lg">Book an event</BookButton>
      </PageHead>
      <section className="section"><div className="container-x"><ServiceRows items={cards} /></div></section>
      <section className="section section-alt">
        <div className="container-x">
          <h2 className="h-section mb-10">How a job runs</h2>
          <ol className="grid sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {[
              ['Tell us what you need', 'Use the booking form, call, or send a WhatsApp message.'],
              ['Agree the price and date', 'You get a clear quote and a delivery date before we start.'],
              ['See it before it is final', 'We share a draft and make the corrections you ask for.'],
              ['Receive the finished work', 'Files, links or a live website, ready to use.'],
            ].map(([t, d], i) => (
              <li key={t} className="border-t-[3px] border-accent pt-5">
                <span className="font-display font-bold text-3xl">{i + 1}</span>
                <h3 className="font-display font-semibold text-lg mt-3">{t}</h3>
                <p className="text-[15px] text-muted mt-2">{d}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>
      <BookStrip title="Not sure which one you need?" text="Tell us the problem in your own words and we will suggest the simplest way to solve it." whatsapp={whatsappHref(content?.whatsappNumber)} />
      <JsonLd data={[breadcrumbJsonLd(seo, TRAIL)]} />
    </>
  );
}
