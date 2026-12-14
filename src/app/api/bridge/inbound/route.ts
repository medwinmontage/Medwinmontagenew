import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { bridgeEnabled, bridgeVerify, inboundMessage } from '@/lib/bridge';
import { normalizeStatus, STATUS_HELP } from '@/lib/status';
import { notify, TOPIC_ADMIN, customerTopic, crewTopic } from '@/lib/realtime';
import { createNotification } from '@/lib/notifications';
import { rateLimit, clientKey } from '@/lib/rateLimit';

export const dynamic = 'force-dynamic';

// Status updates from the management site (signed — see lib/bridge.ts and migration 0014 there).
// The management site sends one of these neutral statuses; each kind of record maps it to its own words.
const body = z.object({
  event_id: z.string().uuid(),
  kind: z.enum(['booking', 'service_request', 'quote', 'crew_application']),
  ref: z.string().regex(/^[A-Za-z0-9_-]{1,40}$/),
  status: z.enum(['Processing', 'Completed', 'Cancelled', 'Rejected', 'Hired']),
  message: z.string().max(500).default(''),
});

const QUOTE_STATUS = { Processing: 'Quoted', Completed: 'Closed', Cancelled: 'Closed', Rejected: 'Closed', Hired: null } as const;
const CREW_STATUS = { Processing: 'Reviewing', Completed: null, Cancelled: null, Rejected: 'Rejected', Hired: 'Hired' } as const;

export async function POST(req: NextRequest) {
  if (!rateLimit(`bridge-in:${clientKey(req)}`, 120, 60 * 1000).ok) return NextResponse.json({ error: 'Too many requests' }, { status: 429 });
  if (!bridgeEnabled()) return NextResponse.json({ error: 'Bridge is not configured on the website' }, { status: 503 });

  const raw = await req.text();
  if (raw.length > 8000) return NextResponse.json({ error: 'Too large' }, { status: 413 });
  let parsedJson: unknown;
  try { parsedJson = JSON.parse(raw); } catch { return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 }); }
  const parsed = body.safeParse(parsedJson);
  if (!parsed.success) return NextResponse.json({ error: 'Invalid payload' }, { status: 400 });
  const b = parsed.data;
  // The signature covers every field we act on.
  if (!bridgeVerify(req.headers.get('x-mm-timestamp'), req.headers.get('x-mm-signature'), inboundMessage(b))) {
    return NextResponse.json({ error: 'Bad signature' }, { status: 401 });
  }

  // Apply each management event once, even if it is delivered again.
  try {
    await prisma.bridgeEvent.create({ data: { id: b.event_id, direction: 'in', kind: b.kind, ref: b.ref, payload: b } });
  } catch (e) {
    if ((e as { code?: string })?.code === 'P2002') return NextResponse.json({ ok: true, duplicate: true });
    throw e;
  }

  const note = b.message.trim();
  let applied = false;

  if (b.kind === 'booking' || b.kind === 'service_request') {
    const status = b.status === 'Hired' ? null : b.status;
    const isBooking = b.kind === 'booking';
    const row = isBooking
      ? await prisma.booking.findUnique({ where: { ref: b.ref } })
      : await prisma.lead.findUnique({ where: { ref: b.ref } });
    if (row && status) {
      const current = normalizeStatus(row.status);
      const changed = current !== status;
      const data = changed ? { status, previousStatus: current, statusUpdatedAt: new Date() } : {};
      if (changed) {
        if (isBooking) await prisma.booking.update({ where: { id: row.id }, data });
        else await prisma.lead.update({ where: { id: row.id }, data });
      }
      await notify(TOPIC_ADMIN, row.customerId && customerTopic(row.customerId));
      if (row.customerId) {
        await createNotification({
          to: 'customer', toId: row.customerId, link: '/account',
          title: changed ? `Your ${isBooking ? 'booking' : 'request'} ${row.ref} is now ${status}` : `Update on ${row.ref}`,
          body: note || STATUS_HELP[status],
        });
      }
      applied = true;
    }
  } else if (b.kind === 'quote') {
    const status = QUOTE_STATUS[b.status];
    const row = await prisma.quoteRequest.findUnique({ where: { ref: b.ref } });
    if (row && status) {
      if (row.status !== status) await prisma.quoteRequest.update({ where: { id: row.id }, data: { status } });
      await notify(TOPIC_ADMIN, row.customerId && customerTopic(row.customerId));
      if (row.customerId) await createNotification({ to: 'customer', toId: row.customerId, link: '/account', title: `Quote request ${row.ref}: ${status}`, body: note || undefined });
      applied = true;
    }
  } else {
    const status = CREW_STATUS[b.status];
    const row = await prisma.crewApplication.findUnique({ where: { ref: b.ref } });
    if (row && status) {
      if (row.status !== status) await prisma.crewApplication.update({ where: { id: row.id }, data: { status } });
      await notify(TOPIC_ADMIN, row.crewAccountId && crewTopic(row.crewAccountId));
      if (row.crewAccountId) await createNotification({ to: 'crew', toId: row.crewAccountId, link: '/crew', title: `Your application ${row.ref}: ${status}`, body: note || undefined });
      applied = true;
    }
  }

  await prisma.bridgeEvent.update({ where: { id: b.event_id }, data: { doneAt: new Date(), attempts: 1, lastError: applied ? null : 'No matching record on the website' } });
  // 200 even when the record was deleted here: resending would not help.
  return NextResponse.json({ ok: true, applied });
}
