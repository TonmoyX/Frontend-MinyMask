"use client";

import { formatDistanceToNowStrict } from "date-fns";
import { BadgeCheck, Loader2, ShieldCheck, VenetianMask } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";
import type { Role } from "@/lib/types";

/**
 * MinyMask mark: the neon "M" wrapped around a black hole (public/logo.png, rounded tile).
 * `hideName` shows the icon alone (navbar); the name stays for screen readers.
 */
/** `phoneName`: the name shows on phones only (like the app's top bar); bigger screens show just the mark. */
/** "MinyMask" → "Miny" in the text colour + "Mask" in the neon logo's purple → blue → cyan. */
export function BrandName({ name }: { name: string }) {
  const split = /^(.+?)([A-Z][a-z]+)$/.exec(name);
  return split ? <>{split[1]}<span className="text-brand">{split[2]}</span></> : name;
}

export function Logo({ name = "MinyMask", className, hideName = false, phoneName = false }: { name?: string; className?: string; hideName?: boolean; phoneName?: boolean }) {
  return (
    <Link href="/" aria-label={`${name} home`} className={cn("group flex items-center gap-2.5 font-heading text-lg font-extrabold", className)}>
      {/* callers resize the mark through this first span */}
      <span className="relative size-9 shrink-0">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/logo.png" alt="" width={192} height={192} className="size-full" />
      </span>
      {hideName && !phoneName ? (
        <span className="sr-only">{name}</span>
      ) : (
        <span className={cn(phoneName && "text-[19px] sm:sr-only")}>
          <BrandName name={name} />
        </span>
      )}
    </Link>
  );
}

export function UserAvatar({ src, name, className, style }: { src?: string | null; name: string; className?: string; style?: React.CSSProperties }) {
  const initials = name.split(/\s+/).map((p) => p[0]).join("").slice(0, 2).toUpperCase();
  return (
    <Avatar className={cn("size-10", className)} style={style}>
      {src ? <AvatarImage src={src} alt={name} className="object-cover" /> : null}
      {/* Initials follow the circle's own size (35% of it, 28% on big ones, like the app), from 16px stacks to profile photos */}
      <AvatarFallback className="@container overflow-hidden bg-identity/15 font-medium text-identity">
        <span className="text-[35cqw] leading-none @min-[96px]:text-[28cqw]">{initials || "?"}</span>
      </AvatarFallback>
    </Avatar>
  );
}

/** Anonymous posts get a generic mask avatar — never derived from the author. */
export function AnonAvatar({ className }: { className?: string }) {
  // <span> (not <div>) so it can sit inside text like a notification sentence — still display:grid via the class
  return (
    <span className={cn("grid size-10 shrink-0 place-items-center rounded-full border border-anon/25 bg-anon/10 text-anon", className)}>
      <VenetianMask className="size-5" />
    </span>
  );
}

export function VerifiedMark() {
  return <BadgeCheck className="size-4 text-identity" aria-label="Verified" />;
}

export function RoleBadge({ role }: { role: Role }) {
  if (role === "user") return null;
  return (
    <span className="inline-flex items-center gap-1 rounded-md bg-warning/10 px-1.5 py-0.5 text-[11px] font-semibold text-warning">
      <ShieldCheck className="size-3" />
      {role === "admin" ? "Admin" : "Mod"}
    </span>
  );
}

export function TimeAgo({ date, className }: { date: string; className?: string }) {
  const d = new Date(date);
  return (
    <time dateTime={date} title={d.toLocaleString()} className={cn("text-xs text-muted-foreground", className)}>
      {formatDistanceToNowStrict(d, { addSuffix: false })}
    </time>
  );
}

export function Spinner({ className }: { className?: string }) {
  return <Loader2 className={cn("size-4 animate-spin", className)} />;
}

export function EmptyState({ icon, title, children }: { icon?: ReactNode; title: string; children?: ReactNode }) {
  return (
    <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed px-6 py-14 text-center">
      {icon && <div className="text-muted-foreground">{icon}</div>}
      <p className="font-heading text-base font-semibold">{title}</p>
      {children && <div className="max-w-sm text-sm text-muted-foreground">{children}</div>}
    </div>
  );
}

export function compact(n: number) {
  return Intl.NumberFormat("en", { notation: "compact" }).format(n);
}
