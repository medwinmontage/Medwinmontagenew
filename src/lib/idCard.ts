import 'server-only';

/**
 * Medwin Montage ID cards. The card lives in the management site's database (migration 0019_id_cards);
 * the QR printed on it opens https://medwinmontage.com/id/<code>. This asks the management site's
 * public function id_card_public(<code>) — the website stores nothing about the person.
 *
 * Uses the same settings as the bridge: MANAGEMENT_SUPABASE_URL and MANAGEMENT_SUPABASE_ANON_KEY.
 */

export type IdCardDetails = {
  phone: string | null;
  emergency_phone: string | null;
  date_of_birth: string | null;
  blood_group: string | null;
  father_name: string | null;
  mother_name: string | null;
  native_place: string | null;
  home_address: string | null;
};

export type IdCardResult =
  | {
      valid: true;
      status: 'active';
      kind: 'founder' | 'manager' | 'crew';
      role: string;
      designation: string | null;
      id_number: string;
      full_name: string;
      photo_url: string | null;
      issued_at: string;
      details: IdCardDetails | null;
    }
  | { valid: false; status: 'cancelled'; id_number?: string }
  | { valid: false; status: 'not_found' }
  | { valid: false; status: 'unavailable' };

export const ID_CODE_RE = /^[0-9a-f]{32}$/;
const PHOTO_RE = /^[0-9a-zA-Z-]+\.(png|jpe?g|webp)$/;

const cfg = () => ({
  url: (process.env.MANAGEMENT_SUPABASE_URL || '').replace(/\/+$/, ''),
  key: process.env.MANAGEMENT_SUPABASE_ANON_KEY || '',
});

const str = (v: unknown): string | null => (typeof v === 'string' && v.trim() ? v.trim().slice(0, 500) : null);

export async function lookupIdCard(code: string): Promise<IdCardResult> {
  if (!ID_CODE_RE.test(code)) return { valid: false, status: 'not_found' };
  const { url, key } = cfg();
  if (!url || !key) return { valid: false, status: 'unavailable' };

  let body: Record<string, unknown>;
  try {
    const res = await fetch(`${url}/rest/v1/rpc/id_card_public`, {
      method: 'POST',
      headers: { apikey: key, Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ p_code: code }),
      cache: 'no-store',
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) return { valid: false, status: 'unavailable' };
    body = (await res.json()) as Record<string, unknown>;
  } catch {
    return { valid: false, status: 'unavailable' };
  }

  if (body?.valid !== true) {
    if (body?.status === 'cancelled') return { valid: false, status: 'cancelled', id_number: str(body.id_number) ?? undefined };
    return { valid: false, status: 'not_found' };
  }

  const kind = body.kind === 'founder' || body.kind === 'manager' ? body.kind : 'crew';
  const photoPath = str(body.photo_path);
  const d = (body.details && typeof body.details === 'object' ? body.details : null) as Record<string, unknown> | null;
  return {
    valid: true,
    status: 'active',
    kind,
    role: kind === 'founder' ? 'Founder' : kind === 'manager' ? 'Manager' : 'Crew',
    designation: str(body.designation),
    id_number: str(body.id_number) ?? '',
    full_name: str(body.full_name) ?? '',
    photo_url: photoPath && PHOTO_RE.test(photoPath) ? `${url}/storage/v1/object/public/id-card-photos/${photoPath}` : null,
    issued_at: str(body.issued_at) ?? '',
    details: d
      ? {
          phone: str(d.phone),
          emergency_phone: str(d.emergency_phone),
          date_of_birth: str(d.date_of_birth),
          blood_group: str(d.blood_group),
          father_name: str(d.father_name),
          mother_name: str(d.mother_name),
          native_place: str(d.native_place),
          home_address: str(d.home_address),
        }
      : null,
  };
}

/** "+91 94878 97160" → "tel:+919487897160" (only digits and a leading +). */
export const telHref = (phone: string) => `tel:${phone.replace(/[^\d+]/g, '')}`;

/** "2009-08-15" → "15 Aug 2009" without time-zone surprises. */
export function formatDob(iso: string): string {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  if (!m) return iso;
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  return `${Number(m[3])} ${months[Number(m[2]) - 1] ?? m[2]} ${m[1]}`;
}
