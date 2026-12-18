import { useCallback, useEffect, useRef, useState } from "react";
import { MessageCircle, X, SendHorizontal } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { answer, askRemote, suggestions } from "@/lib/botBrain";
import { getMode, setMode } from "@/lib/theme";

const reduced = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export default function ChatBot() {
  const [open, setOpen] = useState(false);
  const [teaser, setTeaser] = useState(false);
  const [typing, setTyping] = useState(false);
  const [aiOk, setAiOk] = useState(null); // null = not tried yet
  const [value, setValue] = useState("");
  const [messages, setMessages] = useState([
    { id: 0, from: "bot", text: "Hey! I'm the little bot that lives on Kevs's portfolio. Ask me about his projects, skills, or how to reach him." },
  ]);
  const idRef = useRef(0);
  const logRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    const show = setTimeout(() => setTeaser(true), 3500);
    const hide = setTimeout(() => setTeaser(false), 12000);
    const openChat = () => setOpen(true);
    window.addEventListener("chat:open", openChat);
    return () => { clearTimeout(show); clearTimeout(hide); window.removeEventListener("chat:open", openChat); };
  }, []);

  useEffect(() => {
    if (open) {
      setTeaser(false);
      const t = setTimeout(() => inputRef.current?.focus({ preventScroll: true }), 60);
      return () => clearTimeout(t);
    }
  }, [open]);

  useEffect(() => {
    const el = logRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [messages, typing, open]);

  const send = useCallback(async (text) => {
    const q = text.trim();
    if (!q || typing) return;
    setValue("");
    const mine = { id: ++idRef.current, from: "me", text: q };
    setMessages((m) => [...m, mine]);
    setTyping(true);

    // Commands (flip, swing, light/dark) are handled instantly; everything else goes to the AI.
    const local = answer(q);
    const [remote] = await Promise.all([
      local.command ? null : askRemote([...messages, mine]),
      new Promise((r) => setTimeout(r, reduced() ? 150 : 450 + Math.random() * 400)),
    ]);
    if (!local.command) setAiOk(Boolean(remote));

    const link = remote && local.fallback ? undefined : local.link;
    setMessages((m) => [...m, { id: ++idRef.current, from: "bot", text: remote || local.text, link }]);
    setTyping(false);

    if (local.mode) setMode(local.mode === "toggle" ? (getMode() === "dark" ? "light" : "dark") : local.mode);
    if (local.event) window.dispatchEvent(new CustomEvent("badge", { detail: local.event }));
    if (local.go) {
      if (window.innerWidth < 640) setOpen(false);
      document.getElementById(local.go)?.scrollIntoView({ behavior: reduced() ? "auto" : "smooth" });
    }
  }, [messages, typing]);

  return (
    <>
      {open && (
        <div
          id="chat-panel"
          role="dialog"
          aria-label="Chat with the portfolio bot"
          onKeyDown={(e) => e.key === "Escape" && setOpen(false)}
          className="fixed inset-x-3 bottom-24 z-50 flex h-[min(70vh,520px)] flex-col overflow-hidden rounded-2xl border-2 border-border bg-card shadow-[6px_6px_0_0_hsl(var(--primary)/0.5)] animate-in fade-in-0 slide-in-from-bottom-4 sm:inset-x-auto sm:right-5 sm:w-[380px]"
        >
          <div className="flex items-center gap-3 border-b bg-secondary px-4 py-3">
            <img src="/avatar.png" alt="" width="36" height="36" className="h-9 w-9 rounded-full object-cover ring-2 ring-primary" />
            <div className="min-w-0 flex-1">
              <p className="font-mono text-sm font-medium leading-tight">kevs@portfolio</p>
              <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" /> {aiOk === false ? "quick-answer mode" : "AI assistant"}
              </p>
            </div>
            <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => setOpen(false)} aria-label="Close chat">
              <X />
            </Button>
          </div>

          <div ref={logRef} role="log" aria-live="polite" className="no-scrollbar flex-1 space-y-3 overflow-y-auto px-4 py-4">
            {messages.map((m) => (
              <div key={m.id} className={`flex flex-col ${m.from === "me" ? "items-end" : "items-start"}`}>
                <p className={`max-w-[85%] px-3.5 py-2 text-sm leading-relaxed ${
                  m.from === "me"
                    ? "rounded-2xl rounded-br-md bg-primary text-primary-foreground"
                    : "rounded-2xl rounded-bl-md bg-secondary"
                }`}>
                  {m.text}
                </p>
                {m.link && (
                  <Button asChild size="sm" variant="outline" className="mt-2">
                    <a href={m.link.href}>{m.link.label}</a>
                  </Button>
                )}
              </div>
            ))}
            {typing && (
              <div className="flex items-center gap-1 rounded-2xl rounded-bl-md bg-secondary px-4 py-3 w-fit" aria-label="Typing">
                {[0, 1, 2].map((i) => (
                  <span key={i} className="h-1.5 w-1.5 rounded-full bg-muted-foreground motion-safe:animate-bounce" style={{ animationDelay: `${i * 120}ms` }} />
                ))}
              </div>
            )}
          </div>

          <div className="border-t">
            <div className="no-scrollbar flex gap-2 overflow-x-auto px-4 py-2.5">
              {suggestions.map((s) => (
                <button key={s} type="button" onClick={() => send(s)} disabled={typing}
                  className="shrink-0 rounded-full border bg-background px-3 py-1 text-xs text-muted-foreground transition hover:border-primary hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50">
                  {s}
                </button>
              ))}
            </div>
            <form onSubmit={(e) => { e.preventDefault(); send(value); }} className="flex gap-2 px-4 pb-4">
              <Input ref={inputRef} value={value} onChange={(e) => setValue(e.target.value)} maxLength={500} placeholder="Ask something..." aria-label="Your message" autoComplete="off" />
              <Button type="submit" size="icon" aria-label="Send" disabled={!value.trim() || typing}>
                <SendHorizontal />
              </Button>
            </form>
          </div>
        </div>
      )}

      {/* floating bubble */}
      <div className="fixed bottom-5 right-5 z-50 flex items-end gap-3">
        {teaser && !open && (
          <button type="button" onClick={() => setOpen(true)}
            className="mb-1 hidden -rotate-2 rounded-2xl rounded-br-sm border-2 bg-card px-4 py-2 font-hand text-xl shadow-[3px_3px_0_0_hsl(var(--primary)/0.5)] animate-in fade-in-0 slide-in-from-right-2 sm:block">
            psst, ask me anything
          </button>
        )}
        <Button
          size="icon"
          onClick={() => setOpen((o) => !o)}
          aria-label={open ? "Close chat" : "Chat with kevs@portfolio"}
          aria-expanded={open}
          aria-controls="chat-panel"
          className="pop relative h-14 w-14 rounded-full"
        >
          {open ? <X className="!size-6" /> : <MessageCircle className="!size-6" />}
          {!open && <span className="absolute right-0.5 top-0.5 h-3 w-3 rounded-full border-2 border-primary bg-emerald-400" />}
        </Button>
      </div>
    </>
  );
}
