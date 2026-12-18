import type { Metadata } from "next";
import { DocPage } from "@/components/common/doc-page";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "How MinyMask protects your identity, what we store, and the controls you have — including how anonymous posting works.",
  alternates: { canonical: "/privacy" },
};

export default function PrivacyPage() {
  return (
    <DocPage title="Privacy Policy" updated="December 2026" intro="MinyMask is built so you can speak as yourself — or as no one. This page explains exactly what that means.">
      <section id="anonymity">
        <h2>How anonymous posts and comments work</h2>
        <ul>
          <li>Anonymous posts and comments are stored with <b>no author</b>. A database rule makes it impossible to attach an author to them.</li>
          <li>The only link between you and an anonymous post or comment is encrypted (AES-256-GCM) and kept in a separate, restricted store.</li>
          <li>Your name never appears on them: not on the post or comment, not in the notifications other people get, and not in any public API response.</li>
          <li>Photo location and device data (EXIF) is removed in your browser before upload.</li>
          <li>Anonymous means <b>other users and moderators</b> can&apos;t see it&apos;s you. Administrators can: see <a href="#admin-access">Administrator access</a> below.</li>
        </ul>
      </section>
      <section id="admin-access">
        <h2>Administrator access</h2>
        <p>To keep people safe and meet legal obligations, MinyMask administrators can investigate an account. During an investigation an administrator can:</p>
        <ul>
          <li>See who wrote any anonymous post or comment, including <b>every anonymous post written by the account under investigation</b>.</li>
          <li>Read that account&apos;s <b>direct messages and group chats</b>, including messages deleted or edited in the last 90 days.</li>
        </ul>
        <p>Safeguards:</p>
        <ul>
          <li>Only administrators (not moderators) can do this, and only after two-factor authentication and a written reason.</li>
          <li>Each investigation covers <b>one account</b> and ends automatically after 30 minutes.</li>
          <li>Every investigation and every conversation or post viewed in it is permanently recorded in a tamper-evident audit log that other administrators can review.</li>
          <li>Moderators handling a report only see the reported item itself.</li>
        </ul>
      </section>
      <section>
        <h2>What we store</h2>
        <ul>
          <li><b>Account:</b> name, username, email, password (hashed with bcrypt), and, only if you add them on your profile, your date of birth and gender. Gender is never shown to other people; your birthday is shown only if you choose to.</li>
          <li><b>Content you create:</b> posts, comments, messages, stories, photos, videos, voice posts and voice messages. A voice post is published as you recorded it: posting it anonymously hides your name, not your voice. Messages are stored on our servers (they are not end-to-end encrypted).</li>
          <li><b>Security:</b> active sessions and a hashed fingerprint of devices you sign in from, used to alert you about new sign-ins. IP addresses are stored only as one-way hashes.</li>
        </ul>
      </section>
      <section>
        <h2>Your controls</h2>
        <ul>
          <li>Lock your profile so only friends can see your posts, photos and friends list.</li>
          <li>Choose who can see your friends list, and turn off your activity status.</li>
          <li>Block people, and review or sign out of active sessions.</li>
          <li>Deleting a post or comment removes it permanently from our database.</li>
          <li>Unsending or deleting a message removes it for everyone straight away. A copy (and earlier versions of edited messages) is kept for <b>90 days</b> for safety investigations only, then permanently deleted.</li>
          <li>Stories disappear automatically after 24 hours.</li>
        </ul>
      </section>
      <section id="ai">
        <h2>AI features</h2>
        <ul>
          <li><b>MinyMask AI:</b> what you write to the assistant, and pictures you attach, are sent to our AI providers, Groq or Cloudflare, to write the answer. Pictures it makes for you are created by Cloudflare. We don&apos;t add your name or username.</li>
          <li><b>AI reply when you&apos;re away:</b> off unless you turn it on. Then the recent messages of a one-to-one chat, from both people, are sent to Cloudflare to write an answer for you. Other chats are never used, and we don&apos;t add names or usernames.</li>
          <li>If you write to someone who turned this on, your messages in that chat can be used this way. Every answer carries a small ✨ next to the time (tap it to see <b>AI reply</b>), so you always know when it wasn&apos;t written by the person.</li>
        </ul>
      </section>
      <section id="notifications">
        <h2>Phone notifications</h2>
        <ul>
          <li>The Android app gets its notifications through Expo and Google&apos;s Firebase Cloud Messaging. For that, we and they keep a token that identifies the app on your phone. We delete ours when you log out.</li>
          <li>For messages, likes and comments we only send a signal that something is waiting, and which chat it&apos;s in. The app then gets the text from our own server, so on Android the content never passes through Google or Expo.</li>
          <li>The iPhone app gets its notifications through Expo and Apple&apos;s push service, with the same kind of token. An iPhone shows them without opening the app, so there the sender&apos;s name and the start of the message do pass through Expo and Apple. Turn off <b>Message preview</b> in Chat settings and they only say &quot;New message&quot;.</li>
          <li>So that your phone can ring at once, a call also carries the caller&apos;s name and photo, or the group&apos;s name.</li>
        </ul>
      </section>
      <section>
        <h2>Calls</h2>
        <p>Voice and video calls connect your browser directly to the other person (peer-to-peer). Our servers only help the two devices find each other; call audio and video are not recorded or stored.</p>
      </section>
      <section>
        <h2>Contact</h2>
        <p>Questions or requests about your data? Use “Report a problem” from your account menu (⌘B) and choose “Account or login”.</p>
      </section>
    </DocPage>
  );
}
