"use client";

import { useEffect, useState } from "react";
import { scrollBarsTracker } from "./scroll-bars-tracker";

/**
 * Mobile app-style bars: hidden while the user scrolls DOWN the page, shown again only when they scroll UP
 * (or reach the top) — not when the page shifts by itself (see scrollBarsTracker).
 */
export function useHideOnScroll() {
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    const track = scrollBarsTracker();
    const measure = () => track(window.scrollY, document.documentElement.scrollHeight, window.innerHeight);
    measure(); // start from where the page is now (it may open already scrolled)
    let ticking = false;
    const update = () => {
      ticking = false;
      const next = measure();
      if (next !== null) setHidden(next);
    };
    const onScroll = () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(update);
      }
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return hidden;
}
