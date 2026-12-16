import { handleChat } from "../../server/chat-handler.js";

// Netlify function: POST /api/chat (see netlify.toml redirect)
export default async (req) => {
  if (req.method !== "POST") return new Response(JSON.stringify({ error: "Method not allowed" }), { status: 405 });
  const body = await req.json().catch(() => ({}));
  const { status, json } = await handleChat(body);
  return new Response(JSON.stringify(json), { status, headers: { "Content-Type": "application/json" } });
};
