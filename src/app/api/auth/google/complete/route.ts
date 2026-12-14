import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { readPending, GOOGLE_PENDING_COOKIE } from '@/lib/googleAuth';
import { setCustomerSession, setCrewSession } from '@/lib/session';
import { createNotification } from '@/lib/notifications';
import { rateLimit, clientKey } from '@/lib/rateLimit';
import { guarded } from '@/lib/apiGuard';
import { firstError } from '@/lib/validators';

export const dynamic = 'force-dynamic';

// Only these two fields come from the form. The email and Google id come ONLY from the signed cookie
// that the callback wrote after checking Google's signature.
const schema = z.object({
  name: z.string().trim().min(2, 'Please enter your full name.').max(100),
  phone: z.string().trim().regex(/^\+?[0-9][0-9\s\-()]{6,17}$/, 'Please enter a valid phone number.'),
}).strict();

const taken = (kind: string) => NextResponse.json({ error: kind === 'crew'
  ? 'A crew account already uses this phone number. Log in with it, or use another number.'
  : 'An account already uses this phone number. Log in with it, or use another number.' }, { status: 409 });

export const POST = guarded('google-complete', async (req: NextRequest) => {
  if (!rateLimit(`google-complete:${clientKey(req)}`, 10, 10 * 60 * 1000).ok) {
    return NextResponse.json({ error: 'Too many attempts — please try again later.' }, { status: 429 });
  }
  const p = await readPending(req.cookies.get(GOOGLE_PENDING_COOKIE)?.value);
  if (!p) return NextResponse.json({ error: 'Your Google sign-in has expired. Please press "Continue with Google" again.' }, { status: 401 });
  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: firstError(parsed.error) }, { status: 400 });
  const { name, phone } = parsed.data;
  const now = new Date();

  let id: string;
  try {
    if (p.kind === 'customer') {
      // Someone may have registered this email in the meantime: never create a second account for it.
      if (await prisma.customer.findFirst({ where: { OR: [{ googleId: p.sub }, { email: { equals: p.email, mode: 'insensitive' } }] } })) {
        return NextResponse.json({ error: 'An account with this email already exists. Please press "Continue with Google" again to log in.' }, { status: 409 });
      }
      if (await prisma.customer.findUnique({ where: { phone } })) return taken('customer');
      const c = await prisma.customer.create({ data: { name, email: p.email, phone, googleId: p.sub, passwordHash: '', lastLogin: now } });
      id = c.id;
      await setCustomerSession({ sub: c.id, name: c.name, email: c.email });
      await createNotification({ to: 'admin', title: 'New customer account', body: `${c.name} (${c.email}) signed up with Google.`, link: '/admin/customers', actor: { kind: 'customer', id: c.id, name: c.name } });
      await createNotification({ to: 'customer', toId: c.id, title: 'Welcome!', body: 'Your account is ready. Updates about your bookings and requests will appear here.', link: '/account' });
    } else {
      if (await prisma.crewAccount.findFirst({ where: { OR: [{ googleId: p.sub }, { email: { equals: p.email, mode: 'insensitive' } }] } })) {
        return NextResponse.json({ error: 'A crew account with this email already exists. Please press "Continue with Google" again to log in.' }, { status: 409 });
      }
      if (await prisma.crewAccount.findUnique({ where: { phone } })) return taken('crew');
      const a = await prisma.crewAccount.create({ data: { name, email: p.email, phone, googleId: p.sub, passwordHash: '', lastLogin: now } });
      id = a.id;
      await setCrewSession({ sub: a.id, name: a.name, email: a.email });
      await createNotification({ to: 'admin', title: 'New crew account', body: `${a.name} (${a.email}) signed up with Google to join as crew.`, link: '/admin/crew', actor: { kind: 'crew', id: a.id, name: a.name } });
    }
  } catch (err) {
    if ((err as { code?: string })?.code === 'P2002') return taken(p.kind);
    throw err;
  }

  const res = NextResponse.json({ ok: true, id, next: p.next });
  res.cookies.delete(GOOGLE_PENDING_COOKIE);
  return res;
});
