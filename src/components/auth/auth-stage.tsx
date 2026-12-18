"use client";

import { Heart, MessageCircle, Send, VenetianMask } from "lucide-react";
import Link from "next/link";
import { createContext, useCallback, useContext, useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { Logo } from "@/components/common/bits";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useSettings } from "@/providers/settings-provider";
import s from "./auth-stage.module.css";

const Oops = createContext<() => void>(() => {});
/** The character shakes its head: the form calls this when something was refused. */
export const useOops = () => useContext(Oops);

/** "Be yourself. Or be no one." → one half for each side of the screen (the tagline is set in the admin panel). */
export function splitTagline(tagline: string): [string, string] {
  const t = tagline.trim();
  const sentences = /^(.+?[.!?])\s+(.+)$/.exec(t);
  if (sentences) return [sentences[1], sentences[2]];
  const words = t.split(/\s+/);
  const half = Math.ceil(words.length / 2);
  return [words.slice(0, half).join(" "), words.slice(half).join(" ")];
}

/** Two even lines: "Or be\nno one." */
function twoLines(t: string) {
  const words = t.split(/\s+/);
  let best = t, width = Infinity;
  for (let i = 1; i < words.length; i++) {
    const lines = [words.slice(0, i).join(" "), words.slice(i).join(" ")];
    const longest = Math.max(...lines.map((l) => l.length));
    if (longest < width) { width = longest; best = lines.join("\n"); }
  }
  return best;
}

const Eyes = ({ white, pupil }: { white: ReactNode; pupil: ReactNode }) => (
  <>
    {[0, 52].map((x) => (
      <g key={x} transform={`translate(${x} 0)`}>
        <path className={cn(s.lid, x > 0 && s.second)} d="M58 110 Q74 124 90 110" fill="none" stroke="currentColor" strokeWidth="5" strokeLinecap="round" />
        <g className={cn(s.eye, x > 0 && s.second)}>
          {white}
          <g className={s.pupil}>{pupil}</g>
        </g>
      </g>
    ))}
  </>
);

/** One head, drawn twice: bare-faced, and hooded behind a mask. The stylesheet cuts both at the line. */
function Face() {
  return (
    <div className={s.perch} aria-hidden>
      <div className={s.face}>
        <div className={cn(s.half, s.bare)}>
          <svg viewBox="0 0 200 200" style={{ color: "#2a1a5e" }}>
            <circle cx="30" cy="114" r="14" fill="#f5b02e" />
            <circle cx="170" cy="114" r="14" fill="#f5b02e" />
            <rect x="30" y="32" width="140" height="168" rx="70" fill="#ffc53d" />
            <path d="M138 44 C176 74 176 160 138 200 H170 V104 A70 72 0 0 0 138 44Z" fill="#f5b02e" />
            <path d="M28 98 C18 44 58 14 98 20 C108 8 128 10 132 22 C164 28 182 62 172 100 C164 78 150 66 130 68 C112 50 84 52 68 68 C48 68 36 78 28 98Z" fill="currentColor" />
            <path d="M60 84 Q74 76 88 84 M112 84 Q126 76 140 84" fill="none" stroke="currentColor" strokeWidth="5" strokeLinecap="round" />
            <Eyes
              white={<ellipse cx="74" cy="110" rx="17" ry="19" fill="#fff" />}
              pupil={<><circle cx="74" cy="110" r="9" fill="#1b1440" /><circle cx="77.5" cy="106.500" r="3" fill="#fff" /></>}
            />
            <ellipse cx="52" cy="138" rx="11" ry="7" fill="#ff8f6b" />
            <ellipse cx="148" cy="138" rx="11" ry="7" fill="#ff8f6b" />
            <path className={s.smile} d="M80 140 Q100 147 120 140 Q116 163 100 163 Q84 163 80 140Z" fill="#7a1f3d" />
            <ellipse className={s.oh} cx="100" cy="149" rx="8" ry="10" fill="#7a1f3d" />
          </svg>
        </div>
        <div className={cn(s.half, s.masked)}>
          <svg viewBox="0 0 200 200" style={{ color: "#06251c" }}>
            <path d="M-2 200 C-4 92 34 2 100 2 C166 2 204 92 202 200Z" fill="#17614f" />
            <path d="M100 2 C166 2 204 92 202 200 H172 C172 92 148 30 100 2Z" fill="#0f463a" />
            <path d="M24 200 V110 C24 62 58 30 100 30 C142 30 176 62 176 110 V200Z" fill="#04100c" />
            <path d="M34 92 C58 76 84 80 100 92 C116 80 142 76 166 92 C170 128 152 148 128 146 C113 145 107 134 100 130 C93 134 87 145 72 146 C48 148 30 128 34 92Z" fill="#22d3a0" />
            <path d="M34 92 C58 76 84 80 100 92 C116 80 142 76 166 92 L166 98 C142 83 116 87 100 99 C84 87 58 83 34 98Z" fill="#8ff5d6" />
            <Eyes
              white={<path d="M54 112 C60 98 84 98 92 114 C84 126 62 126 54 112Z" fill="#04100c" />}
              pupil={<circle cx="74" cy="111" r="6.500" fill="#eafff7" />}
            />
          </svg>
        </div>
      </div>
    </div>
  );
}

