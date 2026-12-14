"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { AuthLanding } from "@/components/auth/auth-landing";
import { useAuth } from "@/providers/auth-provider";

/** Where to go after logging in (?next=…). Read when needed: useSearchParams would leave the whole page out of the HTML. */
function nextPath() {
  const next = new URLSearchParams(window.location.search).get("next");
  return next?.startsWith("/") && !next.startsWith("//") ? next : "/";
}

export default function LoginPage() {
  const router = useRouter();
  const { user } = useAuth();
  useEffect(() => {
    if (user) router.replace(nextPath());
  }, [user, router]);
  return <AuthLanding onSuccess={() => router.push(nextPath())} />;
}
