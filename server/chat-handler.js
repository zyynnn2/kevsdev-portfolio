import { systemPrompt } from "./knowledge.js";

const ENDPOINT = "https://openrouter.ai/api/v1/chat/completions";
const DEFAULT_MODEL = "meta/muse-ember-1.1:free";

function clean(messages) {
  if (!Array.isArray(messages)) return [];
  return messages
    .filter((m) => m && (m.role === "user" || m.role === "assistant") && typeof m.content === "string")
    .map((m) => ({ role: m.role, content: m.content.trim().slice(0, 500) }))
    .filter((m) => m.content)
    .slice(-10);
}

/**
 * Framework-agnostic: takes the parsed JSON body, returns { status, json }.
 * The API key only ever lives in the server environment.
 */
export async function handleChat(body, env = process.env) {
  const key = env.OPENROUTER_API_KEY;
  if (!key) return { status: 503, json: { error: "AI is not configured" } };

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
