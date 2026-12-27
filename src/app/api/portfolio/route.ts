import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAdmin } from '@/lib/session';
import { firstError, portfolioSchema } from '@/lib/validators';
import { notify, TOPIC_PUBLIC } from '@/lib/realtime';

export const dynamic = 'force-dynamic';

// Admin only. The public pages read the portfolio on the server.
export async function GET() {
  if (!(await requireAdmin())) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  return NextResponse.json(await prisma.portfolioItem.findMany({ orderBy: { order: 'asc' } }));
}

/** New items go first, so the latest work leads the page. */
export async function POST(req: NextRequest) {
  if (!(await requireAdmin())) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const parsed = portfolioSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: firstError(parsed.error) }, { status: 400 });
  await prisma.portfolioItem.updateMany({ data: { order: { increment: 1 } } });
  const item = await prisma.portfolioItem.create({ data: { ...parsed.data, order: 0 } });
  await notify(TOPIC_PUBLIC);
  return NextResponse.json(item);
}
