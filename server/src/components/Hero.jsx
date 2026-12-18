import { Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import IdBadge from "./IdBadge.jsx";
import { Squiggle, Highlight, Note } from "./Doodles.jsx";
import { profile } from "@/data/profile";

export default function Hero() {
  return (
    <section id="home" className="relative lg:min-h-[580px]">
      <div className="relative z-10 max-w-xl space-y-7 lg:pt-6">
        <Note className="inline-block -rotate-2 text-3xl">hello there!</Note>

        <h1 className="font-display text-5xl font-extrabold leading-[1.05] tracking-tight md:text-6xl">
          Hi, I'm <Squiggle>Kevs</Squiggle>. I build web apps people <Highlight>actually enjoy</Highlight> using.
        </h1>

        <p className="max-w-md text-lg leading-relaxed text-muted-foreground">
          I build modern web applications with React, creating fast, responsive, and user-friendly experiences.
        </p>

        <div className="flex flex-wrap gap-4 pt-1">
          <Button asChild size="lg" className="pop">
            <a href="#projects">See my work</a>
          </Button>
          <Button asChild size="lg" variant="outline" className="pop-soft">
            <a href={profile.cv} download><Download /> Download CV</a>
          </Button>
        </div>
      </div>

      <IdBadge />
    </section>
  );
}
