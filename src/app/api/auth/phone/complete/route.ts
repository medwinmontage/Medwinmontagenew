import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { findByPhone, PHONE_COOKIE, readPhone } from '@/lib/customerSignIn';
import { placeholderEmail } from '@/lib/phone';
import { setCustomerSession } from '@/lib/session';
import { notify, TOPIC_ADMIN } from '@/lib/realtime';
import { guarded } from '@/lib/apiGuard';
import { firstError } from '@/lib/validators';

export const dynamic = 'force-dynamic';

const schema = z.object({ name: z.string().trim().min(2, 'Enter your full name.').max(100) }).strict();

/** Creates the account for a phone that was just proved with a code. */
export const POST = guarded('phone-complete', async (req: NextRequest) => {
  const phone = await readPhone(req.cookies.get(PHONE_COOKIE)?.value);
  if (!phone) return NextResponse.json({ error: 'This took too long. Ask for a new code.' }, { status: 401 });
  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: firstError(parsed.error) }, { status: 400 });
  if (await findByPhone(phone)) return NextResponse.json({ error: 'An account already uses this number. Ask for a new code to sign in.' }, { status: 409 });
  try {
    const now = new Date();
    const c = await prisma.customer.create({ data: { name: parsed.data.name, email: placeholderEmail(phone), phone, passwordHash: '', phoneVerifiedAt: now, lastLogin: now } });
    await setCustomerSession({ sub: c.id, name: c.name, email: c.email });
  } catch (err) {
    if ((err as { code?: string })?.code === 'P2002') return NextResponse.json({ error: 'An account already uses this number. Ask for a new code to sign in.' }, { status: 409 });
    throw err;
  }
  await notify(TOPIC_ADMIN);
  const res = NextResponse.json({ ok: true });
  res.cookies.delete(PHONE_COOKIE);
  return res;
});
