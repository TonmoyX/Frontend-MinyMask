// Facts the first paint needs but the (cached, shared) page HTML can't know. A tiny script in <head> puts them on <html>,
// so CSS can show the right thing before React loads:
//   data-device="android" | "ios" | "computer"   → the "Get the Android / iPhone app" cards
//   data-returning                               → signed in here last time: wait for the feed, don't show the log-in page
const RETURNING_KEY = "ds-returning";

export const firstPaintScript = `(function(){try{var d=document.documentElement,n=navigator,u=n.userAgent;d.dataset.device=/android/i.test(u)?'android':/iphone|ipad|ipod/i.test(u)||(/macintosh/i.test(u)&&n.maxTouchPoints>1)?'ios':'computer';if(localStorage.getItem('${RETURNING_KEY}'))d.dataset.returning=''}catch(e){}})();`;

/** Remembered on this device only: whether somebody is signed in (no name, no id). */
export function setReturning(signedIn: boolean) {
  try {
    if (signedIn) localStorage.setItem(RETURNING_KEY, "1");
    else localStorage.removeItem(RETURNING_KEY);
  } catch {
    /* private mode */
  }
  document.documentElement.toggleAttribute("data-returning", signedIn);
}
