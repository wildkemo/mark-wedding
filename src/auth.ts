import type { Context } from 'hono';
import { getCookie, setCookie, deleteCookie } from 'hono/cookie';
import type { Env } from './types';

const COOKIE_NAME = 'wi_admin_session';
const SESSION_TTL_SECONDS = 60 * 60 * 24 * 14; // 14 days

// Best-effort per-isolate sliding-window rate limiter (defense-in-depth alongside WAF rules).
const rateBuckets = new Map<string, number[]>();

export function checkRateLimit(key: string, maxRequests: number, windowMs: number): boolean {
  const now = Date.now();
  const cutoff = now - windowMs;
  const recent = (rateBuckets.get(key) || []).filter((t) => t > cutoff);
  if (recent.length >= maxRequests) {
    rateBuckets.set(key, recent);
    return false;
  }
  recent.push(now);
  rateBuckets.set(key, recent);
  if (rateBuckets.size > 5000) {
    for (const [k, v] of rateBuckets) {
      if (v.length === 0 || v[v.length - 1] <= cutoff) rateBuckets.delete(k);
    }
    while (rateBuckets.size > 5000) {
      const oldest = rateBuckets.keys().next().value;
      if (oldest === undefined) break;
      rateBuckets.delete(oldest);
    }
  }
  return true;
}

export function clearRateLimit(key: string): void {
  rateBuckets.delete(key);
}

export function getClientIp(c: Context): string {
  return c.req.header('cf-connecting-ip') || 'unknown';
}

export function isSameOriginRequest(c: Context): boolean {
  const secFetchSite = c.req.header('sec-fetch-site');
  if (secFetchSite && secFetchSite !== 'same-origin' && secFetchSite !== 'none') {
    return false;
  }
  const origin = c.req.header('origin');
  if (!origin) return true;
  try {
    return new URL(origin).origin === new URL(c.req.url).origin;
  } catch {
    return false;
  }
}

function getSecret(env: Env): string | null {
  const secret = env.SESSION_SECRET || env.ADMIN_PASSWORD;
  return typeof secret === 'string' && secret.length > 0 ? secret : null;
}

async function hmacSign(secret: string, data: string): Promise<string> {
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey(
    'raw',
    enc.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  );
  const sig = await crypto.subtle.sign('HMAC', key, enc.encode(data));
  return btoa(String.fromCharCode(...new Uint8Array(sig)))
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');
}

function constantTimeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

export async function verifyPassword(input: string, env: Env): Promise<boolean> {
  if (!env.ADMIN_PASSWORD || !input || input.length > 256) return false;
  const a = await hmacSign('pw-check', input);
  const b = await hmacSign('pw-check', env.ADMIN_PASSWORD);
  return constantTimeEqual(a, b);
}

export async function createAdminSession(c: Context<{ Bindings: Env }>): Promise<void> {
  const secret = getSecret(c.env);
  if (!secret) {
    throw new Error('Server session secret is not configured');
  }
  const exp = Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS;
  const payload = `admin.${exp}`;
  const sig = await hmacSign(secret, payload);
  const token = `${payload}.${sig}`;
  const isHttps = new URL(c.req.url).protocol === 'https:';
  setCookie(c, COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: 'Lax',
    secure: isHttps,
    path: '/',
    maxAge: SESSION_TTL_SECONDS,
  });
}

export function clearAdminSession(c: Context<{ Bindings: Env }>): void {
  const isHttps = new URL(c.req.url).protocol === 'https:';
  deleteCookie(c, COOKIE_NAME, {
    httpOnly: true,
    sameSite: 'Lax',
    secure: isHttps,
    path: '/',
  });
}

export async function isAdminAuthenticated(c: Context<{ Bindings: Env }>): Promise<boolean> {
  const secret = getSecret(c.env);
  if (!secret) return false;
  const token = getCookie(c, COOKIE_NAME);
  if (!token) return false;
  const parts = token.split('.');
  if (parts.length !== 3) return false;
  const [role, expStr, sig] = parts;
  if (role !== 'admin') return false;
  if (!/^\d{1,12}$/.test(expStr)) return false;
  const exp = Number(expStr);
  if (!Number.isSafeInteger(exp) || exp < Math.floor(Date.now() / 1000)) return false;
  const expected = await hmacSign(secret, `${role}.${expStr}`);
  return constantTimeEqual(sig, expected);
}
