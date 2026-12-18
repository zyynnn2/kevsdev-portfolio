import { systemPrompt } from "./knowledge.js";
import { checkRateLimit } from "./rate-limit.js";

const ENDPOINT = "https://openrouter.ai/api/v1/chat/completions";
const DEFAULT_MODEL = "meta/muse-ember-1.1:free";

const MAX_MESSAGES_IN = 20; // hard cap on what we even look at, before trimming to history
const MAX_CHARS_PER_MESSAGE = 500;
const MAX_HISTORY = 10;

function clean(messages) {
  if (!Array.isArray(messages)) return [];
  return messages
    .slice(0, MAX_MESSAGES_IN)
    .filter((m) => m && (m.role === "user" || m.role === "assistant") && typeof m.content === "string")
    .map((m) => ({ role: m.role, content: m.content.trim().slice(0, MAX_CHARS_PER_MESSAGE) }))
    .filter((m) => m.content)
    .slice(-MAX_HISTORY);
}

// Soft origin check: only enforced once SITE_URL is set, and only when the
// browser actually sent an Origin/Referer header (same-origin fetches usually
// do, but we never hard-fail on a missing header since that can be a false
// positive from some clients/proxies - rate limiting below is the real guard).
function originLooksForeign(originOrReferer, siteUrl) {
  if (!siteUrl || !originOrReferer) return false;
  try {
    const got = new URL(originOrReferer).host;
    const allowed = new URL(siteUrl).host;
    if (got === allowed) return false;
    // allow the Vercel preview/subdomain pattern and localhost during development
    if (got.endsWith(".vercel.app") || got === "localhost:5173" || got.startsWith("localhost:")) return false;
    return true;
  } catch (e) {
    return false;
  }
}

/**
 * Framework-agnostic: takes the parsed JSON body plus request metadata, returns { status, json, headers? }.
 * The API key only ever lives in the server environment.
 *
 * @param {any} body
 * @param {Record<string,string|undefined>} env
 * @param {{ ip?: string, origin?: string, referer?: string }} meta
 */
export async function handleChat(body, env = process.env, meta = {}) {
  const key = env.OPENROUTER_API_KEY;
  if (!key) return { status: 503, json: { error: "AI is not configured" } };

  // Reject obviously-oversized payloads before doing any real work.
  let raw;
  try {
    raw = JSON.stringify(body ?? {});
  } catch (e) {
    return { status: 400, json: { error: "Invalid request body" } };
  }
  if (raw.length > 20_000) return { status: 413, json: { error: "Request too large" } };

  if (originLooksForeign(meta.origin || meta.referer, env.SITE_URL)) {
    return { status: 403, json: { error: "Origin not allowed" } };
  }

  const limit = checkRateLimit("chat", meta.ip, {
    perMinute: Number(env.CHAT_RATE_LIMIT_PER_MIN) || undefined,
    perDayPerIp: Number(env.CHAT_RATE_LIMIT_PER_DAY_PER_IP) || undefined,
    perDayTotal: Number(env.CHAT_DAILY_CAP) || undefined,
    message: "Too many messages, slow down a little.",
    dailyMessage: "You've reached today's chat limit for this AI, please try again tomorrow.",
  });
  if (!limit.ok) {
    return {
      status: 429,
      json: { error: limit.reason },
      headers: { "Retry-After": String(limit.retryAfterSec) },
    };
  }

  const messages = clean(body && body.messages);
  if (!messages.length || messages[messages.length - 1].role !== "user")
    return { status: 400, json: { error: "Send at least one user message" } };

  let res;
  try {
    res = await fetch(ENDPOINT, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${key}`,
        "Content-Type": "application/json",
        "HTTP-Referer": env.SITE_URL || "http://localhost:5173",
        "X-Title": "Kevs portfolio",
      },
      body: JSON.stringify({
        model: env.OPENROUTER_MODEL || DEFAULT_MODEL,
        messages: [{ role: "system", content: systemPrompt }, ...messages],
        max_tokens: 300,
        temperature: 0.6,
      }),
    });
  } catch (e) {
    return { status: 502, json: { error: "Could not reach the AI service" } };
  }

  if (!res.ok) {
    const detail = (await res.text().catch(() => "")).slice(0, 300);
    return { status: 502, json: { error: `AI service returned ${res.status}`, detail } };
  }

  const data = await res.json().catch(() => null);
  const reply = data && data.choices && data.choices[0] && data.choices[0].message && data.choices[0].message.content;
  if (typeof reply !== "string" || !reply.trim()) return { status: 502, json: { error: "Empty reply from the AI service" } };
  return { status: 200, json: { reply: reply.trim() } };
}
