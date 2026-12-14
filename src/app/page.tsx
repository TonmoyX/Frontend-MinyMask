"use client";

import { AuthLanding } from "@/components/auth/auth-landing";
import { Spinner } from "@/components/common/bits";
import { FeedView } from "@/components/post/feed-view";
import { useAuth } from "@/providers/auth-provider";

/** Logged out → log-in page. Logged in → the feed (like Facebook's home). */
export default function Home() {
  const { user, loading } = useAuth();
  if (user) return <FeedView />;
  // Still checking: the log-in page is already there for new visitors; someone signed in here last time sees a spinner
  // until the feed (data-returning: lib/first-paint.ts)
  return (
    <>
      {loading && (
        <div className="hidden min-h-[70vh] place-items-center [[data-returning]_&]:grid"><Spinner className="size-6 text-muted-foreground" /></div>
      )}
      <div className={loading ? "[[data-returning]_&]:hidden" : undefined}><AuthLanding /></div>
    </>
  );
}
