// Best-effort abuse protection, shared by any server endpoint that needs it
// (chat, the contact-form receipt email, etc). Each caller passes its own
// `bucket` name so their limits never share a budget with each other.
//
// Honest limitation: serverless functions (Vercel, Netlify) are started fresh
// for new traffic, so this in-memory store can reset between requests and does
// NOT guarantee a hard cap under heavy/distributed abuse. It still stops the
// common case (one visitor or script hammering a button or the raw URL)
// during the lifetime of a warm instance, and it costs nothing to run.
// For a guarantee that survives restarts, put a persistent store (e.g. an
// Upstash Redis free tier, checked over HTTPS) in front of this file.

const ipHits = new Map(); // "bucket:ip" -> array of request timestamps (ms)
const ipDaily = new Map(); // "bucket:YYYY-MM-DD:ip" -> count
const globalDaily = new Map(); // "bucket:YYYY-MM-DD" -> count

const WINDOW_MS = 60_000;
const PRUNE_EVERY = 200; // sweep old entries every N calls instead of every call
let calls = 0;

function today() {
  return new Date().toISOString().slice(0, 10);
}

function prune(now) {
  for (const [key, hits] of ipHits) {
    const kept = hits.filter((t) => now - t < WINDOW_MS);
    if (kept.length) ipHits.set(key, kept);
    else ipHits.delete(key);
  }
  const keepDay = today();
  for (const key of ipDaily.keys()) if (!key.includes(`:${keepDay}:`)) ipDaily.delete(key);
  for (const key of globalDaily.keys()) if (!key.endsWith(`:${keepDay}`)) globalDaily.delete(key);
}

/**
 * @param {string} bucket  a short name unique to the endpoint calling this, e.g. "chat" or "receipt"
 * @param {string} ip
 * @param {{ perMinute?: number, perDayPerIp?: number, perDayTotal?: number, message?: string, dailyMessage?: string }} limits
 * @returns {{ ok: true } | { ok: false, reason: string, retryAfterSec: number }}
 */
export function checkRateLimit(bucket, ip, limits = {}) {
  const perMinute = limits.perMinute ?? 8;
  const perDayPerIp = limits.perDayPerIp ?? 40;
  const perDayTotal = limits.perDayTotal ?? 300;
  const message = limits.message || "Too many requests, slow down a little.";
  const dailyMessage = limits.dailyMessage || "Daily limit reached, please try again tomorrow.";

  const now = Date.now();
  if (++calls % PRUNE_EVERY === 0) prune(now);

  const ipKey = ip || "unknown";
  const day = today();
  const minuteKey = `${bucket}:${ipKey}`;
  const dayIpKey = `${bucket}:${day}:${ipKey}`;
  const dayTotalKey = `${bucket}:${day}`;

  // 1) sliding one-minute window per IP (stops a burst / spam-clicking)
  const hits = (ipHits.get(minuteKey) || []).filter((t) => now - t < WINDOW_MS);
  if (hits.length >= perMinute) {
    return { ok: false, reason: message, retryAfterSec: 20 };
  }

  // 2) per-IP daily ceiling (stops one visitor draining the whole day's quota)
  const ipCountToday = ipDaily.get(dayIpKey) || 0;
  if (ipCountToday >= perDayPerIp) {
    return { ok: false, reason: dailyMessage, retryAfterSec: 3600 };
  }

  // 3) sitewide daily ceiling (stops distributed abuse from burning the free quota)
  const totalToday = globalDaily.get(dayTotalKey) || 0;
  if (totalToday >= perDayTotal) {
    return { ok: false, reason: dailyMessage, retryAfterSec: 3600 };
  }

  // record the hit
  hits.push(now);
  ipHits.set(minuteKey, hits);
  ipDaily.set(dayIpKey, ipCountToday + 1);
  globalDaily.set(dayTotalKey, totalToday + 1);

  return { ok: true };
}
