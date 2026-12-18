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

## The contact form + auto-reply receipt

The form (`src/components/Contact.jsx`) does two things when someone submits it:

```
browser -> POST api.web3forms.com      -> delivers their message to your Gmail
        -> POST /api/receipt -> server -> Resend -> confirmation email back to THEM
```

1. **The message to you** uses Web3Forms (`src/data/profile.js` → `web3formsKey`), already set up — no server code involved, since that key is designed to be public.
2. **The confirmation email to the sender** ("got your message!") is the new part, and needs its own free account because it has to send *from* your domain, not just *to* you:
   1. Sign up at https://resend.com and verify your domain (`resend.com/domains` → add `kevsdev.site` → add the DNS records it gives you, at Z.com, the same way you added Vercel's records).
   2. Create an API key at `resend.com/api-keys`.
   3. In Vercel's Environment Variables, add:
      - `RESEND_API_KEY` (Secret) — the key from step 2
      - `RESEND_FROM` (Config) — e.g. `Kevs Portfolio <hello@kevsdev.site>`, an address on the domain you just verified
   4. Redeploy.

Until the domain is verified, leave `RESEND_API_KEY`/`RESEND_FROM` unset — the contact form still works and still reaches your Gmail either way; the sender just won't get the confirmation email yet. This part has its own stricter rate limiting (`server/receipt-handler.js`, `RECEIPT_RATE_LIMIT_*` env vars), since unlike the chatbot it sends email to a third party on request.

## Project screenshots

Each project in `src/data/projects.js` has an `images` array (up to 3), empty by default (falls back to the plain gradient + icon look). Put screenshots in `public/projects/` (see the notes in that folder) and list them, e.g. `images: ["/projects/php-master-1.png", "/projects/php-master-2.png"]`. The first image is the card cover; opening the project shows a bigger gallery with clickable thumbnails when there's more than one.

## Security

- **The OpenRouter key never reaches the browser.** It's read from `OPENROUTER_API_KEY` only inside `server/chat-handler.js`, which runs server-side (Vercel/Netlify function, or Vite's dev middleware). It is never in a `VITE_` variable or in `src/`.
- **`/api/chat` is rate-limited** (`server/rate-limit.js`): a cap per minute per visitor, a daily cap per visitor, and a sitewide daily cap, so a spammy visitor — or someone hitting the raw URL directly — can't burn through your free OpenRouter quota. Defaults are sane; override with `CHAT_RATE_LIMIT_PER_MIN`, `CHAT_RATE_LIMIT_PER_DAY_PER_IP`, `CHAT_DAILY_CAP` if needed. This is in-memory and best-effort (serverless instances can restart), not a hard guarantee under sustained distributed abuse — it's the right-sized protection for a personal site.
- **Requests are validated and capped** before they're used: message count, message length, and total payload size are all capped server-side (not just trusted from the browser), and malformed JSON is rejected cleanly.
- **Origin check**: once you set `SITE_URL`, `/api/chat` rejects requests whose browser Origin doesn't match your site (soft-fails open if the header is missing, so it never blocks legitimate same-origin use).
- **The contact form** (Web3Forms) has a honeypot field, a client-side cooldown, and length/format checks on name, email and message before it ever sends.
- **Security headers** (`vercel.json` / `netlify.toml`): a Content-Security-Policy, `X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy` and HSTS are set on every response. These only apply once deployed (Vercel/Netlify), not during `npm run dev`/`preview`.
- **No `dangerouslySetInnerHTML`/`innerHTML` anywhere.** Chat replies and form input are rendered as plain React text, so they can't execute as HTML/JS even if someone pastes markup into the chat or the form.
- The Web3Forms key in `src/data/profile.js` is **meant** to be public (it's a "deliver to me" address, not a secret) — don't confuse it with the OpenRouter key.
- Keep `.env` out of git (it already is, via `.gitignore`). If a real secret ever gets committed or pasted somewhere public, rotate it (delete + recreate the key at the provider) rather than just removing the file — deleting history doesn't undo an exposure.

## What's in it

- **Hanging ID badge**: drag, throw, double-click to flip. Keyboard: focus it, Enter flips, Left/Right push it. Still when `prefers-reduced-motion` is on.
- **3D background** (`Background3D.jsx`): three.js shapes that drift, follow the mouse and move as you scroll. Lazy-loaded, follows light/dark mode.
- **Black / white dots** in the header switch dark and light mode (remembered).
- **Skills**: plain logo boxes (`src/data/skills.js`).
- **Projects**: taped folders that open a shadcn Dialog (`src/data/projects.js`), with an optional screenshot gallery, up to 3 per project (`public/projects/`).
- **Contact**: shadcn form that emails you directly (Web3Forms) and emails the sender a confirmation back (Resend), plus a copy-email button.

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
