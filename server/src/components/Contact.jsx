import { useState } from "react";
import { Copy, Mail, MapPin, Phone } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Note } from "./Doodles.jsx";
import { profile } from "@/data/profile";

const COOLDOWN_MS = 60_000; // one message per minute per visitor
const COOLDOWN_KEY = "kevsdev-last-send";
const MAX_NAME = 100;
const MAX_EMAIL = 150;
const MAX_MESSAGE = 2000;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function Contact() {
  const [form, setForm] = useState({ name: "", email: "", message: "", botcheck: "" });
  const [sending, setSending] = useState(false);
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  async function copyEmail() {
    try {
      await navigator.clipboard.writeText(profile.email);
      toast.success("Email copied", { description: profile.email });
    } catch (e) {
      toast.error("Couldn't copy it", { description: `You can find it here: ${profile.email}` });
    }
  }

  function msLeftInCooldown() {
    try {
      const last = Number(localStorage.getItem(COOLDOWN_KEY) || 0);
      return Math.max(0, COOLDOWN_MS - (Date.now() - last));
    } catch (e) {
      return 0; // no localStorage (private window, etc.) - don't block sending over it
    }
  }

  async function onSubmit(e) {
    e.preventDefault();

    // honeypot: a real visitor never sees or fills this field, a bot usually does
    if (form.botcheck) return;

    const name = form.name.trim().slice(0, MAX_NAME);
    const email = form.email.trim().slice(0, MAX_EMAIL);
    const message = form.message.trim().slice(0, MAX_MESSAGE);

    if (!name || !message) {
      toast.error("Please fill in your name and message.");
      return;
    }
    if (!EMAIL_RE.test(email)) {
      toast.error("That email address doesn't look right.");
      return;
    }

    const waitMs = msLeftInCooldown();
    if (waitMs > 0) {
      toast.error("Please wait a bit", { description: `You can send another message in ${Math.ceil(waitMs / 1000)}s.` });
      return;
    }

    if (!profile.web3formsKey || profile.web3formsKey.startsWith("YOUR-")) {
      toast.error("Message form isn't set up yet", { description: `Email me directly at ${profile.email}.` });
      return;
    }

    setSending(true);
    try {
      const res = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({
          access_key: profile.web3formsKey,
          subject: `Portfolio message from ${name}`,
          from_name: name,
          name,
          email,
          message,
        }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok || !data?.success) throw new Error(data?.message || "Send failed");

      try { localStorage.setItem(COOLDOWN_KEY, String(Date.now())); } catch (err) {}
      toast.success("Message sent!", { description: "Thanks for reaching out, I'll get back to you soon." });
      setForm({ name: "", email: "", message: "", botcheck: "" });

      // Best-effort confirmation email back to the sender. The message is
      // already safely delivered above, so this never affects that outcome.
      fetch("/api/receipt", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email }),
      }).catch(() => {});
    } catch (err) {
      toast.error("Couldn't send it", { description: `Please email me directly at ${profile.email}.` });
    } finally {
      setSending(false);
    }
  }

  return (
    <section id="contact" className="grid items-start gap-12 lg:grid-cols-2">
      <div>
        <Note className="-rotate-2">got an idea?</Note>
        <h2 className="mt-3 font-display text-4xl font-extrabold tracking-tight">Let's work together</h2>
        <p className="mt-5 max-w-md text-lg leading-relaxed text-muted-foreground">
          Have a project in mind or just want to say hi? Feel free to reach out!
        </p>
        <ul className="mt-8 space-y-4">
          <li className="flex items-center gap-3"><Mail className="h-5 w-5 text-primary" />{profile.email}</li>
          <li className="flex items-center gap-3"><Phone className="h-5 w-5 text-primary" />{profile.phone}</li>
          <li className="flex items-center gap-3"><MapPin className="h-5 w-5 text-primary" />{profile.location}</li>
        </ul>
        <Button variant="outline" className="pop-soft mt-8" onClick={copyEmail}><Copy /> Copy email</Button>
      </div>

      <Card className="border-2 shadow-[6px_6px_0_0_hsl(var(--primary)/0.4)]">
        <CardContent className="p-6 md:p-8">
          <form onSubmit={onSubmit} className="space-y-5">
            <div className="grid gap-5 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="c-name">Name</Label>
                <Input id="c-name" required maxLength={MAX_NAME} value={form.name} onChange={set("name")} autoComplete="name" placeholder="Your name" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="c-email">Email</Label>
                <Input id="c-email" type="email" required maxLength={MAX_EMAIL} value={form.email} onChange={set("email")} autoComplete="email" placeholder="you@example.com" />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="c-msg">Message</Label>
              <Textarea id="c-msg" required rows={5} maxLength={MAX_MESSAGE} value={form.message} onChange={set("message")} placeholder="Tell me about your project" />
            </div>
            {/* honeypot: hidden from real visitors with CSS, bots tend to fill every field */}
            <input
              type="text"
              name="botcheck"
              value={form.botcheck}
              onChange={set("botcheck")}
              tabIndex={-1}
              autoComplete="off"
              className="absolute left-[-9999px] h-0 w-0 opacity-0"
              aria-hidden="true"
            />
            <Button type="submit" size="lg" className="pop" disabled={sending}>
              {sending ? "Sending…" : "Send message"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </section>
  );
}
