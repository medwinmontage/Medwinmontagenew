import 'server-only';
import { cache } from 'react';
import { prisma } from './prisma';
import { SERVICES, ServicePage } from '@/content/services';

/** What every public page needs: contact details, services, event types and the offer. Read once per request. */
export const getShell = cache(async () => {
  const [content, services, eventTypes, offer] = await Promise.all([
    prisma.siteContent.findUnique({ where: { id: 'singleton' } }),
    prisma.service.findMany({ orderBy: { order: 'asc' } }),
    prisma.eventType.findMany({ where: { enabled: true }, orderBy: { order: 'asc' } }),
    prisma.offer.findFirst(),
  ]);
  return { content, services, eventTypes, offer };
});

export const getPortfolio = cache(() => prisma.portfolioItem.findMany({ where: { enabled: true }, orderBy: { order: 'asc' } }));

export type ServiceCard = { slug: string | null; name: string; short: string; icon: string; pick: string };

/**
 * The services to list, joining the written pages with Admin → Services:
 *  - a service switched off in the admin panel disappears from the site;
 *  - a new one added there is listed even though it has no page of its own yet.
 */
export async function listServices(): Promise<ServiceCard[]> {
  const { services } = await getShell();
  const byTitle = new Map(services.map((s) => [s.title.trim().toLowerCase(), s]));
  const pages = SERVICES.filter((p) => byTitle.get(p.pick.toLowerCase())?.enabled !== false)
    .map((p) => ({ slug: p.slug, name: p.name, short: p.short, icon: p.icon, pick: p.pick }));
  const covered = new Set(SERVICES.map((p) => p.pick.toLowerCase()));
  const extra = services.filter((s) => s.enabled && !covered.has(s.title.trim().toLowerCase()))
    .map((s) => ({ slug: null, name: s.title, short: s.desc, icon: s.icon, pick: s.title }));
  return [...pages, ...extra];
}

/** The "included items" typed in Admin → Services for this page's service. */
export async function adminItems(page: ServicePage): Promise<string[]> {
  if (SERVICES.find((p) => p.pick === page.pick)?.slug !== page.slug) return [];
  const { services } = await getShell();
  return services.find((s) => s.enabled && s.title.trim().toLowerCase() === page.pick.toLowerCase())?.items ?? [];
}
