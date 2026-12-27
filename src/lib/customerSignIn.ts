import 'server-only';
import type { Customer } from '@prisma/client';
import { SignJWT, jwtVerify } from 'jose';
import { prisma } from './prisma';
import { setCustomerSession } from './session';
import { phoneVariants } from './phone';
import type { GoogleIdentity } from './googleAuth';

// Anyone can type someone else's email or phone when registering with a password. So the first time the
// real owner proves it (by Google, or by a code sent to the phone), the old password stops working and
// anyone signed in with it is signed out.

export type SignIn = 'signed-in' | 'new' | 'suspended' | 'conflict';

async function start(c: Customer, change: Partial<Pick<Customer, 'googleId' | 'phoneVerifiedAt' | 'passwordHash' | 'authChangedAt'>> = {}) {
  await prisma.customer.update({ where: { id: c.id }, data: { ...change, lastLogin: new Date() } });
  await setCustomerSession({ sub: c.id, name: c.name, email: c.email });
}
const takeOver = () => ({ passwordHash: '', authChangedAt: new Date() });

export async function signInWithGoogle(g: GoogleIdentity): Promise<SignIn> {
  const linked = await prisma.customer.findUnique({ where: { googleId: g.sub } });
  if (linked) {
    if (linked.status === 'Suspended') return 'suspended';
    await start(linked);
    return 'signed-in';
  }
  const byEmail = await prisma.customer.findFirst({ where: { email: { equals: g.email, mode: 'insensitive' } } });
  if (!byEmail) return 'new';
  if (byEmail.status === 'Suspended') return 'suspended';
  // Already tied to another Google account, or to a phone someone else may have proved.
  if (byEmail.googleId || byEmail.phoneVerifiedAt) return 'conflict';
  await start(byEmail, { googleId: g.sub, ...takeOver() });
  return 'signed-in';
}

export const findByPhone = (phone: string) => prisma.customer.findFirst({ where: { phone: { in: phoneVariants(phone) } } });

/** Call only after the code sent to this phone was correct. */
export async function signInWithPhone(phone: string): Promise<SignIn> {
  const c = await findByPhone(phone);
  if (!c) return 'new';
  if (c.status === 'Suspended') return 'suspended';
  if (c.phoneVerifiedAt) { await start(c); return 'signed-in'; }
  // A Google account that typed this number without proving it. Do not open someone else's account.
  if (c.googleId) return 'conflict';
  await start(c, { phoneVerifiedAt: new Date(), ...takeOver() });
  return 'signed-in';
}

// ---- A short-lived signed note that says "this browser proved it owns this phone" (used to finish signing up) ----

export const PHONE_COOKIE = 'mm_phone_ok';
function key() {
  const base = process.env.CUSTOMER_JWT_SECRET;
  if ((!base || base.length < 16) && process.env.NODE_ENV === 'production') throw new Error('CUSTOMER_JWT_SECRET is not set.');
  return new TextEncoder().encode(`phone-ok:${base || 'dev-only-insecure'}`);
}
export const signPhone = (phone: string) => new SignJWT({ phone, p: 'phone' }).setProtectedHeader({ alg: 'HS256' }).setIssuedAt().setExpirationTime('20m').sign(key());
export async function readPhone(cookie: string | undefined): Promise<string | null> {
  if (!cookie) return null;
  try {
    const { payload } = await jwtVerify(cookie, key());
    return payload.p === 'phone' && typeof payload.phone === 'string' ? payload.phone : null;
  } catch { return null; }
}
