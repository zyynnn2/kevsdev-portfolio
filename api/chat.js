import { handleChat } from "../server/chat-handler.js";

// Vercel serverless function: POST /api/chat
export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });
  const body = typeof req.body === "string" ? JSON.parse(req.body || "{}") : req.body;
  const { status, json } = await handleChat(body);
  res.status(status).json(json);
}
