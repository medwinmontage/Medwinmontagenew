import type { Metadata } from 'next';
import SiteBar from '@/components/site/SiteBar';
import Footer from '@/components/site/Footer';
import Icon from '@/components/site/Icon';
import JsonLd from '@/components/site/JsonLd';
import { getHomeData } from '@/lib/publicData';
import { getSeo, pageMetadata, servicesJsonLd } from '@/lib/seo';
import { WHATSAPP_NUMBER } from '@/lib/whatsapp';
import {
  SEO_SERVICES, SEO_CITIES, SEO_MORE_CITIES, TN_DISTRICTS, KERALA_DISTRICTS, SEO_FAQS, SERVICES_PATH,
} from '@/lib/seoContent';

export const dynamic = 'force-dynamic';

const TITLE = 'Video Editing, Websites & Ads in Thanjavur, Trichy, Coimbatore';
const DESCRIPTION = 'Video editing from ₹550, websites from ₹2,999, videography, event shoots, SEO and ads in Thanjavur, Trichy, Coimbatore and all of Tamil Nadu & Kerala.';

export async function generateMetadata(): Promise<Metadata> {
  return pageMetadata(await getSeo(), { path: SERVICES_PATH, title: TITLE, description: DESCRIPTION });
}

const waLink = (number: string, text: string) => `https://wa.me/${number.replace(/\D/g, '')}?text=${encodeURIComponent(text)}`;

/**
 * One page for search: every service with its starting price, the three main cities (Thanjavur, Trichy, Coimbatore)
 * each with their own text, and every district of Tamil Nadu and Kerala. Each part has its own #link.
 */
