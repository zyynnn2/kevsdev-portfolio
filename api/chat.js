import { handleChat } from "../server/chat-handler.js";

function clientIp(req) {
  // Vercel sets x-forwarded-for: "client, proxy1, proxy2" - the first value is the real client.
  const fwd = req.headers["x-forwarded-for"];
  if (typeof fwd === "string" && fwd.length) return fwd.split(",")[0].trim();
  return req.socket?.remoteAddress || "";
}

// Vercel serverless function: POST /api/chat
export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });
  let body;
  try {
    body = typeof req.body === "string" ? JSON.parse(req.body || "{}") : req.body;
  } catch (e) {
    return res.status(400).json({ error: "Invalid JSON" });
  }
  const meta = {
    ip: clientIp(req),
    origin: req.headers.origin,
    referer: req.headers.referer,
  };
  const { status, json, headers } = await handleChat(body, process.env, meta);
  if (headers) for (const [k, v] of Object.entries(headers)) res.setHeader(k, v);
  res.status(status).json(json);
}
