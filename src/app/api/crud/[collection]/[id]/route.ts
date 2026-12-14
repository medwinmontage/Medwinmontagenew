import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAdmin } from '@/lib/session';
import { COLLECTIONS, CollectionKey } from '@/lib/collections';
import { pickFields } from '@/lib/crudFields';
import { publicChanged } from '@/lib/siteCache';
import { prepareCrud, releaseFiles } from '@/lib/crudRules';

type Ctx = { params: Promise<{ collection: string; id: string }> };

export async function PATCH(req: NextRequest, ctx: Ctx) {
  const params = await ctx.params;
  const key = params.collection as CollectionKey;
  const config = COLLECTIONS[key];
  if (!config) return NextResponse.json({ error: 'Unknown collection' }, { status: 404 });

  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const prepared = await prepareCrud(key, pickFields(config, await req.json().catch(() => ({}))), params.id);
  if ('error' in prepared) return NextResponse.json({ error: prepared.error }, { status: 400 });
  // @ts-expect-error - dynamic model access
  const before = key === 'portfolio' ? await prisma[config.model].findUnique({ where: { id: params.id } }) : null;
  // @ts-expect-error - dynamic model access
  const item = await prisma[config.model].update({ where: { id: params.id }, data: prepared.data });
  if (before) await releaseFiles([before.videoUrl !== item.videoUrl ? before.videoUrl : null, before.thumbnailUrl !== item.thumbnailUrl ? before.thumbnailUrl : null]);
  await publicChanged();
  return NextResponse.json(item);
}

export async function DELETE(req: NextRequest, ctx: Ctx) {
  const params = await ctx.params;
  const key = params.collection as CollectionKey;
  const config = COLLECTIONS[key];
  if (!config) return NextResponse.json({ error: 'Unknown collection' }, { status: 404 });

  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  // @ts-expect-error - dynamic model access
  const before = key === 'portfolio' ? await prisma[config.model].findUnique({ where: { id: params.id } }) : null;
  // @ts-expect-error - dynamic model access
  await prisma[config.model].delete({ where: { id: params.id } });
  if (before) await releaseFiles([before.videoUrl, before.thumbnailUrl]);
  await publicChanged();
  return NextResponse.json({ ok: true });
}
