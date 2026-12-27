import { NextRequest, NextResponse } from 'next/server';
import { requestCode } from '@/lib/phoneCodes';
import { clientKey } from '@/lib/rateLimit';
import { guarded } from '@/lib/apiGuard';

export const dynamic = 'force-dynamic';

/** Sends a sign-in code by SMS. Says the same thing whether or not the number has an account. */
export const POST = guarded('phone-send', async (req: NextRequest) => {
  const { phone } = ((await req.json().catch(() => null)) ?? {}) as { phone?: unknown };
  const r = await requestCode(typeof phone === 'string' ? phone.slice(0, 25) : '', clientKey(req));
  return r.ok ? NextResponse.json({ ok: true, wait: r.wait }) : NextResponse.json({ error: r.error }, { status: r.status });
});
