import { MapPin, Mail, GraduationCap } from "lucide-react";
import { Highlight, Note, Tape } from "./Doodles.jsx";
import { profile } from "@/data/profile";

const things = [
  ["Web development", "HTML, Tailwind CSS, React, Next.js"],
  ["Backend development", "JavaScript, PHP, Laravel"],
  ["Database management", "MySQL, PostgreSQL, Firebase"],
  ["UI/UX design", "Figma, making it feel right"],
];

export default function About() {
  return (
    <section id="about" className="grid gap-14 lg:grid-cols-[1.15fr_1fr]">
      <div>
        <Note className="-rotate-2">a little about me</Note>
        <h2 className="mt-3 font-display text-4xl font-extrabold tracking-tight">About me</h2>
        <p className="mt-6 max-w-xl text-xl leading-relaxed">
          I'm Kevs, a passionate IT graduate and aspiring <Highlight>full-stack developer</Highlight>. I enjoy building web
          applications, learning new technologies, and turning ideas into reality.
        </p>
        <ul className="mt-8 flex flex-wrap gap-x-7 gap-y-3 text-sm text-muted-foreground">
          <li className="flex items-center gap-2"><MapPin className="h-4 w-4 text-primary" />{profile.location}</li>
          <li className="flex items-center gap-2"><Mail className="h-4 w-4 text-primary" />{profile.email}</li>
          <li className="flex items-center gap-2"><GraduationCap className="h-4 w-4 text-primary" />{profile.education}</li>
        </ul>
      </div>

      <div className="relative">
        <h3 className="font-display text-2xl font-extrabold">What I do</h3>
        <ol className="mt-4">
          {things.map(([title, sub], i) => (
            <li key={title} className="flex items-baseline gap-4 border-b border-dashed py-3.5">
              <span className="w-8 font-hand text-3xl leading-none text-primary">{String(i + 1).padStart(2, "0")}</span>
              <span>
                <span className="block font-medium">{title}</span>
                <span className="text-sm text-muted-foreground">{sub}</span>
              </span>
            </li>
          ))}
        </ol>

        <div className="relative mt-8 w-56 rotate-3 bg-amber-200 p-4 pt-6 font-hand text-2xl leading-tight text-stone-800 shadow-lg lg:ml-auto">
          <Tape className="-top-3 left-1/2 -translate-x-1/2 -rotate-3" />
          psst... try dragging the ID badge at the top. It swings.
        </div>
      </div>
    </section>
  );
}
