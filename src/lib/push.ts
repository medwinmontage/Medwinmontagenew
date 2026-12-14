import 'server-only';
import webpush from 'web-push';
import { prisma } from './prisma';

// Web Push: lets a notification reach a phone or computer even when the site is closed.
// Needs VAPID keys (generate once with `npx web-push generate-vapid-keys`) in the environment:
//   VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY, VAPID_SUBJECT (mailto:you@example.com).
// Without them, notifications still work inside the site; only the "site closed" push is off.

let ready: boolean | null = null;
export function pushConfigured(): boolean {
  if (ready !== null) return ready;
  const pub = process.env.VAPID_PUBLIC_KEY, priv = process.env.VAPID_PRIVATE_KEY;
  if (!pub || !priv) return (ready = false);
  try {
    webpush.setVapidDetails(process.env.VAPID_SUBJECT || 'mailto:admin@example.com', pub, priv);
    ready = true;
  } catch (e) {
    console.warn('[push] VAPID keys rejected:', e instanceof Error ? e.message : e);
    ready = false;
  }
  return ready;
}
export const vapidPublicKey = () => (pushConfigured() ? process.env.VAPID_PUBLIC_KEY || null : null);

type Payload = { title: string; body?: string; url?: string };
export type PushKind = 'admin' | 'customer' | 'crew';

/** Sends a push to every browser this account enabled. Never throws; dead subscriptions are removed. */
export async function sendPush(kind: PushKind, accountId: string, payload: Payload): Promise<void> {
  if (!pushConfigured()) return;
  try {
    const subs = await prisma.pushSubscription.findMany({ where: { kind, accountId }, take: 20 });
    if (subs.length === 0) return;
    const data = JSON.stringify({ title: payload.title.slice(0, 120), body: (payload.body || '').slice(0, 240), url: payload.url?.startsWith('/') ? payload.url : '/' });
    await Promise.all(subs.map(async (s: { id: string; endpoint: string; p256dh: string; auth: string }) => {
      try {
        await webpush.sendNotification({ endpoint: s.endpoint, keys: { p256dh: s.p256dh, auth: s.auth } }, data, { TTL: 60 * 60 * 24, timeout: 4000 });
      } catch (e) {
        const code = (e as { statusCode?: number }).statusCode;
        if (code === 404 || code === 410) await prisma.pushSubscription.delete({ where: { id: s.id } }).catch(() => {});
      }
    }));
  } catch (e) {
    console.warn('[push] send failed:', e instanceof Error ? e.message : e);
  }
}
