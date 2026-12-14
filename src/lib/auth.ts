import bcrypt from 'bcryptjs';
import { SignJWT, jwtVerify } from 'jose';

// jose (not jsonwebtoken) because it works in both the Node runtime and the
// Edge runtime that middleware.ts runs in.

// Secrets are read when a token is signed or checked (not at import time, so
// `next build` works without them). In production a missing secret is an
// error: falling back to a known default would let anyone forge a session.
function secret(name: 'ADMIN_JWT_SECRET' | 'CUSTOMER_JWT_SECRET' | 'CREW_JWT_SECRET', devFallback: string): Uint8Array {
  const value = process.env[name];
  if (!value || value.length < 16) {
    if (process.env.NODE_ENV === 'production') throw new Error(`${name} is not set (or is shorter than 16 characters).`);
    return new TextEncoder().encode(value || devFallback);
  }
  return new TextEncoder().encode(value);
}
const adminSecret = () => secret('ADMIN_JWT_SECRET', 'dev-only-insecure-admin-secret');
const customerSecret = () => secret('CUSTOMER_JWT_SECRET', 'dev-only-insecure-customer-secret');
// Crew sessions have their own key. If CREW_JWT_SECRET was not set (an easy thing to miss on Vercel) the key is derived from
// CUSTOMER_JWT_SECRET with a different prefix — still secret, and still different from the customer key — so crew sign-up and
// login keep working instead of failing with "Registration failed".
const crewSecret = () => {
  const own = process.env.CREW_JWT_SECRET;
  if (own && own.length >= 16) return new TextEncoder().encode(own);
  const base = secret('CUSTOMER_JWT_SECRET', 'dev-only-insecure-customer-secret');
  return new TextEncoder().encode(`crew-session-key:${new TextDecoder().decode(base)}`);
};

const TOKEN_TTL = '7d';

export async function hashPassword(plain: string) {
  return bcrypt.hash(plain, 10);
}
export async function verifyPassword(plain: string, hash: string) {
  return bcrypt.compare(plain, hash);
}

export type AdminTokenPayload = { sub: string; username: string; role: string };
export type CustomerTokenPayload = { sub: string; name: string; email: string; iat?: number };
export type CrewTokenPayload = { sub: string; name: string; email: string; iat?: number };

export async function signAdminToken(payload: AdminTokenPayload) {
  return new SignJWT({ ...payload })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime(TOKEN_TTL)
    .sign(adminSecret());
}
export async function verifyAdminToken(token: string): Promise<AdminTokenPayload | null> {
  try {
    const { payload } = await jwtVerify(token, adminSecret());
    return payload as unknown as AdminTokenPayload;
  } catch {
    return null;
  }
}

export async function signCustomerToken(payload: CustomerTokenPayload) {
  return new SignJWT({ ...payload })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime(TOKEN_TTL)
    .sign(customerSecret());
}
export async function verifyCustomerToken(token: string): Promise<CustomerTokenPayload | null> {
  try {
    const { payload } = await jwtVerify(token, customerSecret());
    return payload as unknown as CustomerTokenPayload;
  } catch {
    return null;
  }
}

// Crew sessions use their own secret, so a customer token can never be accepted
// as a crew token (or the other way round), even though both carry sub/name/email.
export async function signCrewToken(payload: CrewTokenPayload) {
  return new SignJWT({ ...payload })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime(TOKEN_TTL)
    .sign(crewSecret());
}
export async function verifyCrewToken(token: string): Promise<CrewTokenPayload | null> {
  try {
    const { payload } = await jwtVerify(token, crewSecret());
    return payload as unknown as CrewTokenPayload;
  } catch {
    return null;
  }
}
