import { useEffect, useRef, useState } from "react";
import { ExternalLink, Github, Plus } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Note, Tape } from "./Doodles.jsx";
import { projects } from "@/data/projects";

const tilt = ["-rotate-1", "rotate-1", "-rotate-[0.5deg]"];
const reduced = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// Card cover: cycles through a project's pictures on its own (crossfade), so
// visitors see all of them without opening the case file. Pauses on
// hover/focus and stays on the first picture if the visitor prefers less motion.
function CardPreview({ p }) {
  const images = p.images || [];
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (images.length < 2 || paused || reduced()) return;
    const id = setInterval(() => setActive((a) => (a + 1) % images.length), 2800);
    return () => clearInterval(id);
  }, [images.length, paused]);

  if (!images.length) {
    return (
      <>
        <div aria-hidden className="absolute inset-0 opacity-20" style={{ backgroundImage: "repeating-linear-gradient(135deg, #fff 0 1px, transparent 1px 12px)" }} />
        <p.Icon className="relative h-10 w-10 text-white" aria-hidden />
      </>
    );
  }

  return (
    <div
      className="absolute inset-0"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      {images.map((src, idx) => (
        <img
          key={src}
          src={src}
          alt={idx === 0 ? `Screenshot of ${p.title}` : ""}
          aria-hidden={idx !== 0}
          loading="lazy"
          className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-700 ${idx === active ? "opacity-100" : "opacity-0"}`}
        />
      ))}
      {images.length > 1 && (
        <div className="absolute bottom-2 left-1/2 flex -translate-x-1/2 gap-1" aria-hidden="true">
          {images.map((src, idx) => (
            <span key={src} className={`h-1.5 w-1.5 rounded-full transition ${idx === active ? "bg-white" : "bg-white/40"}`} />
          ))}
        </div>
      )}
    </div>
  );
}

function Gallery({ p }) {
  const [active, setActive] = useState(0);
  const images = p.images || [];

  if (!images.length) {
    return (
      <div className={`relative grid h-40 place-items-center overflow-hidden rounded-lg bg-gradient-to-br ${p.cover}`}>
        <div aria-hidden className="absolute inset-0 opacity-20" style={{ backgroundImage: "repeating-linear-gradient(135deg, #fff 0 1px, transparent 1px 12px)" }} />
        <p.Icon className="relative h-14 w-14 text-white" aria-hidden />
      </div>
    );
  }

  return (
    <div>
      <img
        src={images[active]}
        alt={`Screenshot ${active + 1} of ${p.title}`}
        loading="lazy"
        className="max-h-72 w-full rounded-lg border-2 object-cover"
      />
      {images.length > 1 && (
        <ul className="mt-2 flex gap-2">
          {images.map((src, idx) => (
            <li key={src}>
              <button
                type="button"
                onClick={() => setActive(idx)}
                aria-label={`Show screenshot ${idx + 1} of ${p.title}`}
                aria-current={idx === active}
                className={`block h-14 w-20 overflow-hidden rounded-md border-2 transition ${
                  idx === active ? "border-primary" : "border-border opacity-70 hover:opacity-100"
                }`}
              >
                <img src={src} alt="" aria-hidden className="h-full w-full object-cover" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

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
              <CardPreview p={p} />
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
          <Gallery p={p} />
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
