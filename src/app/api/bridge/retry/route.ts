import { NextRequest, NextResponse } from 'next/server';
import { timingSafeEqual } from 'crypto';
import { retryPending, bridgeStatus } from '@/lib/bridge';
import { requireAdmin } from '@/lib/session';

export const dynamic = 'force-dynamic';

const sameSecret = (a: string, b: string) => a.length === b.length && timingSafeEqual(Buffer.from(a), Buffer.from(b));

// Resends website submissions that have not reached the management site yet.
// Called by Vercel Cron (Authorization: Bearer $CRON_SECRET) or by a signed-in admin.
export async function GET(req: NextRequest) {
  const cron = process.env.CRON_SECRET;
  const auth = req.headers.get('authorization') || '';
  const byCron = !!cron && cron.length >= 16 && sameSecret(auth, `Bearer ${cron}`);
  if (!byCron && !(await requireAdmin())) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const status = bridgeStatus();
  if (!status.enabled) return NextResponse.json({ ok: false, missing: status.missing });
  return NextResponse.json({ ok: true, ...(await retryPending(50)) });
}
