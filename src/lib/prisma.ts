import { PrismaClient } from '@prisma/client';

/**
 * Supabase's session pooler (port 5432) keeps one database connection for every client, even an idle one, and stops at 15.
 * On Vercel each server copy holds its own, so a few copies are enough to lock everyone out.
 * The transaction pooler (port 6543) shares connections between them. Any other database address is left as it is.
 */
export function databaseUrl(raw: string | undefined): string | undefined {
  if (!raw) return undefined;
  try {
    const url = new URL(raw);
    if (!url.hostname.endsWith('.pooler.supabase.com')) return raw;
    if (url.port === '5432' || url.port === '') url.port = '6543';
    if (url.port !== '6543') return raw;
    url.searchParams.set('pgbouncer', 'true'); // no prepared statements: they don't survive shared connections
    if (!url.searchParams.has('connection_limit')) url.searchParams.set('connection_limit', '3');
    if (!url.searchParams.has('pool_timeout')) url.searchParams.set('pool_timeout', '20');
    return url.toString();
  } catch {
    return raw;
  }
}

// Prevents creating a new PrismaClient on every hot-reload in dev
const globalForPrisma = globalThis as unknown as { prisma: PrismaClient | undefined };

const url = databaseUrl(process.env.DATABASE_URL);
export const prisma = globalForPrisma.prisma ?? new PrismaClient(url ? { datasourceUrl: url } : undefined);

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma;
