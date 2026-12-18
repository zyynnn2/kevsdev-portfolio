import { handleChat } from "../../server/chat-handler.js";

function clientIp(req) {
  // Netlify sets x-nf-client-connection-ip; x-forwarded-for is a fallback.
  const direct = req.headers.get("x-nf-client-connection-ip");
  if (direct) return direct;
  const fwd = req.headers.get("x-forwarded-for");
  if (fwd) return fwd.split(",")[0].trim();
  return "";
}

// Netlify function: POST /api/chat (see netlify.toml redirect)
export default async (req) => {
  if (req.method !== "POST")
    return new Response(JSON.stringify({ error: "Method not allowed" }), { status: 405 });

  let body;
  try {
    body = await req.json();
  } catch (e) {
    return new Response(JSON.stringify({ error: "Invalid JSON" }), { status: 400 });
  }

  const meta = {
    ip: clientIp(req),
    origin: req.headers.get("origin"),
    referer: req.headers.get("referer"),
  };
  const { status, json, headers = {} } = await handleChat(body, process.env, meta);
  return new Response(JSON.stringify(json), {
    status,
    headers: { "Content-Type": "application/json", ...headers },
  });
};
