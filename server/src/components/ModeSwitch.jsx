import { useEffect, useState } from "react";
import { getMode, setMode } from "@/lib/theme";

const options = [
  ["dark", "Dark mode", "#0b0916"],
  ["light", "Light mode", "#ffffff"],
];

/** Two dots: black = dark mode, white = light mode. */
export default function ModeSwitch({ className = "" }) {
  const [mode, setCurrent] = useState(getMode());

  useEffect(() => {
    const sync = () => setCurrent(getMode());
    window.addEventListener("themechange", sync);
    return () => window.removeEventListener("themechange", sync);
  }, []);

  return (
    <div role="radiogroup" aria-label="Color mode" className={`flex items-center gap-2 ${className}`}>
      {options.map(([value, label, bg]) => (
        <button
          key={value}
          type="button"
          role="radio"
          aria-checked={mode === value}
          aria-label={label}
          title={label}
          onClick={() => setMode(value)}
          className={`h-5 w-5 rounded-full border-2 border-foreground/40 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
            mode === value ? "ring-2 ring-primary ring-offset-2 ring-offset-background" : "opacity-80 hover:opacity-100"
          }`}
          style={{ background: bg }}
        />
      ))}
    </div>
  );
}
