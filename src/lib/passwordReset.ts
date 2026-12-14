import 'server-only';
import crypto from 'crypto';
import { prisma } from './prisma';

export const RESET_MINUTES = 15;
export const RESET_MAX_ATTEMPTS = 5;
export const RESET_RESEND_GAP_MS = 60_000;

export type ResetKind = 'customer' | 'crew';
export type ResetAccount = { id: string; name: string; email: string };

function key(): string {
  const v = process.env.CUSTOMER_JWT_SECRET;
  if (!v || v.length < 16) {
    if (process.env.NODE_ENV === 'production') throw new Error('CUSTOMER_JWT_SECRET is not set (or is shorter than 16 characters).');
    return 'pw-reset:dev-only-insecure';
  }
  return `pw-reset:${v}`;
}

export const newCode = () => String(crypto.randomInt(0, 1_000_000)).padStart(6, '0');
export const hashCode = (kind: ResetKind, accountId: string, code: string) =>
  crypto.createHmac('sha256', key()).update(`${kind}:${accountId}:${code}`).digest('hex');
export function sameHash(a: string, b: string): boolean {
  const x = Buffer.from(a), y = Buffer.from(b);
  return x.length === y.length && crypto.timingSafeEqual(x, y);
}

/** Finds the account by the email or phone the person typed. Emails may have been saved in any letter case. */
export async function findResetAccount(kind: ResetKind, identifier: string): Promise<ResetAccount | null> {
  const id = identifier.trim();
  const lower = id.toLowerCase();
  if (kind === 'customer') {
    const c = await prisma.customer.findFirst({ where: { OR: [{ email: lower }, { email: id }, { phone: id }] } });
    return c && c.status !== 'Suspended' ? { id: c.id, name: c.name, email: c.email } : null;
  }
  const c = await prisma.crewAccount.findFirst({ where: { OR: [{ email: lower }, { phone: id }] } });
  return c ? { id: c.id, name: c.name, email: c.email } : null;
}