/** The same person, with and without a name: the two halves of one card, which move on together. */
/** Both posts of a pair (two short lines, so no post leaves an empty one), then loves, comments and shares of each. */
const POSTS = [
  [["First week at work,", "loving it!"], ["I cried in the", "office today."], ["1M", "12K", "3K"], ["5M", "48K", "9K"]],
  [["Best weekend", "with my friends!"], ["I felt alone in", "that crowd."], ["3M", "30K", "8K"], ["9M", "95K", "7K"]],
  [["I'm totally fine,", "thanks!"], ["I'm not fine.", "I say it here."], ["2M", "24K", "5K"], ["8M", "60K", "9K"]],
] as const;

function Sample({ anon, turn }: { anon?: boolean; turn: number }) {
  const [taps, setTaps] = useState<number[]>(POSTS.map(() => 0)); // per post
  const post = turn % POSTS.length;
  const likes = taps[post];
  const [loves, comments, shares] = POSTS[post][anon ? 3 : 2];
  const [line1, line2] = POSTS[post][anon ? 1 : 0];
  return (
    <div className={s.sample} aria-hidden>
      <div className="flex items-center gap-[0.6em]">
        <span className={cn("grid size-[2.35em] shrink-0 place-items-center rounded-full font-bold", anon ? "bg-[#22d3a0] text-[#04100c]" : "bg-primary text-white")}>
          {anon ? <VenetianMask className="size-1/2" /> : "S"}
        </span>
        <span className="min-w-0 leading-tight">
          <b className={cn("block truncate text-[0.94em]", anon && "text-[#22d3a0]")}>{anon ? "Anonymous" : "Somaya Tabassom"}</b>
          <span className="block truncate text-[max(0.765em,10.5px)] opacity-60">{anon ? "No name, no profile" : "@somaya___19"}</span>
        </span>
      </div>
      <p key={turn} className={s.words}>{line1}<br className="lg:hidden" /> {line2}</p>
      <div className={s.actions}>
        <button type="button" tabIndex={-1} className={s.like} onClick={() => setTaps((t) => t.map((n, i) => (i === post ? n + 1 : n)))}>
          <Heart className="size-[1.15em] fill-current" />
          {loves}{likes > 0 && <small>+{likes}</small>}
          {likes > 0 && [-26, -9, 8, 24].map((x, n) => (
            <Heart key={`${post}-${likes}-${x}`} className={cn(s.spark, "size-4 fill-current")} style={{ "--x": x, "--wait": `${n * 60}ms` } as CSSProperties} />
          ))}
        </button>
        <span className={s.stat}><MessageCircle />{comments}</span>
        <span className={s.stat}><Send />{shares}</span>
      </div>
    </div>
  );
}

const at = (top: number, side: number, far: number, size: number, wait = 0) => ({ top: `${top}%`, left: `${side}%`, width: size, "--far": far, "--wait": `${wait}s`, animationDelay: `${-wait}s` }) as CSSProperties;

