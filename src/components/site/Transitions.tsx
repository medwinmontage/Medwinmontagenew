'use client';
import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';

let moved = false; // becomes true after the first page, so the stripe never delays someone's arrival

/** Slides the logo's stripe across the screen when a visitor moves to another page. */
export function PageWipe() {
  const [show, setShow] = useState(() => moved);
  useEffect(() => {
    moved = true;
    const t = setTimeout(() => setShow(false), 900);
    return () => clearTimeout(t);
  }, []);
  return show ? <div className="page-wipe" aria-hidden><i /><i /></div> : null;
}

/** A thin line at the top from the moment a link is tapped until the page arrives, so slow phones show a response at once. */
export function NavProgress() {
  const pathname = usePathname();
  const [busy, setBusy] = useState(false);
  useEffect(() => { setBusy(false); }, [pathname]);
  useEffect(() => {
    function onClick(e: MouseEvent) {
      if (e.defaultPrevented && !(e.target as Element).closest('a[href^="/"]')) return;
      if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element).closest('a');
      if (!a || a.target === '_blank' || a.origin !== location.origin || a.pathname === location.pathname) return;
      setBusy(true);
    }
    document.addEventListener('click', onClick, true);
    return () => document.removeEventListener('click', onClick, true);
  }, []);
  useEffect(() => {
    if (!busy) return;
    const t = setTimeout(() => setBusy(false), 12000);
    return () => clearTimeout(t);
  }, [busy]);
  return busy ? <div className="nav-progress" role="progressbar" aria-label="Loading page" /> : null;
}
