import type { Metadata } from 'next';
import Link from 'next/link';
import { prisma } from '@/lib/prisma';
import Icon from '@/components/site/Icon';
import Hero from '@/components/site/Hero';
import BannerCarousel from '@/components/site/BannerCarousel';
import PortfolioGrid from '@/components/site/PortfolioGrid';
import PackagesGrid from '@/components/site/PackagesGrid';
import Testimonials from '@/components/site/Testimonials';
import JsonLd from '@/components/site/JsonLd';
import Who from '@/components/site/Who';
import About from '@/components/site/About';
import ServicesGrid from '@/components/site/ServicesGrid';
import Faq from '@/components/site/Faq';
import CrewSection from '@/components/site/CrewSection';
import Reveal from '@/components/ui/Reveal';
import { LinkChips } from '@/components/site/Sections';
import { getSeo, pageMetadata, homeJsonLd, locationLabel } from '@/lib/seo';
import { getPortfolio, getShell, listServices } from '@/lib/siteData';
import { bannerState } from '@/lib/links';
import { BRAND_MARK } from '@/lib/brand';
import { LOCATIONS } from '@/content/locations';
import { INDUSTRIES } from '@/content/industries';
import { SERVICES } from '@/content/services';

export async function generateMetadata(): Promise<Metadata> {
  return pageMetadata(await getSeo(), { path: '/' });
}

export default async function HomePage() {
  const [{ content, services }, cards, portfolio, seo, packages, testimonials, faqs, allBanners, reviews] = await Promise.all([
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
    ...testimonials,
  ];
  // The cards come from Admin → Services; each opens the page written for it.
  const active = services.filter((s) => s.enabled).map((s) => ({ id: s.id, icon: s.icon, title: s.title, desc: s.desc, slug: SERVICES.find((p) => p.pick.toLowerCase() === s.title.trim().toLowerCase())?.slug }));
  const where = locationLabel(seo);
  const areaLine = seo.localDescription || (where ? `Based in ${where}, working with clients across ${seo.serviceAreas.join(', ')}.` : '');
  const social = [content.socialInstagram, content.socialFacebook, content.socialYoutube, content.socialLinkedin, content.socialTwitter].filter(Boolean);

  return (
    <>
      <Hero eyebrow={content.heroEyebrow} headline={content.heroHeadline} sub={content.heroSub} stats={(content.heroStats as { value: string; label: string }[]) || []} />
      <BannerCarousel banners={banners} />
      <hr className="divider" />
      <Who headline={content.whoHeadline} text={content.whoText} />
      <About />
      <ServicesGrid services={active} areaLine={areaLine} />
      {portfolio.length > 0 && (
        <section id="portfolio" className="section section-alt">
          <div className="container-x">
            <Reveal className="mb-8">
              <div className="eyebrow mb-4">Selected work</div>
              <h2 className="h-section">A sample of recent projects.</h2>
            </Reveal>
            <PortfolioGrid items={portfolio.slice(0, 9)} />
            <Link href="/portfolio" className="link-accent text-sm mt-9">See all work <Icon name="arrow-up-right" /></Link>
          </div>
        </section>
      )}
      <PackagesGrid packages={packages} />
      <Faq items={faqs} />
      <CrewSection />
      <Testimonials items={quotes} />
      <section id="areas" className="section section-alt">
        <div className="container-x grid md:grid-cols-2 gap-12">
          <div>
            <h2 className="font-display font-extrabold text-2xl sm:text-3xl mb-3">Where we work</h2>
            <p className="lede mb-6 max-w-[52ch]">Based in Thanjavur. We travel for shoots, and do editing, design and websites online for clients anywhere.</p>
            <LinkChips items={LOCATIONS.map((l) => ({ href: `/locations/${l.slug}`, name: l.name }))} />
          </div>
          <div>
            <h2 className="font-display font-extrabold text-2xl sm:text-3xl mb-3">Who we work for</h2>
            <p className="lede mb-6 max-w-[52ch]">High-quality work, delivered on the date we agree, at a friendly price for your kind of business.</p>
            <LinkChips items={INDUSTRIES.map((i) => ({ href: `/industries/${i.slug}`, name: i.name }))} />
          </div>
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
