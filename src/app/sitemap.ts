import type { MetadataRoute } from 'next';
import { getSeo, siteBase } from '@/lib/seo';
import { listServices } from '@/lib/siteData';
import { LOCATIONS } from '@/content/locations';
import { INDUSTRIES } from '@/content/industries';
import { POLICIES } from '@/content/policies';

export const dynamic = 'force-dynamic';

const WRITTEN = new Date('2026-12-27'); // when the page text last changed; update it with the text

// Every public page. The customer portal, ID cards and admin are private and left out.
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const seo = await getSeo();
  if (!seo.sitemapEnabled || !seo.robotsIndex) return [];
  const base = siteBase(seo);
  const services = await listServices().catch(() => []);
  const page = (path: string, priority: number) => ({ url: `${base}${path}`, lastModified: WRITTEN, priority });
  return [
    page('', 1), page('/services', 0.9), page('/portfolio', 0.8), page('/contact', 0.8),
    ...services.filter((s) => s.slug).map((s) => page(`/services/${s.slug}`, 0.8)),
    page('/locations', 0.7), ...LOCATIONS.map((l) => page(`/locations/${l.slug}`, 0.7)),
    page('/industries', 0.7), ...INDUSTRIES.map((i) => page(`/industries/${i.slug}`, 0.7)),
    page('/about', 0.6), page('/about/medwin-levay-e', 0.6), page('/about/vision', 0.5), page('/join-as-crew', 0.4),
    ...Object.values(POLICIES).map((p) => page(p.path, 0.2)),
  ];
}
