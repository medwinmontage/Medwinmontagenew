'use client';
import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useModals } from './ModalContext';
import ThemeToggle from './ThemeToggle';
import Icon from './Icon';
import Mark from './Mark';
import { BRAND_NAME } from '@/lib/brand';
import { telHref } from '@/lib/links';

const NAV = [['/services', 'Services'], ['/portfolio', 'Work'], ['/industries', 'Industries'], ['/locations', 'Areas'], ['/about', 'About'], ['/contact', 'Contact']] as const;
const MENU = [
  ['/services', 'Services'], ['/portfolio', 'Our work'], ['/#packages', 'Packages'], ['/industries', 'Industries'], ['/locations', 'Areas we serve'],
  ['/about', 'About Medwin Montage'], ['/about/medwin-levay-e', 'About the founder'], ['/about/vision', 'Our vision'], ['/contact', 'Contact'],
] as const;

export default function Header({ showOffer, logoUrl, phone }: { showOffer: boolean; logoUrl?: string; phone: string }) {
  const { openBook, openAccount, openOffer } = useModals();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const button = useRef<HTMLButtonElement>(null);
  const menu = useRef<HTMLDivElement>(null);
  const here = (href: string) => (pathname === href || pathname.startsWith(`${href}/`) ? 'page' : undefined);

  useEffect(() => { setOpen(false); }, [pathname]);
  // The menu covers the page on phones: lock the page behind it, close on Escape, keep Tab inside the header and menu.
  useEffect(() => {
    if (!open) return;
    const before = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') { setOpen(false); button.current?.focus(); }
      if (e.key !== 'Tab' || !menu.current) return;
      const items = Array.from(menu.current.querySelectorAll<HTMLElement>('a, button'));
      if (!e.shiftKey && document.activeElement === items[items.length - 1]) { e.preventDefault(); button.current?.focus(); }
      if (e.shiftKey && document.activeElement === button.current) { e.preventDefault(); items[items.length - 1]?.focus(); }
    }
    const mq = window.matchMedia('(min-width: 1024px)');
    const onWide = () => { if (mq.matches) setOpen(false); };
    document.addEventListener('keydown', onKey); mq.addEventListener('change', onWide);
    return () => { document.body.style.overflow = before; document.removeEventListener('keydown', onKey); mq.removeEventListener('change', onWide); };
  }, [open]);
  const then = (fn: () => void) => () => { setOpen(false); fn(); };

  return (
    <>
      <header className="site-header">
        <div className="container-x flex items-center justify-between gap-4 h-16">
          <Link href="/" className="flex items-center gap-2.5" aria-label={`${BRAND_NAME}, home`}>
            <Mark logoUrl={logoUrl} className="h-9 w-auto" />
            <span className="font-display font-bold text-[15px] sm:text-base tracking-[-0.01em] whitespace-nowrap">{BRAND_NAME}</span>
          </Link>
          <nav aria-label="Main" className="site-nav hidden lg:flex items-center gap-6">
            {NAV.map(([href, label]) => <Link key={href} href={href} aria-current={here(href)}>{label}</Link>)}
          </nav>
          <div className="flex items-center gap-2">
            {showOffer && <button type="button" onClick={openOffer} className="icon-btn hidden lg:inline-flex" aria-label="View current offer" title="Current offer"><Icon name="gift" /></button>}
            <ThemeToggle className="hidden lg:inline-flex" />
            <button type="button" onClick={openAccount} aria-label="My account" title="My account" className="icon-btn hidden lg:inline-flex"><Icon name="user" /></button>
            <button type="button" onClick={() => openBook()} className="btn btn-primary hidden sm:inline-flex">Book now</button>
            <button ref={button} type="button" className="icon-btn !w-11 !h-11 lg:hidden" onClick={() => setOpen((v) => !v)} aria-label={open ? 'Close menu' : 'Open menu'} aria-expanded={open} aria-controls="site-menu">
              <Icon name={open ? 'close' : 'menu'} />
            </button>
          </div>
        </div>
      </header>
      {open && (
        <div id="site-menu" ref={menu} className="site-menu lg:hidden">
          <div className="container-x pt-2 pb-28">
            <nav aria-label="Menu">
              {MENU.map(([href, label]) => (
                <Link key={href} href={href} onClick={() => setOpen(false)} className="big" aria-current={pathname === href ? 'page' : undefined}>{label}<Icon name="arrow-up-right" /></Link>
              ))}
            </nav>
            <div className="flex flex-col gap-1 mt-5">
              {showOffer && <button type="button" onClick={then(openOffer)} className="mobile-link"><Icon name="gift" /> Current offer</button>}
              <button type="button" onClick={then(openAccount)} className="mobile-link"><Icon name="user" /> My account</button>
              <Link href="/join-as-crew" className="mobile-link"><Icon name="users" /> Join our crew</Link>
              <ThemeToggle showLabel />
              <a href={telHref(phone) || '/contact'} className="mobile-link"><Icon name="phone" /> {phone}</a>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