/** Bright things drifting on the "yourself" side. */
function Bright() {
  return (
    <div className={s.deco} aria-hidden>
      <svg viewBox="0 0 40 40" style={at(11, 62, 14, 34, 1)} className={cn(s.float, s.desk)}><path d="M20 0 L25 14 L40 15 L28 24 L32 39 L20 30 L8 39 L12 24 L0 15 L15 14Z" fill="#ffc53d" /></svg>
      <svg viewBox="0 0 40 40" style={at(5, 44, -10, 22, 3)} className={cn(s.float, s.desk)}><circle cx="20" cy="20" r="15" fill="none" stroke="#ff8f6b" strokeWidth="10" /></svg>
      <svg viewBox="0 0 60 50" style={at(72, 46, 18, 62, 2)} className={cn(s.float, s.desk)}><path d="M8 2 H52 Q58 2 58 8 V32 Q58 38 52 38 H26 L12 49 V38 H8 Q2 38 2 32 V8 Q2 2 8 2Z" fill="#fff" /><path d="M30 31 C10 19 19 8 30 16 C41 8 50 19 30 31Z" fill="#ff4d6d" /></svg>
      <svg viewBox="0 0 60 20" style={at(76, 12, -16, 74, 4)} className={cn(s.float, s.desk)}><path d="M3 10 Q12 -4 21 10 T39 10 T57 10" fill="none" stroke="#ffc53d" strokeWidth="6" strokeLinecap="round" /></svg>
      <svg viewBox="0 0 40 40" style={at(87, 40, 12, 30, 5)} className={cn(s.float, s.desk)}><path d="M14 2 H26 V14 H38 V26 H26 V38 H14 V26 H2 V14 H14Z" fill="#ff8f6b" /></svg>
      <svg viewBox="0 0 40 40" style={at(91, 9, -8, 18, 2)} className={cn(s.float, s.desk)}><circle cx="20" cy="20" r="20" fill="#fff" /></svg>
      <svg viewBox="0 0 40 40" style={{ ...at(0, 12, 8, 20, 3), top: 274 }} className={cn(s.float, "lg:hidden")}><path d="M20 0 L25 14 L40 15 L28 24 L32 39 L20 30 L8 39 L12 24 L0 15 L15 14Z" fill="#ffc53d" /></svg>
      <svg viewBox="0 0 40 40" style={{ ...at(0, 34, -8, 14, 5), top: 298 }} className={cn(s.float, "lg:hidden")}><circle cx="20" cy="20" r="15" fill="none" stroke="#ff8f6b" strokeWidth="10" /></svg>
    </div>
  );
}

/** The others in the dark: pairs of eyes that watch whatever is going on, but not your password. */
function Watchers() {
  const pair = (key: string, style: CSSProperties, className?: string) => (
    <svg key={key} viewBox="0 0 84 30" style={style} className={className}>
      {[0, 46].map((x) => (
        <g key={x} transform={`translate(${x} 0)`}>
          <path className={s.lid} d="M3 14 Q19 25 35 14" fill="none" stroke="#17614f" strokeWidth="4" strokeLinecap="round" />
          <g className={s.eye}>
            <path d="M0 15 C7 0 31 0 38 17 C30 31 8 31 0 15Z" fill="#22d3a0" />
            <g className={s.pupil}><circle cx="19" cy="15" r="6" fill="#04100c" /></g>
          </g>
        </g>
      ))}
    </svg>
  );
  return (
    <div className={s.deco} aria-hidden>
      {pair("a", at(13, 34, 6, 40, 1), s.desk)}
      {pair("b", at(69, 36, 10, 66, 2.2), s.desk)}
      {pair("c", at(76, 72, 14, 92, 0.6), s.desk)}
      {pair("d", at(84, 44, 8, 50, 3.4), s.desk)}
      {pair("e", at(92, 78, 5, 38, 1.7), s.desk)}
      {pair("f", at(91, 55, 4, 30, 4.1), s.desk)}
      {pair("g", { ...at(0, 48, 4, 34, 1.2), top: 276 }, "lg:hidden")}
      {pair("h", { ...at(0, 74, 6, 26, 2.8), top: 302 }, "lg:hidden")}
    </div>
  );
}

const Swash = ({ color }: { color: string }) => (
  <svg viewBox="0 0 300 18" className={s.swash} aria-hidden><path pathLength={1} d="M4 12 C70 2 150 2 296 8 C210 8 150 10 96 16" fill="none" stroke={color} strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" /></svg>
);

/**
 * The screen behind log in and sign up: one half is you, the other half is no one, and a character on the line wears
 * half a mask. Its eyes (and the ones in the dark) follow you and what you type, and they won't look at your password.
 */
