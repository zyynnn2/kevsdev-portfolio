import { Menu } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetClose, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import ModeSwitch from "./ModeSwitch.jsx";
import { nav } from "@/data/nav";

export default function Header({ active }) {
  return (
    <header className="sticky top-0 z-40 border-b border-border/60 bg-background/95">
      <div className="container flex h-14 items-center justify-between gap-4">
        <a href="#home" className="flex items-center gap-2 rounded font-display text-lg font-extrabold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
          <span className="font-mono text-primary">&lt;/&gt;</span> KevsDev
        </a>

        <nav aria-label="Sections" className="hidden md:block">
          <ul className="flex items-center gap-6 text-sm">
            {nav.map(({ id, label }) => (
              <li key={id}>
                <a
                  href={`#${id}`}
                  aria-current={active === id ? "true" : undefined}
                  className={`rounded underline-offset-[10px] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                    active === id ? "text-foreground underline decoration-primary decoration-wavy decoration-2" : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex items-center gap-3">
          <ModeSwitch />

          <Sheet>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" className="md:hidden" aria-label="Open menu"><Menu /></Button>
            </SheetTrigger>
            <SheetContent side="right">
              <SheetHeader>
                <SheetTitle>Menu</SheetTitle>
                <SheetDescription className="sr-only">Jump to a section of the page</SheetDescription>
              </SheetHeader>
              <ul className="mt-6 space-y-1">
                {nav.map(({ id, label }) => (
                  <li key={id}>
                    <SheetClose asChild>
                      <a href={`#${id}`} className="block rounded-md px-3 py-2 text-lg hover:bg-accent">{label}</a>
                    </SheetClose>
                  </li>
                ))}
              </ul>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
