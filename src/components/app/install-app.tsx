"use client";

import { ChevronRight, Download, Smartphone } from "lucide-react";
import { useEffect, useState, type MouseEvent } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import { useSettings } from "@/providers/settings-provider";

const SWITCH = { login: "showOnLogin", feed: "showOnFeed", menu: "showOnMenu" } as const;

/**
 * "Get the Android app" card on the log-in page, beside the feed (under the filter) and on the phone Menu page. Always
 * there, on every device, unless the admin turns it off (Settings → Android app, which also sets its text and the link).
 * Android phones download the APK; anything else opens a QR code to scan with an Android phone.
 * It is in the page's HTML from the start (no waiting for JavaScript): `data-device` on <html>, set by the script in
 * lib/first-paint.ts, picks the right look with CSS.
 */
export function InstallApp({ place, className }: { place: keyof typeof SWITCH; className?: string }) {
  const { app } = useSettings();
  const [open, setOpen] = useState(false);
  // Its own link (admin → Install link); without one, the link the app updates from
  const url = app?.installUrl || app?.apkUrl;
  if (!app || !url || !app[SWITCH[place]]) return null;

  // A direct .apk link downloads in place; anything else is a page (the Play Store) → new tab
  const apk = /\.apk($|\?)/i.test(url);
  const link = apk ? { href: url } : { href: url, target: "_blank", rel: "noopener noreferrer" };
  const title = app.installTitle || "Get the Android app";
  const card = cn("flex w-full items-center gap-3 rounded-2xl border bg-card p-3 text-left transition-colors hover:bg-accent", className);
  const inside = (
    <>
      <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-violet-600 via-fuchsia-500 to-pink-500 text-white">
        <Smartphone className="size-5" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-[15px] font-semibold">{title}</span>
        {app.installText && <span className="block text-xs text-muted-foreground">{app.installText}</span>}
      </span>
      <Download className="hidden size-5 shrink-0 text-primary [[data-device=android]_&]:block" />
      <ChevronRight className="size-5 shrink-0 text-muted-foreground [[data-device=android]_&]:hidden" />
    </>
  );

  // Android follows the link; everything else gets the code to scan instead
  const onClick = (e: MouseEvent) => {
    if (document.documentElement.dataset.device === "android") return;
    e.preventDefault();
    setOpen(true);
  };
  return (
    <>
      <a {...link} onClick={onClick} className={card}>{inside}</a>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{title}</DialogTitle>
            <DialogDescription>
              <span className="hidden [[data-device=ios]_&]:inline">This app is for Android phones; it can&apos;t be installed on an iPhone or iPad. </span>
              {apk ? "Scan this code with an Android phone's camera, then open the downloaded file to install." : "Scan this code with an Android phone's camera to open the app's page and install it."}
            </DialogDescription>
          </DialogHeader>
          <QrCode key={url} text={url} />
          {apk && (
            <p className="text-center text-xs text-muted-foreground">
              Android may ask you to allow installs from your browser the first time.
            </p>
          )}
          <Button asChild variant="outline" className="[[data-device=ios]_&]:hidden"><a {...link}>{apk ? <><Download /> Download on this computer</> : "Open the app's page"}</a></Button>
        </DialogContent>
      </Dialog>
    </>
  );
}

function QrCode({ text }: { text: string }) {
  const [src, setSrc] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    let on = true;
    // Loaded only when someone opens the code
    import("qrcode")
      .then((qr) => qr.toDataURL(text, { width: 440, margin: 1 }))
      .then((s) => { if (on) setSrc(s); })
      .catch(() => { if (on) setFailed(true); });
    return () => { on = false; };
  }, [text]);
  if (failed) return <p className="py-6 text-center text-sm text-muted-foreground">Couldn&apos;t make the code. Use the button below.</p>;
  return (
    <div className="mx-auto size-56 rounded-xl border bg-white p-2">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {src && <img src={src} alt="QR code with the download link" className="size-full" />}
    </div>
  );
}
