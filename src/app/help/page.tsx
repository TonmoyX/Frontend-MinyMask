import type { Metadata } from "next";
import { DocPage } from "@/components/common/doc-page";

export const metadata: Metadata = {
  title: "Help Center",
  description: "Answers to common questions about MinyMask: anonymous posts, friends, messages, calls, stories and privacy.",
  alternates: { canonical: "/help" },
};

const FAQ: [string, string][] = [
  ["How do I post anonymously?", "Open the composer (“What's on your mind?”), tap the Identity ▾ selector under your name, and choose Anonymous. New accounts can post anonymously after a short waiting period."],
  ["Can I post my voice?", "Yes, when voice posts are turned on. Open the composer, tap the microphone, record up to 5 minutes, listen to it, then post it as yourself or anonymously. Anonymous hides your name but not your voice: people who know you may recognise it."],
  ["How do I comment anonymously?", "Under any post, tap your name next to “Commenting as” in the comment box and choose Anonymous. Replies work the same way, and only you are notified when someone answers. Communities can turn this off."],
  ["Can anyone find out who wrote my anonymous post or comment?", "Other users and moderators can't. Administrators can during an investigation (two-factor authentication and a written reason required, and every lookup is permanently logged). See the Privacy Policy for details."],
  ["Can staff read my messages?", "Moderators can't. Administrators can read an account's messages — including ones deleted or edited in the last 90 days — during a logged investigation. See the Privacy Policy."],
  ["Why did a message go to Requests?", "Messages from people who aren't your friends land in Requests. Accept the request to move it to your inbox, or delete or block the sender."],
  ["How do I make a voice or video call?", "Open a one-to-one chat and tap the phone or camera icon at the top. Your browser will ask for microphone/camera permission the first time."],
  ["How long do stories last?", "24 hours. You can see who viewed your story and delete it any time."],
  ["How do I lock my profile?", "Go to your profile, tap ⋯ → Lock profile (or Settings → Privacy). Only your friends will see your posts, photos and friends list."],
  ["What happens when I delete something?", "Deleting a post or comment removes it permanently. Unsending a message removes it for everyone; a copy is kept for 90 days for safety investigations only. “Delete for me” on a message only hides it for you."],
  ["Can the AI answer my messages when I'm away?", "Yes, if you turn it on in Settings → Chats. When someone messages you one to one and you aren't using MinyMask, the AI answers in your style after a short wait. Its messages always carry a small ✨ next to the time; tap it to see “AI reply”. You can turn it off for everyone or for one chat at any time."],
  ["How do I report a problem?", "For posts, comments or messages, use their ⋯ menu → Report. For anything else, press ⌘B (Ctrl+B) or choose “Report a problem” in your account menu."],
];

export default function HelpPage() {
  return (
    <DocPage title="Help Center" intro="Quick answers to the most common questions.">
      <section className="space-y-3">
        {FAQ.map(([q, a]) => (
          <details key={q} className="group rounded-xl border bg-card px-4 py-3 open:shadow-sm">
            <summary className="cursor-pointer list-none font-semibold marker:hidden">
              <span className="mr-2 inline-block text-primary transition-transform group-open:rotate-90">›</span>
              {q}
            </summary>
            <p className="mt-2 pl-5">{a}</p>
          </details>
        ))}
      </section>
    </DocPage>
  );
}
