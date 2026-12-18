import { useCallback, useEffect, useRef, useState } from "react";
import { RotateCw, Wind, Mail, Phone, MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { profile } from "@/data/profile";

/* ---------- physics constants (px) ---------- */
const CARD_W = 220;
const CARD_H = 330;
const SLOT = 30;       // clip sits this far above the card's top edge
const SEGS = 6;        // rope segments
const SEG_LEN = 34;
const GRAVITY = 0.55;  // px per step^2
const DAMP = 0.995;
const ITER = 12;
const VMAX = 40;

const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const prefersReducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function buildBody(cx) {
  const pts = [];
  for (let i = 0; i <= SEGS; i++) pts.push({ x: cx, y: i * SEG_LEN, px: cx, py: i * SEG_LEN, pin: i === 0 });
  const topY = SEGS * SEG_LEN + SLOT;
  const corners = [
    [cx - CARD_W / 2, topY],
    [cx + CARD_W / 2, topY],
    [cx + CARD_W / 2, topY + CARD_H],
    [cx - CARD_W / 2, topY + CARD_H],
  ];
  corners.forEach(([x, y]) => pts.push({ x, y, px: x, py: y, pin: false }));

  const P = SEGS, A = SEGS + 1, B = SEGS + 2, C = SEGS + 3, D = SEGS + 4;
  const pairs = [];
  for (let i = 0; i < SEGS; i++) pairs.push([i, i + 1]);
  pairs.push([P, A], [P, B], [P, C], [P, D], [A, B], [B, C], [C, D], [D, A], [A, C], [B, D]);
  const cons = pairs.map(([i, j]) => [i, j, Math.hypot(pts[i].x - pts[j].x, pts[i].y - pts[j].y)]);
  return { pts, cons, P, A, B, C, D };
}

/* decorative barcode */
const BARS = [2, 1, 3, 1, 1, 2, 3, 1, 2, 2, 1, 3, 1, 2, 1, 1, 3, 2, 1, 2, 3, 1, 1, 2, 1, 3, 2, 1, 1, 2, 3, 1];
function Barcode({ className = "" }) {
  return (
    <div aria-hidden className={`flex h-7 items-stretch gap-[2px] ${className}`}>
      {BARS.map((w, i) => (
        <span key={i} className="bg-foreground/80" style={{ width: w }} />
      ))}
    </div>
  );
}

export default function IdBadge() {
  const stageRef = useRef(null);
  const cardRef = useRef(null);
  const ropeRef = useRef(null);
  const ropeTexRef = useRef(null);
  const clipRef = useRef(null);
  const anchorRef = useRef(null);
  const bodyRef = useRef(null);
  const dragRef = useRef(null);
  const lastTap = useRef(0);
  const swingRef = useRef(() => {});
  const [flipped, setFlipped] = useState(false);

  const flip = useCallback(() => setFlipped((f) => !f), []);

  /* ---- simulation ---- */
  useEffect(() => {
    const stage = stageRef.current;
    let W = stage.clientWidth || 400;
    let H = stage.clientHeight || 600;
    let anchorX = W / 2;
    const body = buildBody(anchorX);
    bodyRef.current = body;
    const { pts, cons, P, A, B, C, D } = body;
    const reduced = prefersReducedMotion();

    function render() {
      const a = pts[A], b = pts[B], p = pts[P];
      const ang = Math.atan2(b.y - a.y, b.x - a.x);
      const cos = Math.cos(ang), sin = Math.sin(ang);
      cardRef.current.style.transform = `translate(${a.x}px, ${a.y}px) rotate(${ang}rad)`;

      // slot position on the card (top centre, 16px down)
      const mx = a.x + cos * (CARD_W / 2) - sin * 16;
      const my = a.y + sin * (CARD_W / 2) + cos * 16;

      let d = `M ${pts[0].x} ${pts[0].y}`;
      for (let i = 1; i <= SEGS; i++) d += ` L ${pts[i].x} ${pts[i].y}`;
      d += ` L ${mx} ${my}`;
      ropeRef.current.setAttribute("d", d);
      ropeTexRef.current.setAttribute("d", d);

      const clipAng = (Math.atan2(my - p.y, mx - p.x) * 180) / Math.PI - 90;
      clipRef.current.setAttribute("transform", `translate(${p.x} ${p.y}) rotate(${clipAng})`);
      anchorRef.current.setAttribute("transform", `translate(${pts[0].x} ${pts[0].y})`);
    }

    function step() {
      for (const p of pts) {
        if (p.pin) continue;
        const vx = clamp((p.x - p.px) * DAMP, -VMAX, VMAX);
        const vy = clamp((p.y - p.py) * DAMP, -VMAX, VMAX);
        p.px = p.x; p.py = p.y;
        p.x += vx; p.y += vy + GRAVITY;
      }

      const drag = dragRef.current;
      if (drag) {
        const a = pts[A], b = pts[B], dd = pts[D];
        const ex = { x: (b.x - a.x) / CARD_W, y: (b.y - a.y) / CARD_W };
        const ey = { x: (dd.x - a.x) / CARD_H, y: (dd.y - a.y) / CARD_H };
        const gx = a.x + ex.x * drag.u + ey.x * drag.v;
        const gy = a.y + ex.y * drag.u + ey.y * drag.v;
        const dx = drag.x - gx, dy = drag.y - gy;
        const corners = [A, B, C, D];
        const weights = corners.map((i) => 1 / (Math.hypot(pts[i].x - gx, pts[i].y - gy) + 25));
        const sum = weights.reduce((s, w) => s + w, 0);
        corners.forEach((i, k) => {
          const f = 0.4 * Math.min(1, (weights[k] / sum) * 2.2);
          pts[i].x += dx * f; pts[i].y += dy * f;
          pts[i].px += dx * f * 0.6; pts[i].py += dy * f * 0.6;
        });
      }

      for (let k = 0; k < ITER; k++) {
        for (const [i, j, len] of cons) {
          const a = pts[i], b = pts[j];
          const dx = b.x - a.x, dy = b.y - a.y;
          const dist = Math.hypot(dx, dy) || 0.0001;
          const diff = (dist - len) / dist;
          const wa = a.pin ? 0 : 1, wb = b.pin ? 0 : 1;
          const tw = wa + wb;
          if (!tw) continue;
          a.x += (dx * diff * wa) / tw; a.y += (dy * diff * wa) / tw;
          b.x -= (dx * diff * wb) / tw; b.y -= (dy * diff * wb) / tw;
        }
        for (const i of [P, A, B, C, D]) {
          pts[i].x = clamp(pts[i].x, 4, W - 4);
          pts[i].y = clamp(pts[i].y, 0, H - 4);
        }
      }
    }

    swingRef.current = (dir = Math.random() < 0.5 ? -1 : 1) => {
      for (const p of pts) {
        if (p.pin) continue;
        p.px -= dir * 16 * (0.6 + 0.4 * Math.random());
      }
    };

    const ro = new ResizeObserver(() => {
      const nw = stage.clientWidth, nh = stage.clientHeight;
      if (!nw) return;
      const dx = nw / 2 - anchorX;
      pts.forEach((p) => { p.x += dx; p.px += dx; });
      anchorX = nw / 2; W = nw; H = nh;
      if (reduced) render();
    });
    ro.observe(stage);

    render();
    if (reduced) return () => ro.disconnect();

    // a little hello when the page loads
    swingRef.current(1);

    let raf, last = performance.now(), acc = 0;
    const loop = (now) => {
      acc += Math.min(100, now - last);
      last = now;
      let n = 0;
      while (acc >= 1000 / 60 && n < 4) { step(); acc -= 1000 / 60; n++; }
      render();
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);

    return () => { cancelAnimationFrame(raf); ro.disconnect(); };
  }, []);

  /* ---- events from the command menu ---- */
  useEffect(() => {
    const onBadge = (e) => (e.detail === "flip" ? flip() : swingRef.current());
    window.addEventListener("badge", onBadge);
    return () => window.removeEventListener("badge", onBadge);
  }, [flip]);

  /* ---- pointer interaction ---- */
  function onPointerDown(e) {
    if (prefersReducedMotion() || !bodyRef.current) return;
    const { pts, A, B, D } = bodyRef.current;
    const rect = stageRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left, y = e.clientY - rect.top;
    const a = pts[A], b = pts[B], dd = pts[D];
    const ex = { x: (b.x - a.x) / CARD_W, y: (b.y - a.y) / CARD_W };
    const ey = { x: (dd.x - a.x) / CARD_H, y: (dd.y - a.y) / CARD_H };
    const rx = x - a.x, ry = y - a.y;
    dragRef.current = {
      id: e.pointerId, x, y, sx: x, sy: y, t: performance.now(), moved: 0,
      u: rx * ex.x + ry * ex.y, v: rx * ey.x + ry * ey.y,
    };
    e.currentTarget.setPointerCapture(e.pointerId);
  }

  function onPointerMove(e) {
    const d = dragRef.current;
    if (!d || d.id !== e.pointerId) return;
    const rect = stageRef.current.getBoundingClientRect();
    d.x = e.clientX - rect.left; d.y = e.clientY - rect.top;
    d.moved = Math.max(d.moved, Math.hypot(d.x - d.sx, d.y - d.sy));
  }

  function endDrag(e) {
    const d = dragRef.current;
    dragRef.current = null;
    if (e.type === "pointercancel" || !d) return;
    const now = performance.now();
    if (d.moved < 6 && now - d.t < 350) {
      if (now - lastTap.current < 400) { flip(); lastTap.current = 0; }
      else lastTap.current = now;
    }
  }

  function onKeyDown(e) {
    if (e.key === "Enter" || e.key === " ") { e.preventDefault(); flip(); }
    else if (e.key === "ArrowLeft") swingRef.current(-1);
    else if (e.key === "ArrowRight") swingRef.current(1);
  }

  return (
    <div
      ref={stageRef}
      className="relative mt-10 h-[620px] w-full lg:absolute lg:-top-[4.5rem] lg:right-0 lg:mt-0 lg:h-[640px] lg:w-[46%]"
    >
      {/* handwritten hint */}
      <div aria-hidden className="pointer-events-none absolute left-0 top-[40%] hidden w-40 -rotate-6 lg:block">
        <p className="font-hand text-3xl leading-none text-primary">grab me!</p>
        <svg viewBox="0 0 120 60" className="ml-6 mt-1 h-14 w-28 text-primary" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
          <path d="M6 8 C 30 4, 70 10, 100 44" />
          <path d="M84 40 L101 46 L103 28" />
        </svg>
      </div>

      {/* the card */}
      <div
        ref={cardRef}
        role="group"
        tabIndex={0}
        aria-label="Interactive ID badge. Drag to swing it. Press Enter to flip it."
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onKeyDown={onKeyDown}
        className="absolute left-0 top-0 cursor-grab touch-none select-none rounded-2xl outline-none focus-visible:ring-2 focus-visible:ring-ring active:cursor-grabbing"
        style={{ width: CARD_W, height: CARD_H, transformOrigin: "0 0", perspective: 1200, willChange: "transform" }}
      >
        <div
          className="relative h-full w-full transition-transform duration-700 [transform-style:preserve-3d] motion-reduce:transition-none"
          style={{ transform: flipped ? "rotateY(180deg)" : "rotateY(0deg)" }}
        >
          {/* front */}
          <div className="absolute inset-0 overflow-hidden rounded-2xl border bg-card shadow-2xl shadow-black/60 [backface-visibility:hidden]" aria-hidden={flipped}>
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-white/[0.07] via-transparent to-primary/10" />
            <div className="absolute left-1/2 top-3 h-2 w-14 -translate-x-1/2 rounded-full border bg-background" />

            <div className="flex items-center justify-between px-4 pt-8 text-xs">
              <span className="flex items-center gap-1.5 font-display text-sm font-semibold">
                <span className="font-mono text-primary">&lt;/&gt;</span> KevsDev
              </span>
              <span className="font-mono text-muted-foreground">Developer ID</span>
            </div>

            <div className="mt-3 flex flex-col items-center">
              <img src="/avatar.png" alt="" width="80" height="80" draggable="false" className="h-20 w-20 rounded-full object-cover ring-2 ring-primary ring-offset-4 ring-offset-card" />
              <p className="mt-3 font-display text-2xl font-extrabold leading-none">{profile.name}</p>
              <p className="mt-1 text-sm font-medium text-primary">{profile.role}</p>
            </div>

            <dl className="mx-4 mt-3 grid grid-cols-[auto_1fr] gap-x-3 gap-y-0.5 border-t pt-2 font-mono text-[11px]">
              <dt className="text-muted-foreground">ID no.</dt><dd>{profile.id}</dd>
              <dt className="text-muted-foreground">Base</dt><dd>{profile.location}</dd>
              <dt className="text-muted-foreground">Degree</dt><dd>{profile.education.replace(" graduate", "")}</dd>
            </dl>

            <Barcode className="absolute bottom-3 left-4 right-4 justify-center" />
          </div>

          {/* back */}
          <div className="absolute inset-0 overflow-hidden rounded-2xl border bg-card shadow-2xl shadow-black/60 [backface-visibility:hidden] [transform:rotateY(180deg)]" aria-hidden={!flipped}>
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-tr from-primary/10 via-transparent to-white/[0.06]" />
            <div className="h-10 bg-black/80" />
            <div className="space-y-3 px-4 pt-4">
              <p className="font-display text-xl font-semibold leading-tight">Found this badge? Say hi.</p>
              <ul className="space-y-1.5 text-xs text-muted-foreground">
                <li className="flex items-center gap-2"><Mail className="h-3.5 w-3.5 text-primary" />{profile.email}</li>
                <li className="flex items-center gap-2"><Phone className="h-3.5 w-3.5 text-primary" />{profile.phone}</li>
                <li className="flex items-center gap-2"><MapPin className="h-3.5 w-3.5 text-primary" />{profile.location}</li>
              </ul>
              <div className="flex flex-wrap gap-1.5 pt-1">
                {["React", "Next.js", "PHP", "Laravel", "MySQL", "PostgreSQL"].map((s) => (
                  <Badge key={s} variant="secondary" className="font-mono text-[10px] font-medium">{s}</Badge>
                ))}
              </div>
            </div>
            <Barcode className="absolute bottom-3 left-4 right-4 justify-center" />
          </div>
        </div>
      </div>

      {/* rope + clip (drawn above the card; ignores the pointer) */}
      <svg aria-hidden className="pointer-events-none absolute inset-0 h-full w-full overflow-visible">
        <path ref={ropeRef} fill="none" stroke="hsl(var(--primary))" strokeWidth="9" strokeLinecap="round" strokeLinejoin="round" opacity="0.95" />
        <path ref={ropeTexRef} fill="none" stroke="hsl(var(--background))" strokeOpacity="0.45" strokeWidth="1.5" strokeDasharray="2 7" strokeLinecap="round" strokeLinejoin="round" />
        <g ref={anchorRef}>
          <rect x="-22" y="-8" width="44" height="12" rx="4" fill="hsl(var(--secondary))" stroke="hsl(var(--border))" />
          <circle cx="0" cy="-2" r="2.5" fill="hsl(var(--muted-foreground))" />
        </g>
        <g ref={clipRef}>
          <rect x="-8" y="-14" width="16" height="30" rx="5" fill="hsl(var(--secondary))" stroke="hsl(var(--muted-foreground))" strokeWidth="1.5" />
          <rect x="-3" y="-8" width="6" height="12" rx="3" fill="hsl(var(--background))" />
        </g>
      </svg>

      {/* controls */}
      <div className="absolute bottom-0 left-1/2 flex -translate-x-1/2 flex-col items-center gap-2">
        <p className="text-xs text-muted-foreground">Drag the badge. Double-click to flip it.</p>
        <div className="flex gap-2">
          <Tooltip>
            <TooltipTrigger asChild>
              <Button variant="outline" size="sm" onClick={() => swingRef.current()}>
                <Wind /> Swing
              </Button>
            </TooltipTrigger>
            <TooltipContent>Give it a push</TooltipContent>
          </Tooltip>
          <Tooltip>
            <TooltipTrigger asChild>
              <Button variant="outline" size="sm" onClick={flip} aria-pressed={flipped}>
                <RotateCw /> Flip
              </Button>
            </TooltipTrigger>
            <TooltipContent>See the other side</TooltipContent>
          </Tooltip>
        </div>
      </div>
    </div>
  );
}
