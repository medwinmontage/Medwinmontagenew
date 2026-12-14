import 'server-only';
import { SignJWT, jwtVerify, createRemoteJWKSet, decodeProtectedHeader } from 'jose';
import { createHash, randomBytes } from 'crypto';

/**
 * "Continue with Google" for customers and crew.
 *
 * Standard OAuth 2.0 authorization-code flow with PKCE, done on the server:
 *   1. /api/auth/google/start   → remembers state + PKCE verifier + nonce in a short-lived signed cookie, sends the visitor to Google
 *   2. /api/auth/google/callback → checks the state, swaps the code for tokens, verifies Google's signed ID token (signature, issuer,
 *      audience, expiry, nonce) and only then trusts the email.
 * No extra login library: `jose` (already used for sessions) checks Google's signature against Google's published keys.
 *
 * Set GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET to switch it on. Without them the button is hidden.
 */

export type GoogleKind = 'customer' | 'crew';
export type GoogleIdentity = { sub: string; email: string; name: string; picture?: string };

const FLOW_COOKIE = 'mm_google_flow';
const PENDING_COOKIE = 'mm_google_pending';
export const GOOGLE_FLOW_COOKIE = FLOW_COOKIE;
export const GOOGLE_PENDING_COOKIE = PENDING_COOKIE;

// Google's real endpoints. The *_URL overrides exist only so the automated tests can stand in a fake Google;
// leave them unset in production.
const AUTH_URL = () => process.env.GOOGLE_AUTH_URL || 'https://accounts.google.com/o/oauth2/v2/auth';
const TOKEN_URL = () => process.env.GOOGLE_TOKEN_URL || 'https://oauth2.googleapis.com/token';
const JWKS_URL = () => process.env.GOOGLE_JWKS_URL || 'https://www.googleapis.com/oauth2/v3/certs';
const ISSUERS = () => (process.env.GOOGLE_ISSUER ? [process.env.GOOGLE_ISSUER] : ['https://accounts.google.com', 'accounts.google.com']);

export function googleEnabled(): boolean {
  return Boolean(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET);
}

/** The address Google sends the visitor back to. Must be listed exactly in Google Cloud Console → Credentials. */
export function googleRedirectUri(origin: string): string {
  const base = (process.env.NEXT_PUBLIC_SITE_URL || origin).replace(/\/+$/, '');
  return `${base}/api/auth/google/callback`;
}

// The flow and "finish sign-up" cookies are signed with their own key, derived from the customer session secret,
// so they can never be mistaken for a session.
function cookieKey(): Uint8Array {
  const base = process.env.CUSTOMER_JWT_SECRET;
  if (!base || base.length < 16) {
    if (process.env.NODE_ENV === 'production') throw new Error('CUSTOMER_JWT_SECRET is not set (needed for Google sign-in).');
    return new TextEncoder().encode('google-flow:dev-only-insecure-customer-secret');
  }
  return new TextEncoder().encode(`google-flow:${base}`);
}

const b64url = (buf: Buffer) => buf.toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');

