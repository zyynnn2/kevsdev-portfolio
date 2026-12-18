import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import { fileURLToPath, URL } from "node:url";
import { handleChat } from "./server/chat-handler.js";

// Serves POST /api/chat during `npm run dev` / `npm run preview`,
// using OPENROUTER_API_KEY from .env (the key is never sent to the browser).
function chatApi(env) {
  const middleware = async (req, res, next) => {
    if (req.url.split("?")[0] !== "/api/chat") return next();
    if (req.method !== "POST") { res.statusCode = 405; return res.end(); }
    const chunks = [];
    for await (const c of req) chunks.push(c);
    let body = {};
    try { body = JSON.parse(Buffer.concat(chunks).toString() || "{}"); } catch (e) {}
    const meta = {
      ip: (req.headers["x-forwarded-for"] || req.socket?.remoteAddress || "").toString().split(",")[0].trim(),
      origin: req.headers.origin,
      referer: req.headers.referer,
    };
    const { status, json, headers } = await handleChat(body, env, meta);
    res.statusCode = status;
    res.setHeader("Content-Type", "application/json");
    if (headers) for (const [k, v] of Object.entries(headers)) res.setHeader(k, v);
    res.end(JSON.stringify(json));
  };
  return {
    name: "chat-api",
    configureServer(server) { server.middlewares.use(middleware); },
    configurePreviewServer(server) { server.middlewares.use(middleware); },
  };
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");
  return {
    plugins: [react(), chatApi(env)],
    resolve: { alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) } },
  };
});
