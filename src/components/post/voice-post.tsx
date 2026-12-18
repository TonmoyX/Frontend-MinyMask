"use client";

import { Check, ShieldAlert, Trash2, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { RecordingBar, useVoiceRecorder, VoicePlayer } from "@/components/messages/voice";
import { errorMessage } from "@/lib/api";
import type { Media } from "@/lib/types";
import { uploadMedia } from "@/lib/upload";
import { cn } from "@/lib/utils";

/** A voice note in a post (feed, post page, shares): the player across the card. */
export function PostVoice({ media, className }: { media: Media; className?: string }) {
  return (
    <div className={cn("rounded-2xl bg-muted/60 px-3 py-2.5", className)}>
      <VoicePlayer url={media.url} duration={media.dur ?? media.duration} seed={media.id ?? media.url} mine={false} wide />
    </div>
  );
}

interface Draft {
  file: File;
  url: string; // local preview
  duration: number;
  mediaId?: string; // set once uploaded (a failed post doesn't upload it again)
}

/**
 * The voice note of a post being written. It stays on this device until the post is sent, so a recording you delete
 * never reaches the server.
 */
export function usePostVoice() {
  const rec = useVoiceRecorder();
  const [draft, setDraft] = useState<Draft | null>(null);
  const url = useRef<string | null>(null);

  const replace = (d: Draft | null) => {
    if (url.current) URL.revokeObjectURL(url.current);
    url.current = d?.url ?? null;
    setDraft(d);
  };
  useEffect(() => () => { if (url.current) URL.revokeObjectURL(url.current); }, []);

  const start = async () => {
    try {
      await rec.start();
    } catch (e) {
      const name = e instanceof Error ? e.name : "";
      toast.error(name === "NotAllowedError" ? "Allow microphone access to record a voice post" : name === "NotFoundError" ? "No microphone found" : errorMessage(e));
    }
  };
  const finish = async () => {
    const r = await rec.stop();
    if (!r) { toast("That was too short. Hold on a little longer."); return; }
    const ext = r.mime.includes("mp4") ? "m4a" : r.mime.includes("ogg") ? "ogg" : "webm";
    const file = new File([r.blob], `voice.${ext}`, { type: r.mime });
    replace({ file, url: URL.createObjectURL(file), duration: r.duration });
  };
  /** Called when the post is sent: uploads the note and gives back its id (null = no voice note). */
  const upload = async () => {
    if (!draft) return null;
    if (draft.mediaId) return draft.mediaId;
    const m = await uploadMedia(draft.file, "post", undefined, { dur: Math.round(draft.duration * 10) / 10 });
    setDraft((d) => (d && d.url === draft.url ? { ...d, mediaId: m.id } : d));
    return m.id;
  };

  return { rec, draft, start, finish, upload, recording: rec.recording, clear: () => replace(null) };
}

export type PostVoiceState = ReturnType<typeof usePostVoice>;

/** Recording bar, then the finished note with a delete button. Shows nothing until a recording is started. */
export function VoiceDraft({ voice, anon, className }: { voice: PostVoiceState; anon: boolean; className?: string }) {
  const { rec, draft } = voice;
  if (!rec.recording && !draft) return null;
  return (
    <div className={cn("space-y-2", className)}>
      {rec.recording ? (
        <div className="flex items-center gap-1 rounded-2xl border bg-muted/50 p-1.5">
          <button type="button" onClick={rec.cancel} className="grid size-10 shrink-0 place-items-center rounded-full text-destructive hover:bg-destructive/10" aria-label="Delete recording" title="Delete recording">
            <Trash2 className="size-5" />
          </button>
          <RecordingBar seconds={rec.seconds} levels={rec.levels} max={rec.max} />
          <button type="button" onClick={() => void voice.finish()} className="grid size-10 shrink-0 place-items-center rounded-full bg-primary text-primary-foreground" aria-label="Finish recording" title="Finish recording">
            <Check className="size-5" />
          </button>
        </div>
      ) : draft && (
        <div className="flex items-center gap-2 rounded-2xl border bg-muted/50 py-2 pr-2 pl-3">
          <VoicePlayer key={draft.url} url={draft.url} duration={draft.duration} seed={draft.url} mine={false} wide />
          <button type="button" onClick={voice.clear} className="grid size-8 shrink-0 place-items-center rounded-full border bg-card hover:bg-accent" aria-label="Remove voice note" title="Remove voice note">
            <X className="size-4" />
          </button>
        </div>
      )}
      {anon && <VoiceWarning />}
    </div>
  );
}

/** Anonymous hides the name, not the voice. */
export function VoiceWarning() {
  return (
    <p className="flex items-start gap-1.5 rounded-lg bg-warning/10 px-3 py-2 text-xs text-foreground">
      <ShieldAlert className="mt-0.5 size-3.5 shrink-0 text-warning" />
      <span>Your name stays hidden, but <b>people who know you may recognise your voice</b>. It isn&apos;t changed or disguised.</span>
    </p>
  );
}