/** Only send people back to our own pages. */
const SAFE_NEXT = ['/', '/account', '/crew', '/join-as-crew'];
export function safeNext(next: string | null | undefined, kind: GoogleKind): string {
  const fallback = kind === 'crew' ? '/crew' : '/account';
  if (!next || !next.startsWith('/') || next.startsWith('//') || next.includes('\\')) return fallback;
  const path = next.split(/[?#]/)[0];
  return SAFE_NEXT.includes(path) ? path : fallback;
}

export type FlowState = { state: string; verifier: string; nonce: string; kind: GoogleKind; next: string };

export async function startFlow(kind: GoogleKind, next: string, origin: string): Promise<{ url: string; cookie: string }> {
  const flow: FlowState = {
    state: b64url(randomBytes(24)),
    verifier: b64url(randomBytes(48)),
    nonce: b64url(randomBytes(24)),
    kind,
    next,
  };
  const challenge = b64url(createHash('sha256').update(flow.verifier).digest());
  const params = new URLSearchParams({
    client_id: process.env.GOOGLE_CLIENT_ID!,
    redirect_uri: googleRedirectUri(origin),
    response_type: 'code',
    scope: 'openid email profile',
    state: flow.state,
    nonce: flow.nonce,
    code_challenge: challenge,
    code_challenge_method: 'S256',
    prompt: 'select_account',
  });
  const cookie = await new SignJWT({ ...flow, p: 'flow' }).setProtectedHeader({ alg: 'HS256' }).setIssuedAt().setExpirationTime('10m').sign(cookieKey());
  return { url: `${AUTH_URL()}?${params}`, cookie };
}

export async function readFlow(cookie: string | undefined): Promise<FlowState | null> {
  if (!cookie) return null;
  try {
    const { payload } = await jwtVerify(cookie, cookieKey());
    if (payload.p !== 'flow') return null;
    const f = payload as unknown as FlowState;
    if (f.kind !== 'customer' && f.kind !== 'crew') return null;
    return f;
  } catch {
    return null;
  }
}

let jwks: ReturnType<typeof createRemoteJWKSet> | null = null;
let jwksFor = '';
function keys() {
  const url = JWKS_URL();
  if (!jwks || jwksFor !== url) { jwks = createRemoteJWKSet(new URL(url)); jwksFor = url; }
  return jwks;
}

export class GoogleError extends Error {
  constructor(public code: 'denied' | 'state' | 'exchange' | 'token' | 'unverified' | 'config', message: string) { super(message); }
}

/** Swaps the one-time code for Google's ID token and returns the verified identity. */
export async function finishFlow(code: string, flow: FlowState, origin: string): Promise<GoogleIdentity> {
  const res = await fetch(TOKEN_URL(), {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      code,
      client_id: process.env.GOOGLE_CLIENT_ID!,
      client_secret: process.env.GOOGLE_CLIENT_SECRET!,
      redirect_uri: googleRedirectUri(origin),
      grant_type: 'authorization_code',
      code_verifier: flow.verifier,
    }),
    signal: AbortSignal.timeout(10_000),
  }).catch(() => null);
  if (!res || !res.ok) throw new GoogleError('exchange', `Google token exchange failed (${res?.status ?? 'network'})`);
  const data = (await res.json().catch(() => null)) as { id_token?: string } | null;
  if (!data?.id_token) throw new GoogleError('exchange', 'Google returned no ID token');

  let payload: Record<string, unknown>;
  try {
    if (decodeProtectedHeader(data.id_token).alg !== 'RS256') throw new Error('unexpected algorithm');
    ({ payload } = await jwtVerify(data.id_token, keys(), { issuer: ISSUERS(), audience: process.env.GOOGLE_CLIENT_ID!, algorithms: ['RS256'] }));
  } catch (e) {
    throw new GoogleError('token', `Google ID token rejected: ${(e as Error).message}`);
  }
  if (payload.nonce !== flow.nonce) throw new GoogleError('token', 'Google ID token nonce mismatch');
  const email = typeof payload.email === 'string' ? payload.email.trim().toLowerCase() : '';
  if (!email || payload.email_verified !== true) throw new GoogleError('unverified', 'Google email is not verified');
  const sub = String(payload.sub || '');
  if (!/^[0-9A-Za-z_-]{1,255}$/.test(sub)) throw new GoogleError('token', 'Google ID token has no valid subject');
  const name = (typeof payload.name === 'string' && payload.name.trim()) || email.split('@')[0];
  return { sub, email, name: name.slice(0, 100), picture: typeof payload.picture === 'string' ? payload.picture : undefined };
}

// ---- "Finish sign-up" (a new Google user still has to give a phone number) ----

export type Pending = GoogleIdentity & { kind: GoogleKind; next: string };

export async function signPending(p: Pending): Promise<string> {
  return new SignJWT({ ...p, p: 'pending' }).setProtectedHeader({ alg: 'HS256' }).setIssuedAt().setExpirationTime('20m').sign(cookieKey());
}
export async function readPending(cookie: string | undefined): Promise<Pending | null> {
  if (!cookie) return null;
  try {
    const { payload } = await jwtVerify(cookie, cookieKey());
    if (payload.p !== 'pending') return null;
    const p = payload as unknown as Pending;
    if ((p.kind !== 'customer' && p.kind !== 'crew') || !p.sub || !p.email) return null;
    return p;
  } catch {
    return null;
  }
}

export const shortCookie = (maxAge: number) => ({
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'lax' as const,
  path: '/',
  maxAge,
});
