import 'server-only';
import { prisma } from './prisma';
import { ownedKey, deleteOwnedFile } from './storage';
import { isSafeExternalUrl } from './links';
import type { CollectionKey } from './collections';

type Prepared = { data: Record<string, unknown> } | { error: string };

/** Extra checks for specific collections (on top of the field whitelist in crudFields.ts). */
export async function prepareCrud(key: CollectionKey, data: Record<string, unknown>, selfId?: string): Promise<Prepared> {
  const out = { ...data };
  if (key === 'portfolio') {
    for (const f of ['videoUrl', 'thumbnailUrl'] as const) {
      const v = out[f];
      if (typeof v !== 'string') continue;
      const url = v.trim();
      out[f] = url;
      if (url && !ownedKey(url) && !isSafeExternalUrl(url)) return { error: 'Please use a link that starts with https:// — or upload the file with the Upload button.' };
    }
  }
  if (key === 'crewRoles' && typeof out.name === 'string') {
    const name = out.name.replace(/\s+/g, ' ').trim().slice(0, 80);
    out.name = name;
    if (name) {
      const same = (await prisma.crewRole.findMany({})).find((r: { id: string; name: string }) => r.id !== selfId && r.name.trim().toLowerCase() === name.toLowerCase());
      if (same) return { error: `There is already a role called "${same.name}".` };
    }
  }
  return { data: out };
}

/** True while some other record still points at this stored file. */
async function stillUsed(url: string): Promise<boolean> {
  const counts = await Promise.all([
    prisma.portfolioItem.count({ where: { OR: [{ videoUrl: url }, { thumbnailUrl: url }] } }),
    prisma.video.count({ where: { OR: [{ url }, { posterUrl: url }] } }),
    prisma.banner.count({ where: { OR: [{ imageUrl: url }, { mobileImageUrl: url }] } }),
  ]);
  return counts.some((n) => n > 0);
}

/** After a portfolio item changed or was deleted: remove files it no longer uses (and nobody else uses). */
export async function releaseFiles(urls: (string | null | undefined)[]): Promise<void> {
  for (const url of new Set(urls.filter((u): u is string => !!u))) {
    if (ownedKey(url) && !(await stillUsed(url))) await deleteOwnedFile(url);
  }
}
