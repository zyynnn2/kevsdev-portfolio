import { handleReceipt } from "../server/receipt-handler.js";

function clientIp(req) {
  const fwd = req.headers["x-forwarded-for"];
  if (typeof fwd === "string" && fwd.length) return fwd.split(",")[0].trim();
  return req.socket?.remoteAddress || "";
}

// Vercel serverless function: POST /api/receipt
export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });
  let body;
  try {
    body = typeof req.body === "string" ? JSON.parse(req.body || "{}") : req.body;
  } catch (e) {
    return res.status(400).json({ error: "Invalid JSON" });
  }
  const meta = { ip: clientIp(req) };
  const { status, json, headers } = await handleReceipt(body, process.env, meta);
  if (headers) for (const [k, v] of Object.entries(headers)) res.setHeader(k, v);
  res.status(status).json(json);
}
