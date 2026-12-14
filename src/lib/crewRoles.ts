import 'server-only';
import { prisma } from './prisma';
import { DEFAULT_CREW_ROLES } from './crewRoleDefaults';

/**
 * The roles shown on "Join as Crew" (Admin → Crew Roles). On the very first run the default list is added once, so an existing
 * site keeps working without re-seeding; after that the admin owns the list (even an empty one). If the database cannot be read
 * the default list is used, so the form never breaks.
 */
export async function getCrewRoles(): Promise<string[]> {
  try {
    const rows = await prisma.crewRole.findMany({ where: { enabled: true }, orderBy: { order: 'asc' } });
    const names = Array.from(new Set(rows.map((r: { name: string }) => r.name.trim()).filter(Boolean)));
    if (names.length) return names;
    if ((await prisma.crewRole.count()) > 0) return [];
    const content = await prisma.siteContent.findUnique({ where: { id: 'singleton' }, select: { crewRolesInitialized: true } });
    if (content?.crewRolesInitialized) return [];
    await prisma.crewRole.createMany({ data: DEFAULT_CREW_ROLES.map((name, order) => ({ name, order })) });
    await prisma.siteContent.update({ where: { id: 'singleton' }, data: { crewRolesInitialized: true } }).catch(() => {});
    return [...DEFAULT_CREW_ROLES];
  } catch (err) {
    console.error(`[db] crew roles failed${(err as { code?: string })?.code ? ` (${(err as { code?: string }).code})` : ''}; using the default list.`);
    return [...DEFAULT_CREW_ROLES];
  }
}
