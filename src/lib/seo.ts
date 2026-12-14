import 'server-only';
import { unstable_cache } from 'next/cache';
import { cache } from 'react';
import type { Metadata } from 'next';
import { prisma } from './prisma';
import { BRAND_NAME, BRAND_TAGLINE } from './brand';
import { SEO_DEFAULTS, RECOMMENDED_KEYWORDS, SEO_SERVICES, SEO_CITIES, TN_DISTRICTS, KERALA_DISTRICTS, SERVICES_PATH } from './seoContent';

export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000').replace(/\/$/, '');

const DEFAULTS = {
  siteTitle: 'Medwin Montage',
  seoTitle: SEO_DEFAULTS.seoTitle || `${BRAND_NAME} — ${BRAND_TAGLINE}`,
  titleTemplate: '%s | Medwin Montage',
  metaDescription: SEO_DEFAULTS.metaDescription,
  primaryKeywords: [] as string[], secondaryKeywords: [] as string[],
  businessName: 'Medwin Montage', businessDescription: '', canonicalUrl: '',
  ogTitle: '', ogDescription: '', ogImage: '', twitterTitle: '', twitterDescription: '', twitterImage: '',
  primaryLocation: '', city: SEO_DEFAULTS.city, district: '', state: SEO_DEFAULTS.state, country: 'India',
  serviceAreas: SEO_DEFAULTS.serviceAreas as string[], nearbyLocations: [] as string[], mainServices: [] as string[], serviceKeywords: [] as string[],
  localDescription: '', robotsIndex: true, robotsFollow: true, sitemapEnabled: true, structuredData: true,
};
export type Seo = typeof DEFAULTS;

// What prisma/seed.ts originally stored (see the comment in getSeo).
const UNTOUCHED_SEED: Partial<Record<keyof Seo, unknown>> = {
  seoTitle: 'Medwin Montage — Freelancing Creative & Digital Services',
  metaDescription: 'Video editing, videography, graphic design, AI video creation, websites and digital marketing from one freelance team in Thanjavur, Tamil Nadu.',
  serviceAreas: ['Tamil Nadu', 'Kerala'],
};

const readSeoRow = unstable_cache(async () => prisma.seoSettings.findUnique({ where: { id: 'singleton' } }), ['seo-row-v1'], { tags: ['site'], revalidate: 300 });

/** SEO settings from Admin → SEO Settings, once per request. Falls back to defaults if the database is unreachable (e.g. at build time). */
export const getSeo = cache(async (): Promise<Seo> => {
  // While `next build` pre-renders the few static pages (404, admin login) there is nothing worth reading from the database,
  // and a build machine often cannot reach it — skip the query so the build log stays clean and never depends on the DB.
  if (process.env.NEXT_PHASE === 'phase-production-build') return DEFAULTS;
  try {
    const row = await readSeoRow();
    if (!row) return DEFAULTS;
    const merged: Record<string, unknown> = { ...DEFAULTS };
    for (const key of Object.keys(DEFAULTS) as (keyof Seo)[]) {
      const v = (row as Record<string, unknown>)[key];
      // Empty text and empty lists fall back to the built-in values (an empty list in the admin means "not filled in").
      if (typeof v === 'string' ? v.trim() !== '' : Array.isArray(v) ? v.length > 0 : v !== null && v !== undefined) merged[key] = v;
    }
    // Values still exactly as the first-time seed wrote them were never chosen by the owner:
    // use the newer local-SEO defaults instead. Anything the admin typed is kept as it is.
    for (const [key, oldSeed] of Object.entries(UNTOUCHED_SEED) as [keyof Seo, unknown][]) {
      if (JSON.stringify(merged[key]) === JSON.stringify(oldSeed)) merged[key] = DEFAULTS[key];
    }
    return merged as Seo;
  } catch {
    return DEFAULTS;
  }
});

export function siteBase(seo: Seo): string {
  return (seo.canonicalUrl || SITE_URL).replace(/\/$/, '');
}
const abs = (base: string, url: string) => (url.startsWith('http') ? url : `${base}${url.startsWith('/') ? '' : '/'}${url}`);

/** "Thanjavur, Tamil Nadu" — only the parts the admin filled in. */
export function locationLabel(seo: Seo): string {
  return [seo.city || seo.primaryLocation, seo.state].filter(Boolean).join(', ');
}

