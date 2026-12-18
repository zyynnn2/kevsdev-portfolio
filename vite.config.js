import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import { fileURLToPath, URL } from "node:url";
import { handleChat } from "./server/chat-handler.js";
import { handleReceipt } from "./server/receipt-handler.js";

// Serves POST /api/chat and POST /api/receipt during `npm run dev` / `npm run preview`,
// the same way Vercel/Netlify would - so secrets in .env never reach the browser,
// and the same rate limiting applies locally too.
const ROUTES = {
  "/api/chat": handleChat,
  "/api/receipt": handleReceipt,
};

function apiPlugin(env) {
  const middleware = async (req, res, next) => {
    const path = req.url.split("?")[0];
    const fn = ROUTES[path];
    if (!fn) return next();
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
    const { status, json, headers } = await fn(body, env, meta);
    res.statusCode = status;
    res.setHeader("Content-Type", "application/json");
    if (headers) for (const [k, v] of Object.entries(headers)) res.setHeader(k, v);
    res.end(JSON.stringify(json));
  };
  return {
    name: "local-api",
    configureServer(server) { server.middlewares.use(middleware); },
    configurePreviewServer(server) { server.middlewares.use(middleware); },
  };
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");
  return {
    plugins: [react(), apiPlugin(env)],
    resolve: { alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) } },
  };
});
