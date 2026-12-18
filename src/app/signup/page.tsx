"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { AuthStage } from "@/components/auth/auth-stage";
import { SignupForm } from "@/components/auth/signup-form";
import { BrandName } from "@/components/common/bits";
import { useAuth } from "@/providers/auth-provider";
import { useSettings } from "@/providers/settings-provider";

export default function SignupPage() {
  const router = useRouter();
  const { user } = useAuth();
  const { site, features } = useSettings();

  useEffect(() => {
    if (user) router.replace("/");
  }, [user, router]);

  return (
    <AuthStage action={{ href: "/login", label: "Log in" }}>
      {features.registrationEnabled ? (
        <>
          <h2 className="text-[26px] leading-tight font-extrabold tracking-tight">Join <BrandName name={site.name} /></h2>
          <p className="mt-1.5 mb-5 text-sm leading-relaxed text-muted-foreground">One account. Post as yourself, or put the mask on.</p>
          <SignupForm onSuccess={() => router.push("/")} />
        </>
      ) : (
        <div className="py-8 text-center">
          <h2 className="text-xl font-bold">Registration is closed</h2>
          <p className="mt-1 text-sm text-muted-foreground">New sign-ups are paused right now. Please check back later.</p>
        </div>
      )}
      <p className="mt-4 text-center text-[15px] text-muted-foreground">
        Already have an account? <Link href="/login" className="font-semibold text-primary hover:underline">Log in</Link>
      </p>
    </AuthStage>
  );
}
