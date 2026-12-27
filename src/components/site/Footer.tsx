'use client';
import { useState } from 'react';
import Link from 'next/link';
import PolicyModal from './PolicyModal';
import BrandIcon, { BrandName } from './BrandIcon';
import { telHref } from '@/lib/links';
import { TEAM } from '@/lib/team';
import { BRAND_NAME, BRAND_TAGLINE, LOCKUP_DARK, LOCKUP_LIGHT } from '@/lib/brand';
import { LOCATIONS } from '@/content/locations';
import { INDUSTRIES } from '@/content/industries';

type Content = {
  contactAddress: string; contactEmail: string; contactHours: string;
  socialInstagram: string; socialFacebook: string; socialYoutube: string; socialLinkedin: string; socialTwitter: string;
  privacyMode: string; privacyText: string; privacyUrl: string;
  termsMode: string; termsText: string; termsUrl: string;
  refundMode: string; refundText: string; refundUrl: string;
};
type PolicyKey = 'privacy' | 'terms' | 'refund';

function Column({ title, links }: { title: string; links: [string, string][] }) {
  return (
    <div>
      <h2 className="font-sans text-[15px] font-bold tracking-normal mb-3">{title}</h2>
      <ul className="text-[15px] text-ink-2">
        {links.map(([href, label]) => <li key={href}><Link href={href} className="link-plain inline-block py-1.5">{label}</Link></li>)}
      </ul>
    </div>
  );
}

export default function Footer({ content, about, services }: { content: Content; about?: string; services: { slug: string; name: string }[] }) {
  const [policy, setPolicy] = useState<PolicyKey | null>(null);
  // Only platforms with a link are shown.
  const social = ([
    ['instagram', 'Instagram', content.socialInstagram], ['facebook', 'Facebook', content.socialFacebook], ['youtube', 'YouTube', content.socialYoutube],
    ['linkedin', 'LinkedIn', content.socialLinkedin], ['x', 'X (Twitter)', content.socialTwitter],
  ] as [BrandName, string, string][]).filter(([, , url]) => /^https?:\/\//i.test(url || ''));

  function showPolicy(key: PolicyKey) {
    const url = content[`${key}Url`];
    if (content[`${key}Mode`] === 'url' && url) window.open(url, '_blank', 'noopener');
    else setPolicy(key);
  }

  return (
    <footer className="bg-paper-2">
      <div className="stripes h-3" aria-hidden />
      <div className="container-x pt-14 pb-10">
        <div className="grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)] gap-12">
          <div>
            <img src={LOCKUP_DARK} alt={`${BRAND_NAME}, ${BRAND_TAGLINE}`} width={900} height={425} loading="lazy" className="on-dark-only w-60 h-auto" />
            <img src={LOCKUP_LIGHT} alt={`${BRAND_NAME}, ${BRAND_TAGLINE}`} width={900} height={425} loading="lazy" className="on-light-only w-60 h-auto" />
            <p className="text-[15px] text-ink-2 max-w-[38ch] mt-6">{about || 'Videos, design, websites and digital marketing from one freelance team in Thanjavur.'}</p>
            <address className="not-italic text-[15px] text-ink-2 mt-5 flex flex-col gap-1">
              {content.contactAddress && <span>{content.contactAddress}</span>}
              {content.contactHours && <span>{content.contactHours}</span>}
              {content.contactEmail && <a href={`mailto:${content.contactEmail}`} className="link-plain font-semibold break-all py-1">{content.contactEmail}</a>}
            </address>
            {social.length > 0 && (
              <ul className="flex flex-wrap gap-2 mt-5" aria-label="Social media">
                {social.map(([icon, name, url]) => (
                  <li key={icon}><a href={url} target="_blank" rel="noopener noreferrer" aria-label={`Medwin Montage on ${name}`} title={name} className="icon-btn !w-11 !h-11"><BrandIcon name={icon} /></a></li>
                ))}
              </ul>
            )}
          </div>
          <div>
            <ul className="grid sm:grid-cols-3 gap-6 pb-10 mb-10 border-b border-line-strong">
              {TEAM.map((p) => (
                <li key={p.name}>
                  <p className="font-bold text-[15px]">{p.name}</p>
                  <p className="text-sm text-muted">{p.role}</p>
                  {p.phones.map((n) => <a key={n} href={telHref(n)!} className="link-plain block font-semibold tabular-nums py-1.5" aria-label={`Call ${p.name} on ${n}`}>{n}</a>)}
                </li>
              ))}
            </ul>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-8">
              <Column title="Services" links={services.map((s) => [`/services/${s.slug}`, s.name])} />
              <Column title="Areas" links={LOCATIONS.map((l) => [`/locations/${l.slug}`, l.name])} />
              <Column title="Industries" links={INDUSTRIES.map((i) => [`/industries/${i.slug}`, i.name])} />
              <Column title="Company" links={[['/about', 'About us'], ['/about/medwin-levay-e', 'Founder'], ['/about/vision', 'Our vision'], ['/portfolio', 'Our work'], ['/#packages', 'Packages'], ['/join-as-crew', 'Join our crew'], ['/account', 'My account'], ['/contact', 'Contact']]} />
            </div>
          </div>
        </div>
        <div className="mt-12 pt-6 border-t border-line flex flex-wrap justify-between gap-x-8 gap-y-2 text-sm text-muted">
          <span>© {new Date().getFullYear()} Medwin Montage</span>
          <span className="flex flex-wrap gap-x-6">
            {([['privacy', 'Privacy policy'], ['terms', 'Terms and conditions'], ['refund', 'Refund policy']] as const).map(([k, label]) => (
              <button key={k} type="button" className="link-plain py-1" onClick={() => showPolicy(k)}>{label}</button>
            ))}
          </span>
        </div>
      </div>
      <PolicyModal policyKey={policy} content={content} onClose={() => setPolicy(null)} />
    </footer>
  );
}
