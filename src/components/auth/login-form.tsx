"use client";

import { ShieldCheck } from "lucide-react";
import Link from "next/link";
import { useRef, useState, useSyncExternalStore } from "react";
import { Spinner } from "@/components/common/bits";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { errorMessage, post } from "@/lib/api";
import type { SelfUser } from "@/lib/types";
import { useAuth } from "@/providers/auth-provider";
import { useOops } from "./auth-stage";
import { FloatingInput } from "./floating-field";

type LoginRes = { mfaRequired: true; challenge: string } | { mfaRequired: false; user: SelfUser } | { mfaRequired: false; user: null; suspended: true };

const never = () => () => {};

/** Email/username + password login with a TOTP step when 2FA is on. */
export function LoginForm({ onSuccess }: { onSuccess?: (u: SelfUser) => void }) {
  const { setUser, setSuspended } = useAuth();
  const oops = useOops();
  // The browser keeps these two values (read on submit), not React: the form is in the page's HTML, and React would wipe
  // what was typed or autofilled before it loaded. `sent` refills them when coming back from the 2FA step.
  const idRef = useRef<HTMLInputElement>(null);
  const pwRef = useRef<HTMLInputElement>(null);
  const [sent, setSent] = useState<{ identifier: string; password: string } | null>(null);
  const [challenge, setChallenge] = useState<string | null>(null);
  const [code, setCode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  // Until React runs, "Log in" must not be a submit button: the browser would reload the page
  const ready = useSyncExternalStore(never, () => true, () => false);

  const done = (u: SelfUser | null) => {
    // Suspended account: signed in, but only to the suspension screen
    if (!u) return setSuspended(true);
    setUser(u);
    onSuccess?.(u);
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      if (challenge) {
        const r = await post<{ user: SelfUser | null }>("/auth/login/mfa", { challenge, code });
        done(r.user);
      } else {
        const typed = { identifier: idRef.current?.value ?? "", password: pwRef.current?.value ?? "" };
        setSent(typed);
        const r = await post<LoginRes>("/auth/login", typed);
        if (r.mfaRequired) setChallenge(r.challenge);
        else done(r.user);
      }
    } catch (err) {
      oops();
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const pill = "h-13 w-full rounded-full text-base font-semibold transition-transform active:scale-[0.98]";

  if (challenge) {
    return (
      <form onSubmit={submit} className="space-y-4">
        <div className="grid size-12 place-items-center rounded-xl bg-primary/10 text-primary"><ShieldCheck /></div>
        <p className="text-sm text-muted-foreground">Enter the 6-digit code from your authenticator app.</p>
        <Input
          autoFocus
          inputMode="numeric"
          autoComplete="one-time-code"
          aria-label="Authentication code"
          maxLength={6}
          value={code}
          onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
          className="h-14 rounded-xl text-center font-mono text-2xl tracking-[0.5em]"
          placeholder="000000"
        />
        {error && <p className="text-sm text-destructive">{error}</p>}
        <Button className={pill} disabled={busy || code.length !== 6}>{busy && <Spinner />} Verify</Button>
        <button type="button" onClick={() => { setChallenge(null); setCode(""); setError(null); }} className="w-full text-center text-sm font-medium text-muted-foreground hover:text-foreground">
          ← Back
        </button>
      </form>
    );
  }

  return (
    <form onSubmit={submit} className="space-y-3">
      <FloatingInput label="Email address or username" autoComplete="username" autoFocus ref={idRef} defaultValue={sent?.identifier} required />
      <FloatingInput label="Password" type="password" autoComplete="current-password" ref={pwRef} defaultValue={sent?.password} required />
      {error && <p role="alert" className="px-1 text-sm text-destructive">{error}</p>}
      <div className="flex justify-end px-1">
        <Link href="/forgot-password" className="py-1 text-sm font-medium text-muted-foreground hover:text-foreground hover:underline">Forgot your password?</Link>
      </div>
      <div className="pt-1">
        <Button type={ready ? "submit" : "button"} className={pill} disabled={busy}>{busy && <Spinner />} Log in</Button>
      </div>
    </form>
  );
}
