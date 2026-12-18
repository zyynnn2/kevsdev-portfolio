import { ExternalLink, Github, Plus } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Note, Tape } from "./Doodles.jsx";
import { projects } from "@/data/projects";

const tilt = ["-rotate-1", "rotate-1", "-rotate-[0.5deg]"];

function Folder({ p, i }) {
  return (
    <li className="pt-4">
      <Dialog>
        <DialogTrigger asChild>
          <button
            type="button"
            className={`group relative block w-full rounded-xl border-2 bg-card p-3 text-left shadow-[6px_6px_0_0_hsl(var(--primary)/0.35)] transition duration-200 hover:-translate-y-1.5 hover:rotate-0 hover:border-primary hover:shadow-[9px_9px_0_0_hsl(var(--primary)/0.6)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${tilt[i % tilt.length]}`}
          >
            <Tape className="-top-3 left-1/2 -translate-x-1/2 -rotate-2" />
            <div
              className={`relative grid h-28 place-items-center overflow-hidden rounded-lg bg-gradient-to-br ${p.cover}`}
            >
              {p.image ? (
                <img
                  src={p.image}
                  alt={`Screenshot of ${p.title}`}
                  loading="lazy"
                  className="absolute inset-0 h-full w-full object-cover"
                />
              ) : (
                <>
                  <div aria-hidden className="absolute inset-0 opacity-20" style={{ backgroundImage: "repeating-linear-gradient(135deg, #fff 0 1px, transparent 1px 12px)" }} />
                  <p.Icon className="relative h-10 w-10 text-white" aria-hidden />
                </>
              )}
            </div>
            <div className="space-y-1.5 px-1 pb-1 pt-4">
              <p className="font-hand text-xl leading-none text-primary">{p.kind}</p>
              <h3 className="font-display text-xl font-extrabold leading-tight">{p.title}</h3>
              <p className="text-sm text-muted-foreground">{p.desc}</p>
              <ul className="flex flex-wrap gap-1.5 pt-2">
                {p.stack.map((s) => (<li key={s}><Badge variant="outline">{s}</Badge></li>))}
              </ul>
              <p className="pt-3 text-sm font-medium underline decoration-primary decoration-2 underline-offset-4 group-hover:decoration-wavy">Open case file</p>
            </div>
          </button>
        </DialogTrigger>

        <DialogContent>
          <DialogHeader>
            <p className="font-hand text-xl leading-none text-primary">{p.kind}</p>
            <DialogTitle className="font-display text-2xl font-extrabold">{p.title}</DialogTitle>
            <DialogDescription>{p.desc}</DialogDescription>
          </DialogHeader>
          {p.image ? (
            <img
              src={p.image}
              alt={`Screenshot of ${p.title}`}
              loading="lazy"
              className="max-h-72 w-full rounded-lg border-2 object-cover"
            />
          ) : (
            <div
              className={`relative grid h-40 place-items-center overflow-hidden rounded-lg bg-gradient-to-br ${p.cover}`}
            >
              <div aria-hidden className="absolute inset-0 opacity-20" style={{ backgroundImage: "repeating-linear-gradient(135deg, #fff 0 1px, transparent 1px 12px)" }} />
              <p.Icon className="relative h-14 w-14 text-white" aria-hidden />
            </div>
          )}
          <div>
            <p className="mb-2 text-sm text-muted-foreground">Built with</p>
            <ul className="flex flex-wrap gap-1.5">
              {p.stack.map((s) => (<li key={s}><Badge variant="secondary">{s}</Badge></li>))}
            </ul>
          </div>
          <div className="flex flex-wrap gap-3 pt-2">
            <Button asChild className="pop"><a href={p.live}><ExternalLink /> Live demo</a></Button>
            <Button asChild variant="outline" className="pop-soft"><a href={p.source}><Github /> Source code</a></Button>
          </div>
        </DialogContent>
      </Dialog>
    </li>
  );
}

export default function Projects() {
  return (
    <section id="projects">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <Note className="-rotate-2">things I've built</Note>
          <h2 className="mt-3 font-display text-4xl font-extrabold tracking-tight">Featured projects</h2>
        </div>
        <a href="#" className="rounded text-sm font-medium underline decoration-primary decoration-2 underline-offset-4 hover:decoration-wavy focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
          View all projects
        </a>
      </div>
      <ul className="mt-10 grid gap-8 md:grid-cols-3">
        {projects.map((p, i) => (<Folder key={p.file} p={p} i={i} />))}
        <li className="pt-4">
          <a
            href="#contact"
            className="flex h-full min-h-[330px] flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-border p-6 text-muted-foreground transition hover:border-primary hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <Plus aria-hidden className="h-10 w-10" />
            <span className="font-hand text-2xl leading-none">your project?</span>
          </a>
        </li>
      </ul>
    </section>
  );
}
