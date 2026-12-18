"use client";

import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { InstallApp } from "@/components/app/install-app";
import { BrandName } from "@/components/common/bits";
import type { SelfUser } from "@/lib/types";
import { useSettings } from "@/providers/settings-provider";
import { AuthStage } from "./auth-stage";
import { LoginForm } from "./login-form";

/** Logged-out home + /login. */
export function AuthLanding({ onSuccess }: { onSuccess?: (u: SelfUser) => void }) {
  const { site, features } = useSettings();
  return (
    <AuthStage action={features.registrationEnabled ? { href: "/signup", label: "Create account" } : undefined}>
      <h2 className="text-[26px] leading-tight font-extrabold tracking-tight">Log in to <BrandName name={site.name} /></h2>
      {/* Phones: the two posts above already say it, and the button stays on the first screen */}
      <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground max-sm:hidden">{site.description}</p>
      <div className="h-5 max-sm:h-4" />
      <LoginForm onSuccess={onSuccess} />
      {features.registrationEnabled && (
        <Link href="/signup" className="group mt-5 flex items-center justify-center gap-1.5 py-2 text-[15px]">
          <span className="text-muted-foreground">New here?</span>
          <span className="font-semibold text-primary group-hover:underline">Create an account</span>
          <ArrowRight className="size-4 text-primary transition-transform group-hover:translate-x-1" />
        </Link>
      )}
      <InstallApp place="login" className="mt-3" />
    </AuthStage>
  );
}
