import { ModalProvider } from '@/components/site/ModalContext';
import Header from '@/components/site/Header';
import Footer from '@/components/site/Footer';
import PhoneBar from '@/components/site/PhoneBar';
import BookModal from '@/components/site/BookModal';
import WaitlistModal from '@/components/site/WaitlistModal';
import QuoteModal from '@/components/site/QuoteModal';
import AccountModal from '@/components/site/AccountModal';
import OfferModal from '@/components/site/OfferModal';
import LiveRefresh from '@/components/ui/LiveRefresh';
import { getSeo } from '@/lib/seo';
import { getShell, listServices } from '@/lib/siteData';
import { MAIN_PHONE } from '@/lib/team';

// Always read fresh from the database, so admin changes show at once with no publish step.
export const dynamic = 'force-dynamic';

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const [{ content, services, eventTypes, offer }, seo, serviceCards] = await Promise.all([getShell(), getSeo(), listServices()]);
  if (!content) return <div className="p-12 text-center text-muted">Run `npm run db:seed` to add the first content.</div>;

  const active = services.filter((s) => s.enabled);
  const phone = content.contactPhone || MAIN_PHONE;
  const whatsapp = content.whatsappNumber || phone;
  const offerLive = !!offer?.enabled && offer.endAt.getTime() > Date.now();
  // Admin → Site Settings → "Default theme for new visitors", for people who have not used the toggle.
  const defaultTheme = content.themeMode === 'light' || content.themeMode === 'dark' ? content.themeMode : null;

  return (
    <ModalProvider>
      {defaultTheme && (
        <script dangerouslySetInnerHTML={{ __html: `try{var s=localStorage.getItem('theme');if(s!=='light'&&s!=='dark')document.documentElement.setAttribute('data-theme','${defaultTheme}')}catch(e){}` }} />
      )}
      <a href="#main" className="btn btn-primary fixed left-3 top-3 z-[80] -translate-y-24 focus:translate-y-0">Skip to content</a>
      <Header showOffer={offerLive || content.bookOfferEnabled} offerLive={offerLive} logoUrl={content.logoUrl || undefined} />
      <div className="has-phone-bar">
        <main id="main">{children}</main>
        <Footer
          content={content}
          about={seo.businessDescription || undefined}
          serviceAreas={Array.from(new Set([seo.city, ...seo.serviceAreas].filter(Boolean)))}
          services={serviceCards.filter((s) => s.slug).map((s) => ({ slug: s.slug!, name: s.name }))}
        />
      </div>
      <PhoneBar phone={phone} whatsapp={whatsapp} />
      <BookModal eventTypes={eventTypes.map((t) => t.name)} services={active.map((s) => s.title)} whatsappNumber={whatsapp} />
      <WaitlistModal services={active} whatsappNumber={whatsapp} />
      <QuoteModal />
      <AccountModal />
      <OfferModal
        offer={offer ? { enabled: offer.enabled, text: offer.text, url: offer.url, endAt: offer.endAt.toISOString() } : null}
        bookOfferEnabled={content.bookOfferEnabled}
      />
      {/* Re-renders the open page when an admin changes something. */}
      <LiveRefresh topic="mm-public" pollMs={60000} />
    </ModalProvider>
  );
}
