# Kevs portfolio

React + Vite + Tailwind CSS + shadcn/ui + three.js.
Hand-made feel (handwriting accents, marker highlights, taped project folders, sticker skill boxes, paper grain), a 3D background, a draggable ID badge, and an AI chat bubble.

## Run it

```bash
npm install
cp .env.example .env     # then paste your OpenRouter key into .env
npm run dev              # http://localhost:5173
npm run build            # production build in dist/
```

## The AI chatbot (kevs@portfolio)

The chat bubble talks to **Meta: Muse Ember 1.1 (free)** on OpenRouter (`meta/muse-ember-1.1:free`).

```
browser  ->  POST /api/chat  ->  server function  ->  OpenRouter
                                  (holds the key)
```

The API key lives **only on the server**. Never put it in `src/` or in a `VITE_` variable, because anything in the browser bundle is public.

1. Create a key at https://openrouter.ai/keys
2. Local: put it in `.env` (`OPENROUTER_API_KEY=...`). `npm run dev` and `npm run preview` serve `/api/chat` for you.
3. Deploy:
   - **Vercel**: import the repo, add `OPENROUTER_API_KEY` (and optionally `SITE_URL`) as environment variables. `api/chat.js` is picked up automatically.
   - **Netlify**: same variables; `netlify.toml` and `netlify/functions/chat.js` are already set up.
   - **GitHub Pages / any static host**: no server functions there. Deploy the function elsewhere (Vercel, Netlify, Cloudflare) and set `VITE_CHAT_ENDPOINT=https://your-function-url` when building.

What the assistant knows is in `server/knowledge.js` (edit it when your projects or details change). It only answers from those facts, keeps replies short, and tells people it's an AI.

Behaviour you should know about:
- Commands like "flip the badge", "swing it", "dark mode" / "light mode" run instantly in the browser and don't use the AI. Section questions ("show me projects") also scroll you there.
- If the AI can't be reached (no key, rate limit, offline), the bubble quietly falls back to the quick answers in `src/lib/botBrain.js`, and its header shows "quick-answer mode".
- Free models have rate limits and the endpoint is public, so a determined visitor could use up your quota. Replies are capped at 300 tokens and 10 messages of history; add rate limiting on your host if it becomes a problem.

## What's in it

- **Hanging ID badge**: drag, throw, double-click to flip. Keyboard: focus it, Enter flips, Left/Right push it. Still when `prefers-reduced-motion` is on.
- **3D background** (`Background3D.jsx`): three.js shapes that drift, follow the mouse and move as you scroll. Lazy-loaded, follows light/dark mode.
- **Black / white dots** in the header switch dark and light mode (remembered).
- **Skills**: plain logo boxes (`src/data/skills.js`).
- **Projects**: taped folders that open a shadcn Dialog (`src/data/projects.js`).
- **Contact**: shadcn form that opens the visitor's mail app, plus a copy-email button.

shadcn/ui components are in `src/components/ui/`. `components.json` is set up so `npx shadcn@latest add <name>` works.

## Make it yours (everything is placeholder)

| What | Where |
|---|---|
| Name, ID number, email, phone, socials, CV path | `src/data/profile.js` |
| Bio and "What I do" | `src/components/About.jsx` |
| Skills / Projects | `src/data/skills.js`, `src/data/projects.js` |
| What the AI knows | `server/knowledge.js` |
| Quick-answer fallback | `src/lib/botBrain.js` |
| Light / dark colors | CSS variables in `src/index.css` |
| Avatar / CV | `public/avatar.png`, `public/cv.pdf` |
