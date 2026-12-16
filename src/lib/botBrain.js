import { profile } from "@/data/profile";
import { projects } from "@/data/projects";

export const suggestions = [
  "What does Kevs do?",
  "Show me his projects",
  "What's his tech stack?",
  "How can I hire him?",
  "Flip the badge",
];

const mail = { label: "Email Kevs", href: `mailto:${profile.email}` };

const intents = [
  { keys: ["hi", "hello", "hey", "yo", "sup", "kumusta"], text: "Hey! Ask me about Kevs's projects, skills, or how to get in touch." },
  { keys: ["who", "about", "yourself", "introduce", "background", "what does", "what do you do"], go: "about",
    text: "Kevs is a passionate IT graduate and aspiring full-stack developer from the Philippines. He likes building web apps, learning new tech and turning ideas into reality." },
  { keys: ["skill", "stack", "tech", "tool", "language", "framework", "react", "laravel", "php", "next", "firebase", "mysql", "firebase", "postgres", "figma", "tailwind"], go: "skills",
    text: "HTML, Tailwind CSS, React and Next.js on the front end, JavaScript, PHP and Laravel on the back end, MySQL, PostgreSQL and Firebase for data, and Figma for UI/UX design. The boxes in the skills section show the whole kit." },
  { keys: ["project", "built", "made", "portfolio", "case", "app"], go: "projects",
    text: `Featured right now: ${projects.map((p) => p.title).join(" and ")}. I'll scroll you to them.` },
  { keys: ["hire", "job", "freelance", "collab", "opportunit", "work together", "available", "available"], go: "contact", link: mail,
    text: `If you've got a project in mind, email is the quickest way: ${profile.email}. There's also a form at the bottom of the page.` },
  { keys: ["contact", "email", "mail", "reach", "phone", "number", "call", "message"], go: "contact", link: mail,
    text: `Email: ${profile.email}. Phone: ${profile.phone}. Based in ${profile.location}.` },
  { keys: ["cv", "resume", "download"], go: "home", text: "There's a Download CV button right at the top of the page." },
  { keys: ["where", "location", "live", "philippines", "country"], text: `Kevs is based in the ${profile.location}.` },
  { keys: ["school", "study", "degree", "graduate", "education", "bsit", "college"], text: `He's a ${profile.education}.` },
  { keys: ["thank", "thanks", "salamat", "cool", "nice", "awesome"], text: "Anytime! Say hi to Kevs for me." },
  { keys: ["ai", "bot", "chatgpt", "robot", "human", "real"],
    text: "I'm the assistant on Kevs's portfolio. When the AI is connected I answer with a language model, otherwise I fall back to quick answers Kevs wrote. For anything deeper, he reads his email." },
];

const hit = (t, k) => (k.length <= 3 ? t.includes(` ${k} `) : t.includes(` ${k}`));

export function answer(raw) {
  const t = ` ${raw.toLowerCase().replace(/[^a-z0-9\s'@.]/g, " ")} `;

  if (/\bflip\b|other side|turn (it|the badge) over/.test(t))
    return { text: "Flipping the badge. The back has his contact details.", event: "flip", go: "home", command: true };
  if (/\b(swing|push|spin|shake)\b/.test(t))
    return { text: "Whee! Gave the badge a push.", event: "swing", go: "home", command: true };

  const wantsLight = /\b(light|white|bright|day)\b/.test(t);
  const wantsDark = /\b(dark|black|night)\b/.test(t);
  if ((wantsLight || wantsDark) && /\b(mode|theme|colou?r|switch|turn|make|change|use)\b/.test(t)) {
    const mode = wantsLight && !wantsDark ? "light" : "dark";
    return { text: `Done, switched to ${mode} mode.`, mode, command: true };
  }

  let best = null, bestScore = 0;
  for (const intent of intents) {
    const score = intent.keys.filter((k) => hit(t, k)).length;
    if (score > bestScore) { best = intent; bestScore = score; }
  }
  if (best) return best;

  return {
    text: "Hmm, that one's beyond me. I can talk about Kevs's projects, skills, or how to reach him. Or just email him directly.",
    link: mail,
    fallback: true,
  };
}

// Real AI replies come from /api/chat (see server/chat-handler.js), which talks to OpenRouter.
// Override the URL with VITE_CHAT_ENDPOINT if your function lives somewhere else.
export async function askRemote(history) {
  const url = import.meta.env.VITE_CHAT_ENDPOINT || "/api/chat";
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 20000);
  try {
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      signal: ctrl.signal,
      body: JSON.stringify({ messages: history.map((m) => ({ role: m.from === "me" ? "user" : "assistant", content: m.text })) }),
    });
    if (!res.ok) return null;
    const data = await res.json();
    return typeof data.reply === "string" ? data.reply : null;
  } catch (e) {
    return null;
  } finally {
    clearTimeout(timer);
  }
}
