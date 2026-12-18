/** Hand-drawn squiggle under a word. */
export function Squiggle({ children }) {
  return (
    <span className="relative inline-block">
      <span className="relative z-10">{children}</span>
      <svg aria-hidden viewBox="0 0 120 12" preserveAspectRatio="none" className="absolute -bottom-2 left-0 h-3 w-full text-primary">
        <path d="M2 8 C 22 2, 38 12, 60 6 S 100 10, 118 4" fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" />
      </svg>
    </span>
  );
}

/** Highlighter-pen effect. */
export function Highlight({ children }) {
  return <span className="marker">{children}</span>;
}

/** Handwritten annotation. */
export function Note({ children, className = "" }) {
  return <p className={`font-hand text-2xl leading-none text-primary ${className}`}>{children}</p>;
}

/** Strip of masking tape. */
export function Tape({ className = "" }) {
  return (
    <span aria-hidden className={`absolute h-6 w-20 bg-amber-200/70 shadow-sm ${className}`} style={{ clipPath: "polygon(0 8%, 4% 0, 8% 10%, 92% 0, 96% 10%, 100% 4%, 100% 92%, 95% 100%, 90% 90%, 6% 100%, 2% 88%, 0 96%)" }} />
  );
}
