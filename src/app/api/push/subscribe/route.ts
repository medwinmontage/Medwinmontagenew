import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { pushAccount } from '@/lib/pushAuth';
import { guarded } from '@/lib/apiGuard';
import { rateLimit, clientKey } from '@/lib/rateLimit';

export const dynamic = 'force-dynamic';

const schema = z.object({
  kind: z.enum(['admin', 'customer', 'crew']),
  subscription: z.object({
    endpoint: z.string().url().max(1000).refine((u) => u.startsWith('https://'), 'Push endpoints must be https'),
    keys: z.object({ p256dh: z.string().min(10).max(200), auth: z.string().min(6).max(100) }),
  }),
});

export const POST = guarded('push-subscribe', async (req: NextRequest) => {
  if (!rateLimit(`push:${clientKey(req)}`, 30, 60 * 60 * 1000).ok) return NextResponse.json({ error: 'Too many requests' }, { status: 429 });
  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: 'Invalid request' }, { status: 400 });
  const who = await pushAccount(parsed.data.kind);
  if (!who) return NextResponse.json({ error: 'Please log in first.' }, { status: 401 });
  const { endpoint, keys } = parsed.data.subscription;
  const userAgent = (req.headers.get('user-agent') || '').slice(0, 200);
  await prisma.pushSubscription.upsert({
    where: { endpoint_kind: { endpoint, kind: who.kind } },
    create: { kind: who.kind, accountId: who.accountId, endpoint, p256dh: keys.p256dh, auth: keys.auth, userAgent },
    update: { accountId: who.accountId, p256dh: keys.p256dh, auth: keys.auth, userAgent },
  });
  return NextResponse.json({ ok: true });
});
