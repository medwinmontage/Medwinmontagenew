import { NextRequest, NextResponse } from 'next/server';
import { confirmCode } from '@/lib/phoneCodes';
import { PHONE_COOKIE, signInWithPhone, signPhone } from '@/lib/customerSignIn';
import { shortCookie } from '@/lib/googleAuth';
import { rateLimit, clientKey } from '@/lib/rateLimit';
import { guarded } from '@/lib/apiGuard';

export const dynamic = 'force-dynamic';

/** Checks the code. An existing customer is signed in; a new one is asked for a name next. */
export const POST = guarded('phone-verify', async (req: NextRequest) => {
  if (!rateLimit(`phone-verify:${clientKey(req)}`, 30, 10 * 60 * 1000).ok) return NextResponse.json({ error: 'Too many attempts. Try again later.' }, { status: 429 });
  const { phone, code } = ((await req.json().catch(() => null)) ?? {}) as { phone?: unknown; code?: unknown };
  const r = await confirmCode(typeof phone === 'string' ? phone.slice(0, 25) : '', typeof code === 'string' ? code.trim() : '');
  if (!r.ok) return NextResponse.json({ error: r.error }, { status: r.status });

  const result = await signInWithPhone(r.phone);
  if (result === 'suspended') return NextResponse.json({ error: 'This account has been suspended. Please contact us.' }, { status: 403 });
  if (result === 'conflict') return NextResponse.json({ error: 'This number belongs to an account that signs in with Google. Press “Continue with Google”.' }, { status: 409 });
  const res = NextResponse.json({ ok: true, isNew: result === 'new' });
  if (result === 'new') res.cookies.set(PHONE_COOKIE, await signPhone(r.phone), shortCookie(20 * 60));
  return res;
});
