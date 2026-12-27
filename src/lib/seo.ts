import 'server-only';
import { cache } from 'react';
import type { Metadata } from 'next';
import { prisma } from './prisma';
import { BRAND_NAME, BRAND_TAGLINE, SHARE_IMAGE } from './brand';
import { TEAM } from './team';
import { LOCATIONS } from '@/content/locations';

export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000').replace(/\/$/, '');

const DEFAULTS = {
  siteTitle: 'Medwin Montage',
  seoTitle: `${BRAND_NAME} — ${BRAND_TAGLINE}`,
  titleTemplate: '%s | Medwin Montage',
  metaDescription: 'Freelancing creative & digital services: video editing, videography, design, AI content, websites and digital marketing for businesses, creators and brands.',
  primaryKeywords: [] as string[], secondaryKeywords: [] as string[],
  businessName: 'Medwin Montage', businessDescription: '', canonicalUrl: '',
  ogTitle: '', ogDescription: '', ogImage: '', twitterTitle: '', twitterDescription: '', twitterImage: '',
  primaryLocation: '', city: '', district: '', state: '', country: 'India',
  serviceAreas: [] as string[], nearbyLocations: [] as string[], mainServices: [] as string[], serviceKeywords: [] as string[],
  localDescription: '', robotsIndex: true, robotsFollow: true, sitemapEnabled: true, structuredData: true,
};
export type Seo = typeof DEFAULTS;

/** SEO settings from Admin → SEO Settings, once per request. Falls back to defaults if the database is unreachable (e.g. at build time). */
export const getSeo = cache(async (): Promise<Seo> => {
  try {
    const row = await prisma.seoSettings.findUnique({ where: { id: 'singleton' } });
    if (!row) return DEFAULTS;
    const merged: Record<string, unknown> = { ...DEFAULTS };
    for (const key of Object.keys(DEFAULTS) as (keyof Seo)[]) {
      const v = (row as Record<string, unknown>)[key];
      if (typeof v === 'string' ? v.trim() !== '' : v !== null && v !== undefined) merged[key] = v;
    }
    return merged as Seo;
  } catch {
    return DEFAULTS;
  }
});

export function siteBase(seo: Seo): string {
  return (seo.canonicalUrl || SITE_URL).replace(/\/$/, '');
}
/** The picture shown when a link is shared. An address that is not a picture (such as the home page) is ignored. */
const imageOr = (url: string, fallback: string) => (/\.(png|jpe?g|webp)(\?|$)/i.test(url) ? url : fallback);
/** "%s Medwin Montage" → "%s | Medwin Montage", so page names and the brand never run together. */
const titleTemplate = (t: string) => (t || '%s').replace(/%s\s+(?=[\p{L}\p{N}])/u, '%s | ');
const abs = (base: string, url: string) => (url.startsWith('http') ? url : `${base}${url.startsWith('/') ? '' : '/'}${url}`);

/** "Thanjavur, Tamil Nadu" — only the parts the admin filled in. */
export function locationLabel(seo: Seo): string {
  return [seo.city || seo.primaryLocation, seo.state].filter(Boolean).join(', ');
}

/** Site-wide defaults (root layout). Pages override title/description/canonical with pageMetadata(). */
export function baseMetadata(seo: Seo): Metadata {
  const base = siteBase(seo);
  const title = seo.seoTitle || seo.siteTitle;
  const ogImage = [abs(base, imageOr(seo.ogImage, SHARE_IMAGE))];
  const keywords = Array.from(new Set([...seo.primaryKeywords, ...seo.secondaryKeywords, ...seo.serviceKeywords]));
  return {
    metadataBase: new URL(base),
    title: { default: title, template: titleTemplate(seo.titleTemplate) },
    description: seo.metaDescription,
    keywords: keywords.length ? keywords : undefined,
    applicationName: seo.siteTitle,
    robots: { index: seo.robotsIndex, follow: seo.robotsFollow },
    openGraph: {
      type: 'website', siteName: seo.siteTitle, locale: 'en_IN',
      title: seo.ogTitle || title, description: seo.ogDescription || seo.metaDescription, images: ogImage,
    },
    twitter: {
      card: 'summary_large_image',
      title: seo.twitterTitle || seo.ogTitle || title,
      description: seo.twitterDescription || seo.ogDescription || seo.metaDescription,
      images: [abs(base, imageOr(seo.twitterImage, imageOr(seo.ogImage, SHARE_IMAGE)))],
    },
  };
}

/** Per-page title, description and canonical URL, so no two pages share them. */
export function pageMetadata(seo: Seo, page: { path: string; title?: string; description?: string; keywords?: string[]; index?: boolean }): Metadata {
  const base = siteBase(seo);
  const url = `${base}${page.path === '/' ? '' : page.path}` || base;
  const description = page.description || seo.metaDescription;
  const home = page.path === '/';
  const shareTitle = page.title || (home && seo.ogTitle) || seo.seoTitle || seo.siteTitle;
  const shareText = home && seo.ogDescription ? seo.ogDescription : description;
  const images = [abs(base, imageOr(seo.ogImage, SHARE_IMAGE))];
  return {
    ...(page.title ? { title: page.title } : {}),
    description,
    ...(page.keywords?.length ? { keywords: page.keywords } : {}),
    alternates: { canonical: url },
    ...(page.index === false ? { robots: { index: false, follow: false } } : {}),
    // Next.js replaces these objects whole, so the site name and picture are repeated on every page.
    openGraph: { type: 'website', siteName: seo.siteTitle, locale: 'en_IN', url, title: shareTitle, description: shareText, images },
    twitter: { card: 'summary_large_image', title: shareTitle, description: shareText, images },
  };
}

