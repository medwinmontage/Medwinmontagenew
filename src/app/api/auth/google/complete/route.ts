import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { readPending, GOOGLE_PENDING_COOKIE } from '@/lib/googleAuth';
import { findByPhone } from '@/lib/customerSignIn';
import { confirmCode } from '@/lib/phoneCodes';
import { smsEnabled } from '@/lib/otpSms';
import { canonicalPhone, isIndianMobile } from '@/lib/phone';
import { setCustomerSession } from '@/lib/session';
import { notify, TOPIC_ADMIN } from '@/lib/realtime';
import { rateLimit, clientKey } from '@/lib/rateLimit';
import { guarded } from '@/lib/apiGuard';
import { firstError } from '@/lib/validators';

export const dynamic = 'force-dynamic';

// The email and Google id come only from the signed cookie written after Google's signature was checked.
const schema = z.object({
  name: z.string().trim().min(2, 'Enter your full name.').max(100),
  phone: z.string().trim().max(25),
  code: z.string().trim().max(8).optional(),
}).strict();

export const POST = guarded('google-complete', async (req: NextRequest) => {
  if (!rateLimit(`google-complete:${clientKey(req)}`, 20, 10 * 60 * 1000).ok) return NextResponse.json({ error: 'Too many attempts. Try again later.' }, { status: 429 });
  const p = await readPending(req.cookies.get(GOOGLE_PENDING_COOKIE)?.value);
  if (!p) return NextResponse.json({ error: 'Your Google sign-in has expired. Press “Continue with Google” again.' }, { status: 401 });
  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: firstError(parsed.error) }, { status: 400 });
  const phone = canonicalPhone(parsed.data.phone);
  if (!phone) return NextResponse.json({ error: 'Enter a 10-digit mobile number, or include the country code, for example +971.' }, { status: 400 });

  // Indian numbers are checked with an SMS code once SMS is switched on.
  let verified = false;
  if (smsEnabled() && isIndianMobile(phone)) {
    if (!parsed.data.code) return NextResponse.json({ error: 'Enter the code sent to your phone.', needCode: true }, { status: 400 });
    const r = await confirmCode(phone, parsed.data.code);
    if (!r.ok) return NextResponse.json({ error: r.error }, { status: r.status });
    verified = true;
  }
  const taken = NextResponse.json({ error: 'An account already uses this phone number. Sign in with that phone number, or enter another one.' }, { status: 409 });
  if (await findByPhone(phone)) return taken;
  try {
    const now = new Date();
    const c = await prisma.customer.create({ data: { name: parsed.data.name, email: p.email, phone, googleId: p.sub, passwordHash: '', phoneVerifiedAt: verified ? now : null, lastLogin: now } });
    await setCustomerSession({ sub: c.id, name: c.name, email: c.email });
  } catch (err) {
    if ((err as { code?: string })?.code === 'P2002') return NextResponse.json({ error: 'An account with this email or phone already exists. Press “Continue with Google” again.' }, { status: 409 });
    throw err;
  }
  await notify(TOPIC_ADMIN);
  const res = NextResponse.json({ ok: true, next: p.next });
  res.cookies.delete(GOOGLE_PENDING_COOKIE);
  return res;
});
