// Best-effort abuse protection for the chat endpoint.
//
// Honest limitation: serverless functions (Vercel, Netlify) are started fresh
// for new traffic, so this in-memory store can reset between requests and does
// NOT guarantee a hard cap under heavy/distributed abuse. It still stops the
// common case (one visitor or script hammering the button or the raw URL)
// during the lifetime of a warm instance, and it costs nothing to run.
// For a guarantee that survives restarts, put a persistent store (e.g. an
// Upstash Redis free tier, checked over HTTPS) in front of this file.

const ipHits = new Map(); // ip -> array of request timestamps (ms)
const ipDaily = new Map(); // "YYYY-MM-DD:ip" -> count
const globalDaily = new Map(); // "YYYY-MM-DD" -> count

const WINDOW_MS = 60_000;
const PRUNE_EVERY = 200; // sweep old entries every N calls instead of every call
let calls = 0;

function today() {
  return new Date().toISOString().slice(0, 10);
}

function prune(now) {
  for (const [ip, hits] of ipHits) {
    const kept = hits.filter((t) => now - t < WINDOW_MS);
    if (kept.length) ipHits.set(ip, kept);
    else ipHits.delete(ip);
  }
  const keepDay = today();
  for (const key of ipDaily.keys()) if (!key.startsWith(keepDay)) ipDaily.delete(key);
  for (const key of globalDaily.keys()) if (key !== keepDay) globalDaily.delete(key);
}

/**
 * @param {string} ip
 * @param {{ perMinute?: number, perDayPerIp?: number, perDayTotal?: number }} limits
 * @returns {{ ok: true } | { ok: false, reason: string, retryAfterSec: number }}
 */
export function checkRateLimit(ip, limits = {}) {
  const perMinute = limits.perMinute ?? 8;
  const perDayPerIp = limits.perDayPerIp ?? 40;
  const perDayTotal = limits.perDayTotal ?? 300;

  const now = Date.now();
  if (++calls % PRUNE_EVERY === 0) prune(now);

  const key = ip || "unknown";
  const day = today();

  // 1) sliding one-minute window per IP (stops a burst / spam-clicking)
  const hits = (ipHits.get(key) || []).filter((t) => now - t < WINDOW_MS);
  if (hits.length >= perMinute) {
    return { ok: false, reason: "Too many messages, slow down a little.", retryAfterSec: 20 };
  }

  // 2) per-IP daily ceiling (stops one visitor draining the whole day's quota)
  const dayIpKey = `${day}:${key}`;
  const ipCountToday = ipDaily.get(dayIpKey) || 0;
  if (ipCountToday >= perDayPerIp) {
    return { ok: false, reason: "You've reached today's chat limit for this AI, please try again tomorrow.", retryAfterSec: 3600 };
  }

  // 3) sitewide daily ceiling (stops distributed abuse from burning the free API quota)
  const totalToday = globalDaily.get(day) || 0;
  if (totalToday >= perDayTotal) {
    return { ok: false, reason: "The AI has reached its chat limit for today, please try again tomorrow.", retryAfterSec: 3600 };
  }

  // record the hit
  hits.push(now);
  ipHits.set(key, hits);
  ipDaily.set(dayIpKey, ipCountToday + 1);
  globalDaily.set(day, totalToday + 1);

  return { ok: true };
}