/** Site-wide defaults (root layout). Pages override title/description/canonical with pageMetadata(). */
export function baseMetadata(seo: Seo): Metadata {
  const base = siteBase(seo);
  const title = seo.seoTitle || seo.siteTitle;
  const ogImage = seo.ogImage ? [abs(base, seo.ogImage)] : undefined;
  // The admin's own keywords first, then the built-in local-search list (deduplicated, case-insensitive).
  const seen = new Set<string>();
  const keywords = [...seo.primaryKeywords, ...seo.secondaryKeywords, ...seo.serviceKeywords, ...RECOMMENDED_KEYWORDS]
    .map((k) => k.trim()).filter((k) => k && !seen.has(k.toLowerCase()) && seen.add(k.toLowerCase()));
  return {
    metadataBase: new URL(base),
    title: { default: title, template: seo.titleTemplate || '%s' },
    description: seo.metaDescription,
    keywords: keywords.length ? keywords : undefined,
    applicationName: seo.siteTitle,
    robots: { index: seo.robotsIndex, follow: seo.robotsFollow },
    openGraph: {
      type: 'website', siteName: seo.siteTitle, locale: 'en_IN',
      title: seo.ogTitle || title, description: seo.ogDescription || seo.metaDescription, images: ogImage,
    },
    twitter: {
      card: ogImage || seo.twitterImage ? 'summary_large_image' : 'summary',
      title: seo.twitterTitle || seo.ogTitle || title,
      description: seo.twitterDescription || seo.ogDescription || seo.metaDescription,
      images: seo.twitterImage ? [abs(base, seo.twitterImage)] : ogImage,
    },
  };
}

/** Per-page title, description and canonical URL, so no two pages share them. */
export function pageMetadata(seo: Seo, page: { path: string; title?: string; description?: string; index?: boolean }): Metadata {
  const base = siteBase(seo);
  const url = `${base}${page.path === '/' ? '' : page.path}` || base;
  const description = page.description || seo.metaDescription;
  return {
    ...(page.title ? { title: page.title } : {}),
    description,
    alternates: { canonical: url },
    ...(page.index === false ? { robots: { index: false, follow: false } } : {}),
    openGraph: { url, ...(page.title ? { title: page.title } : {}), description },
  };
}

type Jsonish = Record<string, unknown>;
const clean = (o: Jsonish): Jsonish => Object.fromEntries(Object.entries(o).filter(([, v]) => v !== '' && v !== undefined && v !== null && !(Array.isArray(v) && v.length === 0)));

