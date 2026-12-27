import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAdmin } from '@/lib/session';
import { firstError, portfolioPatchSchema } from '@/lib/validators';
import { deletePublicFile } from '@/lib/storage';
import { notify, TOPIC_PUBLIC } from '@/lib/realtime';

type Ctx = { params: { id: string } };

export async function PATCH(req: NextRequest, { params }: Ctx) {
  if (!(await requireAdmin())) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const parsed = portfolioPatchSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: firstError(parsed.error) }, { status: 400 });
  const before = await prisma.portfolioItem.findUnique({ where: { id: params.id } });
  if (!before) return NextResponse.json({ error: 'This item was already deleted.' }, { status: 404 });
  const item = await prisma.portfolioItem.update({ where: { id: params.id }, data: parsed.data });
  // A replaced file is removed from storage, so it does not use up the free space.
  if (before.videoUrl !== item.videoUrl) await deletePublicFile(before.videoUrl);
  if (before.thumbnailUrl !== item.thumbnailUrl) await deletePublicFile(before.thumbnailUrl);
  await notify(TOPIC_PUBLIC);
  return NextResponse.json(item);
}

export async function DELETE(_req: NextRequest, { params }: Ctx) {
  if (!(await requireAdmin())) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const item = await prisma.portfolioItem.findUnique({ where: { id: params.id } });
  if (item) {
    await prisma.portfolioItem.delete({ where: { id: params.id } });
    await deletePublicFile(item.videoUrl);
    await deletePublicFile(item.thumbnailUrl);
    await notify(TOPIC_PUBLIC);
  }
  return NextResponse.json({ ok: true });
}
