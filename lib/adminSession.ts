import { createHash, createHmac, timingSafeEqual } from "node:crypto";

/**
 * Admin sessions, server side only. The password lives in the ADMIN_PASSWORD
 * environment variable (never in the client bundle). A successful login sets
 * an httpOnly cookie holding "<expiry>.<hmac>", signed with ADMIN_SECRET.
 * Both must be set; ADMIN_SECRET should be 32+ random bytes, and rotating it
 * signs every session out.
 */

export const ADMIN_COOKIE = "domain_admin";
export const SESSION_SECONDS = 60 * 60 * 24 * 7;

const sha256 = (s: string) => createHash("sha256").update(s).digest();

export function adminConfigured() {
  return !!process.env.ADMIN_PASSWORD && (process.env.ADMIN_SECRET?.length ?? 0) >= 32;
}

function key() {
  return sha256(process.env.ADMIN_SECRET ?? "");
}

/*
 * Wrong-password lockout, per client IP: 5 misses in 15 minutes locks that
 * IP out for 15 minutes. In-memory, so it's per server instance — enough to
 * stop casual guessing; a long random password does the rest.
 */
const WINDOW_MS = 15 * 60 * 1000;
const MAX_MISSES = 5;
const misses = new Map<string, { count: number; since: number }>();

export function lockedOut(ip: string, now = Date.now()) {
  const m = misses.get(ip);
  if (!m) return false;
  if (now - m.since > WINDOW_MS) {
    misses.delete(ip);
    return false;
  }
  return m.count >= MAX_MISSES;
}

export function recordMiss(ip: string, now = Date.now()) {
  const m = misses.get(ip);
  if (!m || now - m.since > WINDOW_MS) misses.set(ip, { count: 1, since: now });
  else m.count += 1;
  if (misses.size > 10_000) misses.clear();
}

export function clearMisses(ip: string) {
  misses.delete(ip);
}

/** Constant-time comparison: hash both sides so lengths always match. */
export function passwordMatches(attempt: string) {
  const real = process.env.ADMIN_PASSWORD;
  if (!real) return false;
  return timingSafeEqual(sha256(attempt), sha256(real));
}

function sign(payload: string) {
  return createHmac("sha256", key()).update(payload).digest("base64url");
}

export function createSession(now = Date.now()) {
  const expires = String(now + SESSION_SECONDS * 1000);
  return `${expires}.${sign(expires)}`;
}

export function verifySession(token: string | undefined, now = Date.now()) {
  if (!token || !adminConfigured()) return false;
  const [expires, mac] = token.split(".");
  if (!expires || !mac || !/^\d+$/.test(expires)) return false;
  const expected = Buffer.from(sign(expires));
  const given = Buffer.from(mac);
  if (expected.length !== given.length || !timingSafeEqual(expected, given)) return false;
  return Number(expires) > now;
}
