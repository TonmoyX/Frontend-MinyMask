"use client";

import { Dices } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { Spinner } from "@/components/common/bits";
import { Button } from "@/components/ui/button";
import { ApiError, errorMessage, post } from "@/lib/api";
import type { SelfUser } from "@/lib/types";
import { useAuth } from "@/providers/auth-provider";
import { useSettings } from "@/providers/settings-provider";
import { useOops } from "./auth-stage";
import { FloatingInput } from "./floating-field";

const MOODS = ["quiet", "lucky", "sleepy", "brave", "hidden", "cosmic", "velvet", "gentle", "wild", "silver", "curious", "midnight"];
const CREATURES = ["fox", "owl", "comet", "tiger", "river", "panda", "falcon", "lotus", "otter", "raven", "koala", "cloud"];
const pick = (list: string[]) => list[Math.floor(Math.random() * list.length)];
/** e.g. "quiet_fox_482": says nothing about who they are. */
const randomUsername = () => `${pick(MOODS)}_${pick(CREATURES)}_${100 + Math.floor(Math.random() * 900)}`;

/** Sign-up: name, username, email, password. Birthday and gender are added on the profile later, if they want to. */
export function SignupForm({ onSuccess }: { onSuccess?: (u: SelfUser) => void }) {
  const { setUser } = useAuth();
  const { limits, features } = useSettings();
  const oops = useOops();
  const [f, setF] = useState({ name: "", email: "", username: "", password: "", website: "" });
  const [ownUsername, setOwnUsername] = useState(false);
  const [rolls, setRolls] = useState(0);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const change = (patch: Partial<typeof f>) => {
    const next = { ...f, ...patch };
    // The first letter of a name also brings a username, picked at random so it doesn't give the name away
    if (patch.name && !next.username && !ownUsername) next.username = randomUsername();
    setF(next);
  };
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement>) => change({ [k]: e.target.value });

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setErrors({});
    setBusy(true);
    try {
      const r = await post<{ user: SelfUser }>("/auth/signup", {
        displayName: f.name.trim(),
        email: f.email,
        username: f.username,
        password: f.password,
        website: f.website,
      });
      setUser(r.user);
      onSuccess?.(r.user);
    } catch (err) {
      oops();
      if (err instanceof ApiError && Array.isArray(err.details)) {
        setErrors(Object.fromEntries((err.details as { path: string; message: string }[]).map((d) => [d.path, d.message])));
      }
      if (err instanceof ApiError && err.code === "USERNAME_TAKEN") setErrors({ username: err.message });
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };
  const shown = ["displayName", "email", "username", "password"].some((k) => errors[k]);

  return (
    <form onSubmit={submit} className="space-y-3">
      <div>
        <FloatingInput label="Your name" autoComplete="name" value={f.name} onChange={set("name")} required maxLength={64} error={errors.displayName} />
        <p className="mt-1.5 px-1 text-[13px] text-muted-foreground">A nickname is fine.</p>
      </div>

      <div>
        <div className="relative">
          <FloatingInput
            label="Username"
            autoComplete="off"
            autoCapitalize="none"
            spellCheck={false}
            value={f.username}
            onChange={(e) => { setOwnUsername(true); set("username")(e); }}
            required
            pattern="[a-zA-Z0-9_]{3,32}"
            title="3–32 letters, numbers or underscores"
            error={errors.username}
            inputClassName="pr-14"
          />
          <button
            type="button"
            onClick={() => { setOwnUsername(true); setRolls((n) => n + 1); change({ username: randomUsername() }); }}
            aria-label="Pick a random username"
            title="Pick a random username"
            className="absolute top-1.5 right-1.5 grid size-11 place-items-center rounded-xl bg-primary/10 text-primary hover:bg-primary/20"
          >
            <Dices className="size-5 transition-transform duration-500 ease-out motion-reduce:transition-none" style={{ transform: `rotate(${rolls * 360}deg)` }} />
          </button>
        </div>
        <p className="mt-1.5 px-1 text-[13px] text-muted-foreground">Write your own, or roll the dice for a random one.</p>
      </div>

      <div>
        <FloatingInput label="Email address" type="email" autoComplete="email" value={f.email} onChange={set("email")} required error={errors.email} />
        <p className="mt-1.5 px-1 text-[13px] text-muted-foreground">
          Never shown to anyone.{features.requireEmailVerification ? " We'll send a link to verify it." : ""}
        </p>
      </div>

      <div>
        <FloatingInput label="Password" type="password" autoComplete="new-password" value={f.password} onChange={set("password")} required minLength={6} maxLength={128} error={errors.password} />
        <p className="mt-1.5 px-1 text-[13px] text-muted-foreground">At least 6 characters. For a strong one, use 10 or more with letters, numbers and symbols.</p>
      </div>

      {/* Honeypot — hidden from humans, bots fill it in */}
      <input type="text" name="website" value={f.website} onChange={set("website")} tabIndex={-1} autoComplete="off" className="absolute -left-[9999px] h-0 w-0 opacity-0" aria-hidden />

      {error && !shown && <p role="alert" className="px-1 text-sm text-destructive">{error}</p>}

      <div className="pt-2">
        <Button disabled={busy} className="h-13 w-full rounded-full text-base font-semibold transition-transform active:scale-[0.98]">
          {busy && <Spinner />} Create account
        </Button>
      </div>
      <p className="px-1 text-center text-[13px] leading-relaxed text-muted-foreground">
        By creating an account you confirm you&apos;re at least 13 and agree to our{" "}
        <Link href="/terms" className="font-medium text-primary hover:underline">Terms</Link> and{" "}
        <Link href="/privacy" className="font-medium text-primary hover:underline">Privacy Policy</Link>.
        {limits.anonAccountAgeHours > 0 && ` Anonymous posting unlocks ${limits.anonAccountAgeHours} ${limits.anonAccountAgeHours === 1 ? "hour" : "hours"} after you sign up.`}
      </p>
    </form>
  );
}
