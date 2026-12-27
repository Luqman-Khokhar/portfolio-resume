import { useEffect, useState } from "react";
import { useReducedMotion } from "framer-motion";
import { entryScreen, entryShownFor, liftEntry } from "@/lib/entryScreen";
import { SEEN_KEY, introSeen, symbolsWarm } from "@/lib/symbolsWarm";

// The seal finishes inking at about 750ms; first visit reaches a visible hero by ~1.1s and is clear by ~1.4s.
const HOLD_MS = 800;
// The hero starts as the screen begins to lift, so the two overlap and read as a single move.
const HERO_CUE_MS = 250;

/** Entry screen, first visit per session only: the seal inks itself in, then the screen lifts off the hero. The screen itself is in src/seo/entry.ts. */
export function Preloader({ onDone }: { onDone: () => void }) {
  const reduce = useReducedMotion();
  const [skip] = useState(introSeen);

  useEffect(() => {
    if (skip) {
      onDone();
      return;
    }
    try {
      window.sessionStorage.setItem(SEEN_KEY, "1");
    } catch {
      /* private mode: the intro just plays again next load */
    }
    const screen = entryScreen();
    const full = reduce ? 300 : HOLD_MS;
    // The screen came with the HTML, so on a slow device or network the seal has long been drawn by now.
    const hold = Math.max(0, full - entryShownFor());
    let cancelled = false;
    let cue = 0;
    const after = (ms: number) => new Promise((r) => window.setTimeout(r, ms));
    // Never let a slow font network or the WebGL warm-up hold the entry screen hostage.
    const fonts = Promise.race([document.fonts?.ready, after(full + 150)]);
    const symbols = Promise.race([symbolsWarm, after(hold + 150)]);
    Promise.all([fonts, symbols, after(hold)]).then(() => {
      if (cancelled) return;
      if (screen) liftEntry(screen, !!reduce);
      cue = window.setTimeout(onDone, reduce ? 0 : HERO_CUE_MS);
    });
    return () => {
      cancelled = true;
      window.clearTimeout(cue);
      screen?.remove();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return null;
}
