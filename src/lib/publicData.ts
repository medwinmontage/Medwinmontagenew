import 'server-only';
import { unstable_cache } from 'next/cache';
import { prisma } from './prisma';
import { safe } from './safe';
import { SITE_TAG } from './siteCache';

/**
 * Everything the home page shows, read in one go.
 *
 * The first visitor after an admin edit pays for the database round trips (about a dozen queries); everyone after that is
 * served from Next's data cache, which Vercel shares between all server instances. Saving anything in the admin panel clears
 * it immediately (publicChanged() in lib/siteCache.ts), and it also expires by itself every few minutes as a safety net.
 *
 * If the cached read fails (database briefly unreachable) the page falls back to the slower per-section read, where each
 * optional section can fail on its own without taking the page down — and a degraded result is never stored in the cache.
 */
type Guard = <T>(label: string, work: PromiseLike<T>, fallback: T) => Promise<T>;
const strict: Guard = (_label, work) => Promise.resolve(work); // throws, so a partial result can never be cached

async function fetchAll(guard: Guard) {
  const [services, portfolio, packages, testimonials, faqs, eventTypes, offer, banners, reviews, videos] = await Promise.all([
    guard('service', prisma.service.findMany({ where: { enabled: true }, orderBy: { order: 'asc' } }), []),
    guard('portfolioItem', prisma.portfolioItem.findMany({ where: { enabled: true }, orderBy: { order: 'asc' } }), []),
    guard('package', prisma.package.findMany({ where: { enabled: true }, orderBy: { order: 'asc' } }), []),
    guard('testimonial', prisma.testimonial.findMany({ where: { enabled: true }, orderBy: { order: 'asc' } }), []),
    guard('faq', prisma.faq.findMany({ where: { enabled: true }, orderBy: { order: 'asc' } }), []),
    guard('eventType', prisma.eventType.findMany({ where: { enabled: true }, orderBy: { order: 'asc' } }), []),
    guard('offer', prisma.offer.findFirst(), null),
    guard('banner', prisma.banner.findMany({ where: { enabled: true }, orderBy: { order: 'asc' } }), []),
    // Customer reviews an admin approved, where the customer agreed to public display.
    guard('feedback', prisma.feedback.findMany({ where: { status: 'Approved', allowPublic: true }, orderBy: { createdAt: 'desc' }, include: { customer: { select: { name: true } } } }), []),
    guard('video', prisma.video.findMany({ where: { enabled: true }, orderBy: { order: 'asc' } }), []),
  ]);
  return { services, portfolio, packages, testimonials, faqs, eventTypes, offer, banners, reviews, videos };
}

async function loadStrict() {
  const content = await prisma.siteContent.findUnique({ where: { id: 'singleton' } });
  if (!content) throw new Error('site content row missing'); // not cached; the page shows its "almost ready" message
  return { content, ...(await fetchAll(strict)) };
}
const cached = unstable_cache(loadStrict, ['home-data-v1'], { tags: [SITE_TAG], revalidate: 300 });

// NOTE: values that came through the cache are JSON copies, so dates are ISO strings at runtime — wrap them in new Date(...).
export type HomeData = Awaited<ReturnType<typeof loadStrict>>;

export async function getHomeData(): Promise<{ data: HomeData } | { data: null; dbDown: boolean }> {
  if (process.env.NEXT_PHASE === 'phase-production-build') return { data: null, dbDown: true };
  try {
    return { data: await cached() };
  } catch (cacheErr) {
    // Slow path: same data, section by section.
    let dbDown = false;
    const content = await prisma.siteContent.findUnique({ where: { id: 'singleton' } }).catch((err) => {
      dbDown = true;
      console.error(`[db] siteContent failed${(err as { code?: string })?.code ? ` (${(err as { code?: string }).code})` : ''}: ${String((err as Error)?.message || err).split('\n').slice(-2).join(' ').slice(0, 300)}`);
      return null;
    });
    if (!content) return { data: null, dbDown };
    void cacheErr;
    return { data: { content, ...(await fetchAll(safe)) } };
  }
}