/** schema.org JSON-LD for the home page: business, website, services and FAQ. */
export function homeJsonLd(seo: Seo, data: {
  phone?: string; email?: string; address?: string; sameAs: string[]; logo?: string;
  services: { title: string; desc: string }[]; faqs: { question: string; answer: string }[];
}): Jsonish[] {
  if (!seo.structuredData) return [];
  const base = siteBase(seo);
  const areas = Array.from(new Set([seo.city, ...seo.serviceAreas, ...seo.nearbyLocations].filter(Boolean)));
  const business = clean({
    '@context': 'https://schema.org', '@type': 'ProfessionalService', '@id': `${base}/#business`,
    name: seo.businessName, url: base,
    description: seo.localDescription || seo.businessDescription || seo.metaDescription,
    image: seo.ogImage ? abs(base, seo.ogImage) : undefined,
    logo: data.logo ? abs(base, data.logo) : undefined,
    telephone: data.phone, email: data.email,
    address: clean({ '@type': 'PostalAddress', streetAddress: data.address, addressLocality: seo.city, addressRegion: seo.state, addressCountry: seo.country }),
    priceRange: SEO_DEFAULTS.priceRange,
    areaServed: [
      ...areas.filter((a) => a !== 'Tamil Nadu' && a !== 'Kerala').map((name) => ({ '@type': 'City', name })),
      { '@type': 'State', name: 'Tamil Nadu' }, { '@type': 'State', name: 'Kerala' },
    ],
    sameAs: data.sameAs,
    hasOfferCatalog: data.services.length ? {
      '@type': 'OfferCatalog', name: 'Services',
      itemListElement: data.services.map((s) => ({ '@type': 'Offer', itemOffered: { '@type': 'Service', name: s.title, description: s.desc, provider: { '@id': `${base}/#business` }, areaServed: areas.length ? areas : undefined } })),
    } : undefined,
  });
  const website = { '@context': 'https://schema.org', '@type': 'WebSite', '@id': `${base}/#website`, url: base, name: seo.siteTitle, publisher: { '@id': `${base}/#business` } };
  const out: Jsonish[] = [business, website];
  if (data.faqs.length) {
    out.push({ '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: data.faqs.map((f) => ({ '@type': 'Question', name: f.question, acceptedAnswer: { '@type': 'Answer', text: f.answer } })) });
  }
  return out;
}

export function breadcrumbJsonLd(seo: Seo, trail: { name: string; path: string }[]): Jsonish {
  const base = siteBase(seo);
  return { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: trail.map((t, i) => ({ '@type': 'ListItem', position: i + 1, name: t.name, item: `${base}${t.path === '/' ? '' : t.path}` })) };
}

/** schema.org for /services: one Service per offering (with its starting price), the areas served, the FAQ and breadcrumbs. */
export function servicesJsonLd(seo: Seo, faqs: { question: string; answer: string }[]): Jsonish[] {
  if (!seo.structuredData) return [];
  const base = siteBase(seo);
  const pageUrl = `${base}${SERVICES_PATH}`;
  const areaServed = [
    ...SEO_CITIES.map((c) => ({ '@type': 'City', name: c.name.replace(/ \(.*\)$/, '') })),
    { '@type': 'State', name: 'Tamil Nadu' }, { '@type': 'State', name: 'Kerala' },
  ];
  const list = {
    '@context': 'https://schema.org', '@type': 'ItemList', '@id': `${pageUrl}#services`, name: 'Medwin Montage services',
    itemListElement: SEO_SERVICES.map((sv, i) => ({
      '@type': 'ListItem', position: i + 1,
      item: clean({
        '@type': 'Service', '@id': `${pageUrl}#${sv.id}`, name: sv.name, description: sv.short, url: `${pageUrl}#${sv.id}`,
        serviceType: sv.name, provider: { '@id': `${base}/#business` }, areaServed,
        offers: sv.lowPrice ? { '@type': 'Offer', priceCurrency: 'INR', price: sv.lowPrice, priceSpecification: { '@type': 'PriceSpecification', priceCurrency: 'INR', minPrice: sv.lowPrice }, url: `${pageUrl}#${sv.id}` } : undefined,
      }),
    })),
  };
  const place = {
    '@context': 'https://schema.org', '@type': 'WebPage', '@id': pageUrl, url: pageUrl,
    name: 'Services, prices & areas — Medwin Montage', isPartOf: { '@id': `${base}/#website` }, about: { '@id': `${base}/#business` },
    mentions: [...TN_DISTRICTS.map((n) => ({ '@type': 'AdministrativeArea', name: `${n}, Tamil Nadu` })), ...KERALA_DISTRICTS.map((n) => ({ '@type': 'AdministrativeArea', name: `${n}, Kerala` }))],
  };
  const out: Jsonish[] = [list, place, breadcrumbJsonLd(seo, [{ name: 'Home', path: '/' }, { name: 'Services, prices & areas', path: SERVICES_PATH }])];
  if (faqs.length) out.push({ '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: faqs.map((f) => ({ '@type': 'Question', name: f.question, acceptedAnswer: { '@type': 'Answer', text: f.answer } })) });
  return out;
}

/** schema.org VideoObject for uploaded showreel/portfolio videos, so they can appear in Google's video results. */
export function videosJsonLd(seo: Seo, videos: { name: string; description?: string; contentUrl: string; thumbnailUrl: string; uploadDate: Date | string }[]): Jsonish[] {
  if (!seo.structuredData) return [];
  const base = siteBase(seo);
  return videos
    .filter((v) => v.contentUrl && v.thumbnailUrl && v.uploadDate && !Number.isNaN(new Date(v.uploadDate).getTime()))
    .slice(0, 20)
    .map((v) => ({
      '@context': 'https://schema.org', '@type': 'VideoObject', name: v.name.slice(0, 100),
      description: (v.description || `${v.name} — a project by Medwin Montage, ${locationLabel(seo) || 'Tamil Nadu'}.`).slice(0, 300),
      thumbnailUrl: [abs(base, v.thumbnailUrl)], contentUrl: abs(base, v.contentUrl), uploadDate: new Date(v.uploadDate).toISOString(),
      publisher: { '@id': `${base}/#business` },
    }));
}
