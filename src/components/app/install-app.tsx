"use client";

import { ChevronRight, Download, Smartphone } from "lucide-react";
import { useEffect, useState, type MouseEvent } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import { useSettings } from "@/providers/settings-provider";

const SWITCH = { login: "showOnLogin", feed: "showOnFeed", menu: "showOnMenu" } as const;

/**
 * "Get the Android app" and "Get the iPhone app" cards on the log-in page, beside the feed (under the filter) and on the
 * phone Menu page. Always there, on every device, unless the admin turns them off (Settings → Android app / iPhone app,
 * which also set the text and the link). A phone of that kind opens the link (Android: the APK downloads); anything else
 * gets a QR code to scan with such a phone. An iPhone shows its own card first.
 * They are in the page's HTML from the start (no waiting for JavaScript): `data-device` on <html>, set by the script in
 * lib/first-paint.ts, picks the right look with CSS.
 */
export function InstallApp({ place, className, cardClassName }: { place: keyof typeof SWITCH; className?: string; cardClassName?: string }) {
  const { app, appIos } = useSettings();
  // The install link; without one, the link the app updates from
  const android = app?.[SWITCH[place]] && (app.installUrl || app.apkUrl);
  const ios = appIos?.[SWITCH[place]] && (appIos.installUrl || appIos.updateUrl);
  if (!android && !ios) return null;
  return (
    <div className={cn("flex flex-col gap-2", className)}>
      {android && <Card device="android" url={android} title={app.installTitle || "Get the Android app"} text={app.installText} className={cardClassName} />}
      {ios && <Card device="ios" url={ios} title={appIos.installTitle || "Get the iPhone app"} text={appIos.installText} className={cn("[[data-device=ios]_&]:order-first", cardClassName)} />}
    </div>
  );
}

function Card({ device, url, title, text, className }: { device: "android" | "ios"; url: string; title: string; text?: string; className?: string }) {
  const [open, setOpen] = useState(false);
  const ios = device === "ios";
  // A direct .apk link downloads in place; anything else is a page (the Play Store, App Store or TestFlight) → new tab
  const apk = !ios && /\.apk($|\?)/i.test(url);
  const testFlight = ios && /^https:\/\/testflight\.apple\.com\//i.test(url);
  const link = apk ? { href: url } : { href: url, target: "_blank", rel: "noopener noreferrer" };
  const inside = (
    <>
      <span className={cn("grid size-10 shrink-0 place-items-center rounded-xl text-white", ios ? "bg-gradient-to-br from-sky-500 via-indigo-500 to-violet-600" : "bg-gradient-to-br from-violet-600 via-fuchsia-500 to-pink-500")}>
        <Smartphone className="size-5" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-[15px] font-semibold">{title}</span>
        {text && <span className="block text-xs text-muted-foreground">{text}</span>}
      </span>
      <Download className={cn("hidden size-5 shrink-0 text-primary", ios ? "[[data-device=ios]_&]:block" : "[[data-device=android]_&]:block")} />
      <ChevronRight className={cn("size-5 shrink-0 text-muted-foreground", ios ? "[[data-device=ios]_&]:hidden" : "[[data-device=android]_&]:hidden")} />
    </>
  );

  // The right phone follows the link; everything else gets the code to scan instead
  const onClick = (e: MouseEvent) => {
    if (document.documentElement.dataset.device === device) return;
    e.preventDefault();
    setOpen(true);
  };
  return (
    <>
      {/* On an iPhone the link hands over to the App Store or TestFlight: in the same tab, or an empty one stays behind */}
      <a {...(ios ? { href: url } : link)} onClick={onClick} className={cn("flex w-full items-center gap-3 rounded-2xl border bg-card p-3 text-left transition-colors hover:bg-accent", className)}>{inside}</a>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{title}</DialogTitle>
            <DialogDescription>
              {ios ? (
                <>
                  <span className="hidden [[data-device=android]_&]:inline">This app is for iPhones; it can&apos;t be installed on an Android phone. </span>
                  Scan this code with an iPhone&apos;s camera to open the app&apos;s page and install it.
                </>
              ) : (
                <>
                  <span className="hidden [[data-device=ios]_&]:inline">This app is for Android phones; it can&apos;t be installed on an iPhone or iPad. </span>
                  {apk ? "Scan this code with an Android phone's camera, then open the downloaded file to install." : "Scan this code with an Android phone's camera to open the app's page and install it."}
                </>
              )}
            </DialogDescription>
          </DialogHeader>
          <QrCode key={url} text={url} />
          {apk && (
            <p className="text-center text-xs text-muted-foreground">
              Android may ask you to allow installs from your browser the first time.
            </p>
          )}
          {testFlight && (
            <p className="text-center text-xs text-muted-foreground">
              The app installs through TestFlight, Apple&apos;s free app for trying new apps. The page helps you get it first.
            </p>
          )}
          <Button asChild variant="outline" className={ios ? "[[data-device=android]_&]:hidden" : "[[data-device=ios]_&]:hidden"}><a {...link}>{apk ? <><Download /> Download on this computer</> : "Open the app's page"}</a></Button>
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
