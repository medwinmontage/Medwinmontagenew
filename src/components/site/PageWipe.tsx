'use client';
import { useEffect, useState } from 'react';

let moved = false; // becomes true after the first page, so the stripe never delays someone's arrival

/** Slides the logo's stripe across the screen once when a visitor moves to another page. */
export default function PageWipe() {
  const [show, setShow] = useState(() => moved);
  useEffect(() => {
    moved = true;
    const t = setTimeout(() => setShow(false), 900);
    return () => clearTimeout(t);
  }, []);
  return show ? <div className="page-wipe" aria-hidden><i /><i /></div> : null;
}