export default async function ServicesPage() {
  const [home, seo] = await Promise.all([getHomeData(), getSeo()]);
  const content = home.data?.content;
  const wa = content?.whatsappNumber || WHATSAPP_NUMBER;
  const ask = (what: string) => waLink(wa, `Hi Medwin Montage Team, I'm interested in ${what}. Please share the details.`);

  return (
    <>
      <SiteBar logoUrl={content?.logoUrl || undefined} />
      <main id="main">
        {/* Intro */}
        <section className="section !pt-14">
          <div className="container-x">
            <div className="eyebrow mb-4">Services · Prices · Areas</div>
            <h1 className="font-display font-extrabold text-3xl sm:text-4xl md:text-5xl leading-tight max-w-4xl">
              Video editing, videography, websites &amp; digital marketing in Thanjavur, Trichy &amp; Coimbatore
            </h1>
            <p className="lede mt-5 max-w-[70ch]">
              Medwin Montage is a freelancing creative &amp; digital services team based in Thanjavur. We edit and shoot videos, design
              graphics, build websites and run digital marketing for businesses, creators and families across every district of
              Tamil Nadu and Kerala — at low-budget prices, with high-quality work and on-time delivery.
            </p>
            <p lang="ta" className="text-muted mt-3 max-w-[70ch]">
              தஞ்சாவூர், திருச்சி, கோயம்புத்தூர் மற்றும் தமிழ்நாடு, கேரளா முழுவதும் — வீடியோ எடிட்டிங், வீடியோகிராபி, நிகழ்ச்சி ஷூட்டிங்,
              வெப்சைட் டிசைன், டிஜிட்டல் மார்க்கெட்டிங் குறைந்த விலையில், உயர்ந்த தரத்தில்.
            </p>
            <div className="flex flex-wrap gap-3 mt-7">
              <a href={ask('your services')} target="_blank" rel="noopener noreferrer" className="btn btn-primary btn-lg"><Icon name="chat" />Ask on WhatsApp</a>
              <a href="/#services" className="btn btn-secondary btn-lg">Book online</a>
            </div>
            <nav aria-label="On this page" className="flex flex-wrap gap-2 mt-8">
              {[['#services', 'All services'], ...SEO_CITIES.map((c) => [`#${c.id}`, c.name.replace(/ \(.*\)$/, '')]), ['#all-districts', 'All districts'], ['#faq', 'FAQ']].map(([href, label]) => (
                <a key={href} href={href} className="chip">{label}</a>
              ))}
            </nav>
          </div>
        </section>

        {/* Services with prices */}
        <section id="services" className="section section-alt" aria-labelledby="services-h">
          <div className="container-x">
            <div className="eyebrow mb-4">What we do</div>
            <h2 id="services-h" className="h-section">Services and starting prices</h2>
            <p className="lede mt-4 max-w-[62ch]">Clear starting prices so you can plan your budget. The final price depends on what you need — ask on WhatsApp for an exact quote.</p>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 mt-10">
              {SEO_SERVICES.map((s) => (
                <article key={s.id} id={s.id} className="card p-6 flex flex-col gap-3 scroll-mt-28">
                  <h3 className="font-display font-bold text-xl">{s.name}</h3>
                  <p className="text-sm text-muted leading-relaxed">{s.body}</p>
                  <p className="text-sm font-bold text-accent-ink mt-auto">{s.price}</p>
                  <a href={ask(s.name.toLowerCase())} target="_blank" rel="noopener noreferrer" className="btn btn-secondary btn-sm self-start">
                    Ask about {s.name}<span className="sr-only"> (opens WhatsApp)</span>
                  </a>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* The three main cities */}
        {SEO_CITIES.map((c, i) => (
          <section key={c.id} id={c.id} className={`section scroll-mt-20 ${i % 2 ? 'section-alt' : ''}`} aria-labelledby={`${c.id}-h`}>
            <div className="container-x grid lg:grid-cols-[1.3fr_1fr] gap-10 items-start">
              <div>
                <div className="eyebrow mb-4">{c.name} · <span lang="ta">{c.tamil}</span></div>
                <h2 id={`${c.id}-h`} className="h-section">{c.heading}</h2>
                <p className="lede mt-5">{c.body}</p>
                <p className="text-sm text-muted mt-4"><strong className="text-ink">Also near {c.name.replace(/ \(.*\)$/, '')}:</strong> {c.areas.join(', ')}.</p>
                <a href={ask(`your services in ${c.name.replace(/ \(.*\)$/, '')}`)} target="_blank" rel="noopener noreferrer" className="btn btn-primary mt-6"><Icon name="chat" />Get a quote for {c.name.replace(/ \(.*\)$/, '')}</a>
              </div>
              <div className="card p-6">
                <h3 className="font-display font-bold text-lg mb-3">Available in {c.name.replace(/ \(.*\)$/, '')}</h3>
                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-2 text-sm">
                  {SEO_SERVICES.map((s) => (
                    <li key={s.id} className="flex gap-2 items-start"><Icon name="check" className="w-4 h-4 mt-0.5 flex-shrink-0 text-accent-ink" /><a href={`#${s.id}`} className="link-plain">{s.name}</a></li>
                  ))}
                </ul>
              </div>
            </div>
          </section>
        ))}

        {/* All districts */}
        <section id="all-districts" className="section section-alt scroll-mt-20" aria-labelledby="districts-h">
          <div className="container-x">
            <div className="eyebrow mb-4">Areas we serve</div>
            <h2 id="districts-h" className="h-section">Every district of Tamil Nadu and Kerala</h2>
            <p className="lede mt-4 max-w-[70ch]">
              Event shoots are booked across both states, and editing, design, websites, SEO and ads are delivered online anywhere.
              Regular clients come from {SEO_MORE_CITIES.join(', ')} and beyond.
            </p>
            <div className="grid md:grid-cols-[2fr_1fr] gap-8 mt-10">
              <div>
                <h3 className="font-display font-bold text-lg mb-3">Tamil Nadu — all {TN_DISTRICTS.length} districts</h3>
                <ul className="columns-2 sm:columns-3 lg:columns-4 gap-6 text-sm text-ink-2">
                  {TN_DISTRICTS.map((d) => <li key={d} className="py-1 break-inside-avoid">{d}</li>)}
                </ul>
              </div>
              <div>
                <h3 className="font-display font-bold text-lg mb-3">Kerala — all {KERALA_DISTRICTS.length} districts</h3>
                <ul className="columns-2 gap-6 text-sm text-ink-2">
                  {KERALA_DISTRICTS.map((d) => <li key={d} className="py-1 break-inside-avoid">{d}</li>)}
                </ul>
              </div>
            </div>
          </div>
        </section>

        {/* Why */}
        <section className="section" aria-labelledby="why-h">
          <div className="container-x">
            <h2 id="why-h" className="h-section">Why businesses choose Medwin Montage</h2>
            <div className="grid sm:grid-cols-3 gap-5 mt-8">
              {[
                ['Low budget', 'Clear starting prices and plans built around what you can spend.'],
                ['High quality', 'Professional editing, shooting and design — the same care for small and big projects.'],
                ['On-time delivery', 'A delivery date agreed when you book, and kept.'],
              ].map(([t, d]) => (
                <div key={t} className="card p-6"><h3 className="font-display font-bold text-lg">{t}</h3><p className="text-sm text-muted mt-2">{d}</p></div>
              ))}
            </div>
          </div>
        </section>

        {/* FAQ — plain <details>, readable without JavaScript */}
        <section id="faq" className="section section-alt scroll-mt-20" aria-labelledby="faq-h">
          <div className="max-w-3xl mx-auto px-5 sm:px-6">
            <h2 id="faq-h" className="h-section text-center mb-10">Questions about prices and areas</h2>
            <div className="flex flex-col gap-3">
              {SEO_FAQS.map((f) => (
                <details key={f.question} className="card px-5 py-4 group">
                  <summary className="font-bold cursor-pointer list-none flex justify-between gap-4">
                    <span>{f.question}</span><Icon name="plus" className="w-5 h-5 flex-shrink-0 text-accent-ink transition-transform group-open:rotate-45" />
                  </summary>
                  <p className="text-sm text-muted leading-relaxed mt-3">{f.answer}</p>
                </details>
              ))}
            </div>
            <div className="text-center mt-10">
              <a href={ask('a quote')} target="_blank" rel="noopener noreferrer" className="btn btn-primary btn-lg"><Icon name="chat" />Get a quote on WhatsApp</a>
            </div>
          </div>
        </section>
      </main>
      {content && <Footer content={content as any} about={seo.businessDescription || undefined} serviceAreas={['Thanjavur', 'Trichy', 'Coimbatore', 'all of Tamil Nadu & Kerala']} />}
      <JsonLd data={servicesJsonLd(seo, SEO_FAQS)} />
    </>
  );
}
