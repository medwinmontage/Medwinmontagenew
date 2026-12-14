import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { pushAccount } from '@/lib/pushAuth';
import { guarded } from '@/lib/apiGuard';

export const dynamic = 'force-dynamic';

// Called just before logging out, so a shared device stops receiving that account's notifications.
export const POST = guarded('push-unsubscribe', async (req: NextRequest) => {
  const body = await req.json().catch(() => null) as { kind?: string; endpoint?: string } | null;
  if (!body?.endpoint || typeof body.endpoint !== 'string') return NextResponse.json({ ok: true });
  const who = await pushAccount(body.kind);
  if (!who) return NextResponse.json({ ok: true });
  await prisma.pushSubscription.deleteMany({ where: { endpoint: body.endpoint, kind: who.kind, accountId: who.accountId } });
  return NextResponse.json({ ok: true });
});
