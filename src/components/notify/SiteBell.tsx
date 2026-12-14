'use client';
import { useCallback, useEffect, useState } from 'react';
import NotificationBell from './NotificationBell';
import NotifyGate from './NotifyGate';
import type { PushKind } from '@/lib/pushClient';

type Me = { customer: { sub: string; name?: string } | null; crew: { sub: string; name?: string } | null };

/** Header bell(s) for whoever is signed in on the public site: customer, crew, or both. */
export default function SiteBell() {
  const [me, setMe] = useState<Me | null>(null);
  const check = useCallback(() => {
    fetch('/api/auth/me', { cache: 'no-store' }).then((r) => r.json()).then((d) => setMe({ customer: d.customer, crew: d.crew })).catch(() => {});
  }, []);
  useEffect(() => {
    check();
    // Sign-in/out forms announce themselves, so the bell appears (or goes) without a page reload.
    window.addEventListener('mm-auth', check);
    return () => window.removeEventListener('mm-auth', check);
  }, [check]);

  const kinds: PushKind[] = [me?.customer ? 'customer' : null, me?.crew ? 'crew' : null].filter(Boolean) as PushKind[];
  const first = (me?.customer?.name || me?.crew?.name || 'there').split(' ')[0];
  return (
    <>
      <NotifyGate kinds={kinds} who={first} />
      {me?.customer && <NotificationBell kind="customer" topic={`mm-customer-${me.customer.sub}`} seeAllHref="/account" />}
      {me?.crew && <NotificationBell kind="crew" topic={`mm-crew-${me.crew.sub}`} seeAllHref="/crew" />}
    </>
  );
}
