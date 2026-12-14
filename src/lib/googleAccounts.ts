import 'server-only';
import { prisma } from './prisma';
import { setCustomerSession, setCrewSession } from './session';
import { createNotification } from './notifications';
import type { GoogleIdentity, GoogleKind } from './googleAuth';

export type ResolveResult =
  | { status: 'signed-in'; id: string; linked: boolean }
  | { status: 'needs-phone' }
  | { status: 'suspended' }
  | { status: 'conflict' };

/**
 * Finds the account that belongs to this Google identity and signs it in.
 *  • Already linked (same Google id)            → sign in.
 *  • An account has the same (verified) email   → link Google to it, sign in, and tell the owner it was linked.
 *  • That account is already linked to ANOTHER Google id → refuse (never silently re-link).
 *  • Nobody yet                                  → the visitor must add a phone number to finish signing up.
 */
export async function resolveGoogleAccount(g: GoogleIdentity, kind: GoogleKind): Promise<ResolveResult> {
  if (kind === 'customer') {
    let c = await prisma.customer.findUnique({ where: { googleId: g.sub } });
    let linked = false;
    if (!c) {
      const byEmail = await prisma.customer.findFirst({ where: { email: { equals: g.email, mode: 'insensitive' } } });
      if (!byEmail) return { status: 'needs-phone' };
      if (byEmail.googleId && byEmail.googleId !== g.sub) return { status: 'conflict' };
      c = byEmail; linked = true;
    }
    if (c.status === 'Suspended') return { status: 'suspended' };
    await prisma.customer.update({ where: { id: c.id }, data: { lastLogin: new Date(), ...(linked ? { googleId: g.sub } : {}) } });
    await setCustomerSession({ sub: c.id, name: c.name, email: c.email });
    if (linked) await createNotification({ to: 'customer', toId: c.id, title: 'Google sign-in added', body: `You can now log in with Google (${g.email}). If this wasn't you, reset your password and contact us.`, link: '/account' });
    return { status: 'signed-in', id: c.id, linked };
  }

  let a = await prisma.crewAccount.findUnique({ where: { googleId: g.sub } });
  let linked = false;
  if (!a) {
    const byEmail = await prisma.crewAccount.findFirst({ where: { email: { equals: g.email, mode: 'insensitive' } } });
    if (!byEmail) return { status: 'needs-phone' };
    if (byEmail.googleId && byEmail.googleId !== g.sub) return { status: 'conflict' };
    a = byEmail; linked = true;
  }
  await prisma.crewAccount.update({ where: { id: a.id }, data: { lastLogin: new Date(), ...(linked ? { googleId: g.sub } : {}) } });
  await setCrewSession({ sub: a.id, name: a.name, email: a.email });
  if (linked) await createNotification({ to: 'crew', toId: a.id, title: 'Google sign-in added', body: `You can now log in with Google (${g.email}).`, link: '/crew' });
  return { status: 'signed-in', id: a.id, linked };
}
