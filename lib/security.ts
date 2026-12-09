import 'server-only';
import { getIronSession, type SessionOptions } from 'iron-session';
import { cookies } from 'next/headers';
import { NextRequest } from 'next/server';

export type Session = { apiKey?: string; agent?: { id: string | number; name: string | null; currency: string } };
export async function session() {
  const password = process.env.SESSION_SECRET;
  if (!password || password.length < 32) throw new Error('SESSION_SECRET must be at least 32 characters');
  const options: SessionOptions = { password, cookieName: 'leamigo_portal_session', ttl: 8 * 60 * 60, cookieOptions: { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'lax', path: '/' } };
  return getIronSession<Session>(await cookies(), options);
}
export async function adminSession() {
  const password = process.env.SESSION_SECRET;
  if (!password || password.length < 32) throw new Error('SESSION_SECRET must be at least 32 characters');
  return getIronSession<{ token?: string }>(await cookies(), { password, cookieName: 'leamigo_admin_log_session', ttl: 60 * 60, cookieOptions: { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'lax', path: '/' } });
}
export function sameOrigin(req: NextRequest) {
  const origin = req.headers.get('origin');
  return !!origin && origin === req.nextUrl.origin;
}
// The upstream is fixed, not configurable by the browser or deployment environment.
export const upstream = 'https://staging.leamigo.com/agent';
export const paths: Record<string, 'GET' | 'POST'> = {
  'verify-api-key': 'GET', 'search-airline': 'GET', 'master-data/nationalities': 'GET', 'airports/search': 'GET',
  search: 'POST', review: 'POST', 'fare-rules': 'POST', 'seat-map': 'POST', prebook: 'POST',
  'payment/create': 'POST', 'payment/session': 'POST', 'payment/confirm': 'POST', 'payment/pay-intent': 'POST',
  'book/hold': 'POST', 'book/validate-hold-fare': 'POST', 'book/release-hold': 'POST', 'book/cancellation-charges': 'POST', 'book/cancel': 'POST', 'book/details': 'POST', 'book/cancellation-status': 'POST', 'book/addons': 'POST', 'book/addons/submit': 'POST', 'book/reissue/search': 'POST', 'book/reissue/review': 'POST', 'book/reissue/submit': 'POST',
};
export async function readLimited(req: NextRequest, limit: number): Promise<string | null> {
  if (Number(req.headers.get('content-length') || 0) > limit) return null;
  if (!req.body) return '';
  const reader = req.body.getReader(); const chunks: Uint8Array[] = []; let size = 0;
  while (true) { const { done, value } = await reader.read(); if (done) break; size += value.length; if (size > limit) { await reader.cancel(); return null; } chunks.push(value); }
  return Buffer.concat(chunks).toString('utf8');
}
