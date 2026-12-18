import { Plus } from "lucide-react";
import { Note } from "./Doodles.jsx";
import { skills } from "@/data/skills";
import { cn } from "@/lib/utils";

const tilt = ["-rotate-2", "rotate-1", "rotate-2", "-rotate-1", "rotate-1", "-rotate-2"];
const tile =
  "flex aspect-square flex-col items-center justify-center gap-2.5 rounded-2xl border-2 p-3 transition duration-200 hover:-translate-y-1.5 hover:rotate-0";

export default function Skills() {
  return (
    <section id="skills" className="grid items-center gap-10 lg:grid-cols-[0.7fr_2fr]">
      <div>
        <Note className="-rotate-2">the stuff I work with</Note>
        <h2 className="mt-3 font-display text-4xl font-extrabold tracking-tight">My skills</h2>
        <p className="mt-4 max-w-xs text-muted-foreground">The tools I reach for when I'm building something.</p>
      </div>

      <ul className="grid grid-cols-3 gap-4 sm:grid-cols-4 lg:grid-cols-6">
        {skills.map(({ name, Icon, color }, i) => (
          <li key={name}>
            <div
              className={cn(
                tile,
                "group border-border bg-card shadow-[5px_5px_0_0_hsl(var(--primary)/0.35)] hover:border-primary hover:shadow-[8px_8px_0_0_hsl(var(--primary)/0.6)]",
                tilt[i % tilt.length]
              )}
            >
              <Icon aria-hidden className={cn("h-9 w-9 transition-transform duration-200 group-hover:scale-110", color)} />
              <span className="text-xs font-medium text-muted-foreground transition-colors group-hover:text-foreground">{name}</span>
            </div>
          </li>
        ))}
        <li>
          <a href="#contact" className={cn(tile, "-rotate-1 border-dashed border-border text-muted-foreground hover:border-primary hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring")}>
            <Plus aria-hidden className="h-8 w-8" />
            <span className="font-hand text-xl leading-none">your idea?</span>
          </a>
        </li>
      </ul>
    </section>
  );
}
