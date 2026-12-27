import type { Metadata } from 'next';
import Link from 'next/link';
import { prisma } from '@/lib/prisma';
import Hero from '@/components/site/Hero';
import BannerCarousel from '@/components/site/BannerCarousel';
import PortfolioGrid from '@/components/site/PortfolioGrid';
import PackagesGrid from '@/components/site/PackagesGrid';
import Testimonials from '@/components/site/Testimonials';
import JsonLd from '@/components/site/JsonLd';
import { BookBand, Questions, ServiceRows } from '@/components/site/Sections';
import { getSeo, pageMetadata, homeJsonLd } from '@/lib/seo';
import { getPortfolio, getShell, listServices } from '@/lib/siteData';
import { bannerState } from '@/lib/links';
import { parseVideoUrl } from '@/lib/media';
import { BRAND_MARK, MARK_LARGE } from '@/lib/brand';
import { LOCATIONS } from '@/content/locations';
import { INDUSTRIES } from '@/content/industries';

export async function generateMetadata(): Promise<Metadata> {
  return pageMetadata(await getSeo(), { path: '/' });
}

export default async function HomePage() {
  const [{ content, services, eventTypes }, cards, portfolio, seo, packages, testimonials, faqs, allBanners, reviews] = await Promise.all([
    getShell(), listServices(), getPortfolio(), getSeo(),
    prisma.package.findMany({ where: { enabled: true }, orderBy: { order: 'asc' } }),
    prisma.testimonial.findMany({ where: { enabled: true }, orderBy: { order: 'asc' } }),
    prisma.faq.findMany({ where: { enabled: true }, orderBy: { order: 'asc' } }),
    prisma.banner.findMany({ where: { enabled: true }, orderBy: { order: 'asc' } }),
    // Reviews an admin approved, where the customer agreed to public display.
    prisma.feedback.findMany({ where: { status: 'Approved', allowPublic: true }, orderBy: { createdAt: 'desc' }, include: { customer: { select: { name: true } } } }),
  ]);
  if (!content) return null;

  // Expired banners are dropped here; coming ones are sent so they can appear at their start time.
  const banners = allBanners.filter((b) => bannerState(b) !== 'EXPIRED').map((b) => ({
    id: b.id, name: b.name, imageUrl: b.imageUrl, altText: b.altText, linkType: b.linkType, linkUrl: b.linkUrl,
    enabled: b.enabled, timerEnabled: b.timerEnabled,
    startAt: b.startAt ? b.startAt.toISOString() : null, endAt: b.endAt ? b.endAt.toISOString() : null,
  }));
  const quotes = [
    ...reviews.map((r) => ({ id: r.id, quote: r.text, name: r.customer?.name || 'Customer', role: 'Verified customer', rating: r.rating })),
    ...testimonials.map((t) => ({ id: t.id, quote: t.quote, name: t.name, role: t.role })),
  ];
  const active = services.filter((s) => s.enabled);
  const social = [content.socialInstagram, content.socialFacebook, content.socialYoutube, content.socialLinkedin, content.socialTwitter].filter(Boolean);

  return (
    <>
      <Hero
        eyebrow={content.heroEyebrow.replace(/\s*·\s*/g, ', ')} headline={content.heroHeadline} sub={content.heroSub}
        stats={(content.heroStats as { value: string; label: string }[]) || []}
        reel={portfolio.find((p) => parseVideoUrl(p.videoUrl))}
      />
      {banners.length > 0 && <div className="pt-10"><BannerCarousel banners={banners} /></div>}
      <BookBand eventTypes={eventTypes.map((e) => e.name)} services={active.map((s) => s.title)} />

      {portfolio.length > 0 && (
        <section id="portfolio" className="section">
          <div className="container-x">
            <div className="flex flex-wrap items-end justify-between gap-4 mb-9">
              <h2 className="h-section">Recent work</h2>
              <Link href="/portfolio" className="text-link">See all work</Link>
            </div>
            <PortfolioGrid items={portfolio.slice(0, 7)} filters={false} />
          </div>
        </section>
      )}

      <section id="services" className="section">
        <div className="container-x">
          <div className="max-w-[60ch] mb-9">
            <h2 className="h-section">Everything your brand needs, from one team</h2>
            <p className="lede mt-4">High-quality work, delivered on the date we agree, at a friendly price. Pick a service to see what is included.</p>
          </div>
          <ServiceRows items={cards} />
        </div>
      </section>

      <PackagesGrid packages={packages} />
      <Testimonials items={quotes} />

      <section id="about" className="section section-alt">
        <div className="container-x grid lg:grid-cols-[minmax(0,.7fr)_minmax(0,1.3fr)] gap-10 lg:gap-16 items-center">
          <div className="bg-black border border-line-strong rounded-[10px] aspect-[16/10] lg:aspect-square flex items-center justify-center">
            <img src={MARK_LARGE} alt="" loading="lazy" className="w-1/2 h-auto" />
          </div>
          <div>
            <h2 className="h-section max-w-[20ch]">Started at 16 by Medwin Levay E, in Thanjavur</h2>
            <p className="lede !text-[var(--text-2)] mt-5 max-w-[60ch]">
              Medwin Montage began with one student who loved editing videos. The idea behind it has not changed: a small shop should be able to look as good as a big brand, without paying a big-brand price.
            </p>
            <div className="flex flex-wrap gap-x-8 gap-y-4 mt-7">
              <Link href="/about" className="text-link">About Medwin Montage</Link>
              <Link href="/about/medwin-levay-e" className="text-link">Meet the founder</Link>
              <Link href="/about/vision" className="text-link">Our vision</Link>
            </div>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container-x grid md:grid-cols-2 gap-12 md:gap-16">
          <div>
            <h2 className="font-display font-bold text-2xl sm:text-3xl">Where we work</h2>
            <p className="lede mt-3 max-w-[48ch]">Based in Thanjavur. We travel for shoots, and do editing, design and websites online for clients anywhere.</p>
            <ul className="flex flex-wrap gap-2 mt-6">
              {LOCATIONS.map((l) => <li key={l.slug}><Link href={`/locations/${l.slug}`} className="choice !min-h-[44px]">{l.name}</Link></li>)}
            </ul>
          </div>
          <div>
            <h2 className="font-display font-bold text-2xl sm:text-3xl">Who we work for</h2>
            <p className="lede mt-3 max-w-[48ch]">Ideas and answers written for your kind of business.</p>
            <ul className="flex flex-wrap gap-2 mt-6">
              {INDUSTRIES.map((i) => <li key={i.slug}><Link href={`/industries/${i.slug}`} className="choice !min-h-[44px]">{i.name}</Link></li>)}
            </ul>
          </div>
        </div>
      </section>

      <div className="section-alt"><Questions title="Good to know before you book" items={faqs} /></div>

      <section className="section">
        <div className="container-x flex flex-wrap items-center justify-between gap-6">
          <div>
            <h2 className="font-display font-bold text-2xl sm:text-3xl">Shoot, edit, design or code?</h2>
            <p className="lede mt-2">Freelancers and freshers can apply to join our crew.</p>
          </div>
          <Link href="/join-as-crew" className="btn btn-secondary btn-lg">Join our crew</Link>
        </div>
      </section>

      <JsonLd
        data={homeJsonLd(seo, {
          phone: content.contactPhone, email: content.contactEmail, address: content.contactAddress, sameAs: social,
          logo: content.logoUrl || BRAND_MARK,
          services: cards.map((s) => ({ title: s.name, desc: s.short })),
          faqs: faqs.map((f) => ({ question: f.question, answer: f.answer })),
        })}
      />
    </>
  );
}
