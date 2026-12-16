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

export default function Contact() {
  const [form, setForm] = useState({ name: "", email: "", message: "" });
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  async function copyEmail() {
    try {
      await navigator.clipboard.writeText(profile.email);
      toast.success("Email copied", { description: profile.email });
    } catch (e) {
      toast.error("Couldn't copy it", { description: `You can find it here: ${profile.email}` });
    }
  }

  function onSubmit(e) {
    e.preventDefault();
    const subject = encodeURIComponent(`Hello Kevs, from ${form.name}`);
    const body = encodeURIComponent(`${form.message}\n\n${form.name}\n${form.email}`);
    window.location.href = `mailto:${profile.email}?subject=${subject}&body=${body}`;
    toast("Opening your mail app", { description: `If nothing happens, email ${profile.email} directly.` });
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
                <Input id="c-name" required value={form.name} onChange={set("name")} autoComplete="name" placeholder="Your name" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="c-email">Email</Label>
                <Input id="c-email" type="email" required value={form.email} onChange={set("email")} autoComplete="email" placeholder="you@example.com" />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="c-msg">Message</Label>
              <Textarea id="c-msg" required rows={5} value={form.message} onChange={set("message")} placeholder="Tell me about your project" />
            </div>
            <Button type="submit" size="lg" className="pop">Send message</Button>
          </form>
        </CardContent>
      </Card>
    </section>
  );
}
