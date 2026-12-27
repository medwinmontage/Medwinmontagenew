'use client';
import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useModals } from './ModalContext';
import ThemeToggle from './ThemeToggle';
import Icon from './Icon';
import { BRAND_NAME, BRAND_TAGLINE, BRAND_MARK } from '@/lib/brand';

const NAV = [
  ['Home', '/'], ['Services', '/services'], ['Portfolio', '/portfolio'], ['Packages', '/#packages'], ['Areas', '/locations'], ['About', '/about'], ['Contact', '/contact'],
] as const;
const MENU = [
  ['Home', '/'], ['Services', '/services'], ['Portfolio', '/portfolio'], ['Packages', '/#packages'], ['Industries', '/industries'], ['Areas we serve', '/locations'],
  ['About Medwin Montage', '/about'], ['About Medwin Levay E', '/about/medwin-levay-e'], ['Vision', '/about/vision'], ['Contact', '/contact'],
] as const;

export default function Header({ showOffer, offerLive, logoUrl }: { showOffer: boolean; offerLive: boolean; logoUrl?: string }) {
  const { openBook, openAccount, openOffer } = useModals();
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const shellRef = useRef<HTMLDivElement>(null);
  const menuBtnRef = useRef<HTMLButtonElement>(null);

  // More solid + elevated once the page has moved.
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const here = (href: string) => (pathname === href || (href !== '/' && pathname.startsWith(`${href}/`)) ? 'true' as const : undefined);
  useEffect(() => { setMenuOpen(false); }, [pathname]);

  // Mobile menu: close on Escape, on a click/tap outside, and when resized up to desktop.
  useEffect(() => {
    if (!menuOpen) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') { setMenuOpen(false); menuBtnRef.current?.focus(); }
    }
    function onPointer(e: PointerEvent) {
      if (shellRef.current && !shellRef.current.contains(e.target as Node)) setMenuOpen(false);
    }
    const mq = window.matchMedia('(min-width: 1280px)');
    const onResize = () => { if (mq.matches) setMenuOpen(false); };
    document.addEventListener('keydown', onKey);
    document.addEventListener('pointerdown', onPointer);
    mq.addEventListener('change', onResize);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('pointerdown', onPointer);
      mq.removeEventListener('change', onResize);
    };
  }, [menuOpen]);

  const fromMenu = (fn: () => void) => () => { setMenuOpen(false); fn(); };

  return (
    <header className="fixed top-0 inset-x-0 z-40 px-3 pt-3">
      <div ref={shellRef} className={`nav-shell relative max-w-6xl mx-auto ${scrolled || menuOpen ? 'is-scrolled' : ''}`}>
        <div className="flex items-center justify-between gap-4 pl-3.5 pr-2.5 py-2.5">
          <Link href="/" className="flex items-center gap-2.5 min-w-0" aria-label={`${BRAND_NAME} — ${BRAND_TAGLINE}`}>
            <img src={logoUrl || BRAND_MARK} alt="" width={40} height={40} className="h-10 w-10 object-contain flex-shrink-0" />
            <span className="min-w-0 leading-none">
              <span className="block font-display font-extrabold text-[15px] tracking-tight whitespace-nowrap">{BRAND_NAME}</span>
              <span className="block mt-1 text-[10.5px] font-semibold text-muted whitespace-nowrap">{BRAND_TAGLINE}</span>
            </span>
          </Link>

          <nav aria-label="Main" className="hidden xl:flex items-center gap-[18px]">
            {NAV.map(([label, href]) => <Link key={href} href={href} className="nav-link" aria-current={here(href)}>{label}</Link>)}
          </nav>

          <div className="flex items-center gap-2 flex-shrink-0">
            {showOffer && (
              <button type="button" onClick={openOffer} className="icon-btn hidden xl:inline-flex" aria-label="View current offer" title="Current offer">
                <Icon name="gift" />
                {offerLive && <span aria-hidden className="absolute top-2 right-2 w-1.5 h-1.5 rounded-full bg-accent shadow-[0_0_8px_rgb(var(--accent-rgb))]" />}
              </button>
            )}
            <ThemeToggle className="hidden xl:inline-flex" />
            <button type="button" onClick={openAccount} aria-label="My account" title="My account" className="icon-btn hidden xl:inline-flex">
              <Icon name="user" />
            </button>
            <button type="button" onClick={() => openBook()} className="btn btn-primary hidden sm:inline-flex">Book Now</button>
            <button
              ref={menuBtnRef}
              type="button"
              className="icon-btn xl:hidden"
              onClick={() => setMenuOpen((v) => !v)}
              aria-label={menuOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={menuOpen}
              aria-controls="mobile-menu"
            >
              <Icon name={menuOpen ? 'close' : 'menu'} />
            </button>
          </div>
        </div>

        <div id="mobile-menu" data-open={menuOpen} className="mobile-menu xl:hidden absolute left-0 right-0 top-full mt-2">
          <div className="card !bg-paper p-2.5 max-h-[calc(100dvh-110px)] overflow-y-auto shadow-lift">
            <nav aria-label="Mobile" className="flex flex-col gap-0.5">
              {MENU.map(([label, href]) => <Link key={href} href={href} onClick={() => setMenuOpen(false)} className="mobile-link" aria-current={pathname === href ? 'true' : undefined}>{label}</Link>)}
            </nav>
            <div className="my-2 border-t border-line" />
            <div className="flex flex-col gap-0.5">
              {showOffer && (
                <button type="button" onClick={fromMenu(openOffer)} className="mobile-link"><Icon name="gift" /> Current offer</button>
              )}
              <button type="button" onClick={fromMenu(openAccount)} className="mobile-link"><Icon name="user" /> My account</button>
              <ThemeToggle showLabel />
            </div>
            <button type="button" onClick={fromMenu(() => openBook())} className="btn btn-primary btn-cta w-full mt-3">Book Now</button>
          </div>
        </div>
      </div>
    </header>
  );
}
