import { profile } from "../src/data/profile.js";
import { checkRateLimit } from "./rate-limit.js";

const ENDPOINT = "https://api.resend.com/emails";
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function escapeHtml(s) {
  return s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

/**
 * Sends a short "I got your message" confirmation email to whoever filled out
 * the contact form. This is a nice-to-have, separate from the form actually
 * reaching the inbox (that's handled client-side by Web3Forms) - so if this
 * fails, the contact form itself must NOT be reported as failed.
 *
 * @param {any} body  expected: { name, email }
 * @param {Record<string,string|undefined>} env
 * @param {{ ip?: string }} meta
 */
export async function handleReceipt(body, env = process.env, meta = {}) {
  const key = env.RESEND_API_KEY;
  if (!key) return { status: 503, json: { error: "Receipt email is not configured" } };

  const name = typeof body?.name === "string" ? body.name.trim().slice(0, 100) : "";
  const email = typeof body?.email === "string" ? body.email.trim().slice(0, 150) : "";
  if (!name || !EMAIL_RE.test(email)) return { status: 400, json: { error: "A valid name and email are required" } };

  // Stricter than chat: this endpoint emails a third party on request, so a
  // low ceiling here is what stops it being used to spam arbitrary inboxes
  // from your domain.
  const limit = checkRateLimit("receipt", meta.ip, {
    perMinute: Number(env.RECEIPT_RATE_LIMIT_PER_MIN) || 3,
    perDayPerIp: Number(env.RECEIPT_RATE_LIMIT_PER_DAY_PER_IP) || 5,
    perDayTotal: Number(env.RECEIPT_DAILY_CAP) || 80,
    message: "Too many requests, please slow down.",
    dailyMessage: "Daily limit reached, please try again tomorrow.",
  });
  if (!limit.ok) return { status: 429, json: { error: limit.reason }, headers: { "Retry-After": String(limit.retryAfterSec) } };

  const from = env.RESEND_FROM || `${profile.name} <onboarding@resend.dev>`;
  const safeName = escapeHtml(name);

  let res;
  try {
    res = await fetch(ENDPOINT, {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from,
        to: [email],
        reply_to: profile.email,
        subject: `Got your message, ${name}!`,
        text:
          `Hi ${name},\n\n` +
          `Thanks for reaching out through my portfolio - this just confirms your message came through. ` +
          `I'll get back to you soon at this email address.\n\n` +
          `If you need to add anything, just reply to this email.\n\n` +
          `- ${profile.name}`,
        html:
          `<p>Hi ${safeName},</p>` +
          `<p>Thanks for reaching out through my portfolio — this just confirms your message came through. I'll get back to you soon at this email address.</p>` +
          `<p>If you need to add anything, just reply to this email.</p>` +
          `<p>- ${escapeHtml(profile.name)}</p>`,
      }),
    });
  } catch (e) {
    return { status: 502, json: { error: "Could not reach the email service" } };
  }

  if (!res.ok) {
    const detail = (await res.text().catch(() => "")).slice(0, 300);
    return { status: 502, json: { error: `Email service returned ${res.status}`, detail } };
  }

  return { status: 200, json: { sent: true } };
}