type Jsonish = Record<string, unknown>;
const clean = (o: Jsonish): Jsonish => Object.fromEntries(Object.entries(o).filter(([, v]) => v !== '' && v !== undefined && v !== null && !(Array.isArray(v) && v.length === 0)));

const AREA_TYPES: Record<string, string> = { 'tamil nadu': 'State', kerala: 'State', karnataka: 'State', puducherry: 'State', india: 'Country' };
/** "Worldwide" is not a place, so it is left out of the structured data. */
export const areaServed = (names: string[]): Jsonish[] => names.filter((n) => !/^(world ?wide|global)$/i.test(n)).map((name) => ({ '@type': AREA_TYPES[name.toLowerCase()] || 'City', name }));

/** schema.org JSON-LD for the home page: business, website, services and FAQ. */
export function homeJsonLd(seo: Seo, data: {
  phone?: string; email?: string; address?: string; sameAs: string[]; logo?: string;
  services: { title: string; desc: string }[]; faqs: { question: string; answer: string }[];
}): Jsonish[] {
  if (!seo.structuredData) return [];
  const base = siteBase(seo);
  // Towns that have their own page, plus the areas from the admin panel. (Admin "nearby locations" can hold landmarks, which are not areas.)
  const areas = Array.from(new Set([seo.city, ...LOCATIONS.filter((l) => l.type === 'City').map((l) => l.name), ...(LOCATIONS[0].nearby ?? []), ...seo.serviceAreas].filter(Boolean)));
  const business = clean({
    '@context': 'https://schema.org', '@type': 'ProfessionalService', '@id': `${base}/#business`,
    name: seo.businessName, url: base,
    description: seo.localDescription || seo.businessDescription || seo.metaDescription,
    image: abs(base, imageOr(seo.ogImage, SHARE_IMAGE)),
    logo: data.logo ? abs(base, data.logo) : undefined,
    telephone: data.phone, email: data.email,
    address: clean({ '@type': 'PostalAddress', streetAddress: data.address, addressLocality: seo.city, addressRegion: seo.state, addressCountry: seo.country }),
    areaServed: areaServed(areas),
    founder: { '@type': 'Person', '@id': `${base}/about/medwin-levay-e#person`, name: TEAM[0].name },
    contactPoint: TEAM.flatMap((p) => p.phones.map((telephone) => ({ '@type': 'ContactPoint', telephone, contactType: 'customer service', name: `${p.name}, ${p.role}`, availableLanguage: ['Tamil', 'English'] }))),
    sameAs: data.sameAs,
    hasOfferCatalog: data.services.length ? {
      '@type': 'OfferCatalog', name: 'Services',
      itemListElement: data.services.map((s) => ({ '@type': 'Offer', itemOffered: { '@type': 'Service', name: s.title, description: s.desc, provider: { '@id': `${base}/#business` } } })),
    } : undefined,
  });
  const website = { '@context': 'https://schema.org', '@type': 'WebSite', '@id': `${base}/#website`, url: base, name: seo.siteTitle, publisher: { '@id': `${base}/#business` } };
  const out: Jsonish[] = [business, website];
  if (data.faqs.length) out.push(faqJsonLd(data.faqs));
  return out;
}

export function faqJsonLd(faqs: { question: string; answer: string }[]): Jsonish {
  return { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: faqs.map((f) => ({ '@type': 'Question', name: f.question, acceptedAnswer: { '@type': 'Answer', text: f.answer } })) };
}

/** One service, optionally for one place or one kind of business. */
export function serviceJsonLd(seo: Seo, s: { name: string; description: string; path: string; areas?: string[]; areaType?: string; audience?: string }): Jsonish {
  const base = siteBase(seo);
  return clean({
    '@context': 'https://schema.org', '@type': 'Service', name: s.name, description: s.description, url: `${base}${s.path}`,
    provider: { '@type': 'ProfessionalService', '@id': `${base}/#business`, name: seo.businessName, url: base },
    areaServed: s.areas && s.areaType ? s.areas.map((name) => ({ '@type': s.areaType, name })) : areaServed(s.areas ?? [seo.city, ...seo.serviceAreas].filter(Boolean)),
    audience: s.audience ? { '@type': 'BusinessAudience', name: s.audience } : undefined,
  });
}

export function breadcrumbJsonLd(seo: Seo, trail: { name: string; path: string }[]): Jsonish {
  const base = siteBase(seo);
  return { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: trail.map((t, i) => ({ '@type': 'ListItem', position: i + 1, name: t.name, item: `${base}${t.path === '/' ? '' : t.path}` })) };
}
