import 'server-only';
import { createHmac, timingSafeEqual } from 'crypto';
import type { Prisma } from '@prisma/client';
import { prisma } from './prisma';

/**
 * Bridge to the Medwin Montage management site (Supabase project of the Client/Crew/Admin platform).
 *
 *  OUT  Every new event booking, service request, quote request and crew application is sent to the
 *       management site's Website Inbox (Postgres function public.website_intake, migration 0014), where
 *       an admin accepts it. The website never waits for this: the row is stored here first and sent after
 *       the response; anything that fails is retried later (cron + every new submission).
 *  IN   When the admin accepts / hires / declines, or a project's video changes status, the management
 *       site calls POST /api/bridge/inbound. The customer sees the new status and gets a notification.
 *
 * Both directions are signed: hex(HMAC-SHA256(BRIDGE_SECRET, "<unix seconds>.<message>")), valid for 5 minutes.
 *
 * Settings (Vercel → Environment Variables), all three needed to switch it on:
 *   MANAGEMENT_SUPABASE_URL       https://<management-project-ref>.supabase.co
 *   MANAGEMENT_SUPABASE_ANON_KEY  that project's anon/public key (the intake function is the only thing it can call)
 *   BRIDGE_SECRET                 32+ random characters, the same value given to configure_website_bridge() there
 */

export type BridgeKind = 'booking' | 'service_request' | 'quote' | 'crew_application';
export const BRIDGE_KINDS: readonly BridgeKind[] = ['booking', 'service_request', 'quote', 'crew_application'];
const MAX_AGE_S = 300;
const MAX_ATTEMPTS = 12;

const cfg = () => ({
  url: (process.env.MANAGEMENT_SUPABASE_URL || '').replace(/\/+$/, ''),
  key: process.env.MANAGEMENT_SUPABASE_ANON_KEY || '',
  secret: process.env.BRIDGE_SECRET || '',
});

export function bridgeEnabled(): boolean {
  const c = cfg();
  return !!(c.url && c.key && c.secret.length >= 32);
}
/** For /api/health: what is missing, without revealing any value. */
export function bridgeStatus(): { enabled: boolean; missing: string[] } {
  const c = cfg();
  const missing = [
    !c.url && 'MANAGEMENT_SUPABASE_URL',
    !c.key && 'MANAGEMENT_SUPABASE_ANON_KEY',
    c.secret.length < 32 && 'BRIDGE_SECRET (32+ characters)',
  ].filter(Boolean) as string[];
  return { enabled: missing.length === 0, missing };
}

export function bridgeSign(ts: number, message: string, secret = cfg().secret): string {
  return createHmac('sha256', secret).update(`${ts}.${message}`).digest('hex');
}

/** Checks a signature from the management site. Returns false for anything stale, malformed or wrong. */
export function bridgeVerify(tsHeader: string | null, sigHeader: string | null, message: string, now = Date.now()): boolean {
  const { secret } = cfg();
  if (secret.length < 32 || !tsHeader || !sigHeader || !/^\d{9,12}$/.test(tsHeader) || !/^[0-9a-f]{64}$/i.test(sigHeader)) return false;
  const ts = Number(tsHeader);
  if (Math.abs(now / 1000 - ts) > MAX_AGE_S) return false;
  const want = Buffer.from(bridgeSign(ts, message, secret), 'hex');
  const got = Buffer.from(sigHeader.toLowerCase(), 'hex');
  return want.length === got.length && timingSafeEqual(want, got);
}

export type IntakePayload = {
  kind: BridgeKind; ref: string; name: string; email?: string | null; phone?: string | null;
  summary?: string; details?: Record<string, unknown>; created_at?: string;
};

const clip = (v: unknown, n: number) => (v === null || v === undefined ? undefined : String(v).slice(0, n));

/** Sends one stored event to the management site. Never throws. */
async function deliver(id: string): Promise<boolean> {
  const ev = await prisma.bridgeEvent.findUnique({ where: { id } }).catch(() => null);
  if (!ev || ev.doneAt || ev.direction !== 'out') return !!ev?.doneAt;
  const c = cfg();
  const payload = JSON.stringify(ev.payload);
  const ts = Math.floor(Date.now() / 1000);
  let error = '';
  try {
    const res = await fetch(`${c.url}/rest/v1/rpc/website_intake`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', apikey: c.key, Authorization: `Bearer ${c.key}` },
      body: JSON.stringify({ p_payload: payload, p_ts: ts, p_sig: bridgeSign(ts, payload, c.secret) }),
      signal: AbortSignal.timeout(8000),
      cache: 'no-store',
    });
    if (res.ok) {
      await prisma.bridgeEvent.update({ where: { id }, data: { doneAt: new Date(), attempts: { increment: 1 }, lastError: null } });
      return true;
    }
    const text = await res.text().catch(() => '');
    error = `HTTP ${res.status}: ${text.slice(0, 200)}`;
  } catch (e) {
    error = e instanceof Error ? e.message : String(e);
  }
  await prisma.bridgeEvent.update({ where: { id }, data: { attempts: { increment: 1 }, lastError: error.slice(0, 300) } }).catch(() => {});
  console.warn(`[bridge] could not send ${ev.kind} ${ev.ref}: ${error.slice(0, 200)}`);
  return false;
}

/** Sends events that have not reached the management site yet (oldest first). */
export async function retryPending(limit = 20): Promise<{ sent: number; failed: number; waiting: number }> {
  if (!bridgeEnabled()) return { sent: 0, failed: 0, waiting: 0 };
  const due = await prisma.bridgeEvent.findMany({
    where: { direction: 'out', doneAt: null, attempts: { lt: MAX_ATTEMPTS } },
    orderBy: { createdAt: 'asc' }, take: limit, select: { id: true },
  });
  let sent = 0;
  for (const { id } of due) if (await deliver(id)) sent++;
  const waiting = await prisma.bridgeEvent.count({ where: { direction: 'out', doneAt: null } });
  return { sent, failed: due.length - sent, waiting };
}

/**
 * Queues a new website submission for the management Website Inbox and sends it after the response has gone out.
 * Call it AFTER the booking / request has been saved. It never throws and never slows the visitor down.
 */
export async function queueForManagement(p: IntakePayload): Promise<void> {
  if (!bridgeEnabled()) return;
  try {
    // JSON round-trip: drops undefined values and Dates become strings, so what is stored is exactly what gets signed.
    const payload = JSON.parse(JSON.stringify({
      kind: p.kind, ref: p.ref,
      name: clip(p.name, 120), email: clip(p.email, 200), phone: clip(p.phone, 40), summary: clip(p.summary, 500),
      details: p.details ?? {}, created_at: p.created_at ?? new Date().toISOString(),
    })) as Prisma.InputJsonObject;
    const ev = await prisma.bridgeEvent.create({ data: { direction: 'out', kind: p.kind, ref: p.ref, payload } });
    const work = async () => { await deliver(ev.id); await retryPending(5); };
    // after() runs once the response is sent (Next 15). Outside a request (tests, scripts) just run it.
    try {
      const { after } = await import('next/server');
      after(work);
    } catch {
      void work();
    }
  } catch (e) {
    console.warn('[bridge] could not queue', p.kind, p.ref, e instanceof Error ? e.message : e);
  }
}

/** The message the management site signs for an inbound update (see website_dispatch() in migration 0014). */
export function inboundMessage(b: { event_id: string; kind: string; ref: string; status: string; message: string }): string {
  return `${b.event_id}\n${b.kind}\n${b.ref}\n${b.status}\n${b.message}`;
}
