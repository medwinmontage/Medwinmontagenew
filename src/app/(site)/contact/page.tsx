import type { Metadata } from 'next';
import PageHead from '@/components/site/PageHead';
import BookButton from '@/components/site/BookButton';
import People from '@/components/site/People';
import JsonLd from '@/components/site/JsonLd';
import { breadcrumbJsonLd, getSeo, pageMetadata, siteBase } from '@/lib/seo';
import { getShell } from '@/lib/siteData';
import { TEAM } from '@/lib/team';

const TRAIL = [{ name: 'Home', path: '/' }, { name: 'Contact', path: '/contact' }];

export async function generateMetadata(): Promise<Metadata> {
  return pageMetadata(await getSeo(), {
    path: '/contact', title: 'Contact Us: Call, WhatsApp or Book',
    description: `Call or WhatsApp Medwin Montage in Thanjavur on ${TEAM[0].phones[0]} for video editing, event coverage, design, websites and digital marketing.`,
    keywords: ['Medwin Montage phone number', 'Medwin Montage WhatsApp', 'video editor contact Thanjavur'],
  });
}

export default async function ContactPage() {
  const [seo, { content }] = await Promise.all([getSeo(), getShell()]);
  return (
    <>
      <PageHead trail={TRAIL} title="Call, message or book" intro={['Every number below works for calls and WhatsApp. If we miss your call, send a message with your name and what you need, and we will ring back.']}>
        <BookButton />
      </PageHead>
      <section className="section">
        <div className="container-x grid lg:grid-cols-[minmax(0,1.5fr)_minmax(0,.8fr)] gap-12 lg:gap-20">
          <div>
            <h2 className="font-display font-bold text-2xl sm:text-3xl mb-6">People you can reach</h2>
            <People />
          </div>
          <dl className="flex flex-col gap-7 text-[17px]">
            {content?.contactEmail && <div><dt className="font-bold">Email</dt><dd className="mt-1"><a href={`mailto:${content.contactEmail}`} className="text-link !font-medium break-all">{content.contactEmail}</a></dd></div>}
            {content?.contactHours && <div><dt className="font-bold">Hours</dt><dd className="mt-1 text-ink-2">{content.contactHours}</dd></div>}
            {content?.contactAddress && <div><dt className="font-bold">Based in</dt><dd className="mt-1 text-ink-2">{content.contactAddress}</dd></div>}
            <div><dt className="font-bold">Before you pay</dt><dd className="mt-1 text-ink-2">We share payment details only from the numbers on this page. If you get a request from another number, call us first.</dd></div>
          </dl>
        </div>
      </section>
      <JsonLd data={[{ '@context': 'https://schema.org', '@type': 'ContactPage', url: `${siteBase(seo)}/contact`, name: 'Contact Medwin Montage', about: { '@id': `${siteBase(seo)}/#business` } }, breadcrumbJsonLd(seo, TRAIL)]} />
    </>
  );
}