export function AuthStage({ children, action }: { children: ReactNode; action?: { href: string; label: string } }) {
  const { site } = useSettings();
  const ref = useRef<HTMLDivElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const [turn, setTurn] = useState(0);
  const [you, right] = splitTagline(site.tagline).map(twoLines);
  // Letters in the longest line, so both sides are set in the size that fits it
  const size = { "--len": Math.max(5, ...`${you}\n${right}`.split("\n").map((l) => l.length)) } as CSSProperties;

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setInterval(() => { if (!document.hidden) setTurn((n) => n + 1); }, 5000);
    return () => clearInterval(t);
  }, []);

  const look = (x: number, y: number) => {
    const keep = (v: number) => Math.max(-1, Math.min(1, v)).toFixed(2);
    ref.current?.style.setProperty("--lx", keep(x));
    ref.current?.style.setProperty("--ly", keep(y));
  };
  const onPointerMove = (e: React.PointerEvent) => {
    if (e.pointerType !== "mouse" && (e.target as HTMLElement).closest("[data-card]")) return; // scrolling the form with a finger
    const box = ref.current!.getBoundingClientRect();
    look(((e.clientX - box.left) / box.width - 0.5) * 2.4, (e.clientY - 180) / 320);
  };

  /** Follows the caret in a field; a hidden password closes every eye, a shown one lets them peek. */
  const watch = (e: React.SyntheticEvent) => {
    const el = ref.current;
    const input = e.target as HTMLInputElement;
    // (The browser filling in a saved password also counts as input, in a field nobody is typing in)
    if (!el || input.tagName !== "INPUT" || input !== document.activeElement) return;
    const secret = input.dataset.secret !== undefined;
    el.dataset.eyes = !secret ? "open" : input.type === "password" ? "shut" : "peek";
    if (!secret) look(Math.min(1, input.value.length / 14) - 0.5, 1);
  };
  const onBlur = () => { if (ref.current) ref.current.dataset.eyes = "open"; };
  // The eye button changes the field's type after the click
  const onClick = (e: React.MouseEvent) => {
    const input = (e.target as HTMLElement).closest("button")?.parentElement?.querySelector<HTMLInputElement>("input[data-secret]");
    if (input) requestAnimationFrame(() => { if (ref.current) ref.current.dataset.eyes = input.type === "password" ? "shut" : "peek"; });
  };

  const oops = useCallback(() => {
    const el = ref.current;
    if (!el) return;
    clearTimeout(timer.current);
    delete el.dataset.mood;
    void el.offsetWidth; // so a second wrong try shakes again
    el.dataset.mood = "oops";
    timer.current = setTimeout(() => { delete el.dataset.mood; }, 900);
  }, []);
  useEffect(() => () => clearTimeout(timer.current), []);

  return (
    <Oops.Provider value={oops}>
      <div ref={ref} className={s.stage} style={size} onPointerMove={onPointerMove} onFocus={watch} onInput={watch} onBlur={onBlur} onClick={onClick}>
        <h1 className="sr-only">{site.tagline}</h1>
        <div className={s.you}>
          <Bright />
          <div className={s.side}>
            <p className={s.phrase} aria-hidden>{you}<Swash color="#ffc53d" /></p>
            <Sample turn={turn} />
          </div>
        </div>
        <div className={s.anon}>
          <Watchers />
          <div className={s.side}>
            <p className={s.phrase} aria-hidden>{right}<Swash color="#22d3a0" /></p>
            <Sample anon turn={turn} />
          </div>
        </div>

        <header className={s.top}>
          <Logo name={site.name} className="-ml-1.5 rounded-2xl bg-[#111118] py-1 pr-3.5 pl-1.5 text-xl" /* the name's gradient needs a dark ground */ />
          {action && (
            <Button asChild size="sm" className="h-10 rounded-full bg-white px-4 text-sm font-semibold hover:bg-white/90">
              <Link href={action.href} style={{ color: "#17133a" }}>{action.label}</Link>
            </Button>
          )}
        </header>

        <div className={s.middle}>
          <Face />
          <div className={s.card} data-card="">
            <span className={cn(s.hand, s.left)} aria-hidden><i /><i /><i /></span>
            <span className={cn(s.hand, s.right)} aria-hidden><i /><i /><i /></span>
            {children}
          </div>
        </div>
      </div>
    </Oops.Provider>
  );
}
