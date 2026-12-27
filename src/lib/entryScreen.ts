/** The entry screen comes with the HTML (src/seo/entry.ts), so that it does not have to wait for the scripts. This is the element and the template it came from. */
export const ENTRY_ID = "entry-screen";
export const ENTRY_TEMPLATE_ID = "entry";

const LIFT_SECONDS = 0.6;
const LIFT_EASE = "cubic-bezier(0.45, 0, 0.25, 1)";
const FADE_DELAY = 0.15;
const FADE_EASE = "cubic-bezier(0.4, 0, 0.6, 1)";
const SEAL_FADE_DELAY = 0.05;
const SEAL_FADE_SECONDS = 0.3;
const RISE_PERCENT = 20;

// Taking longer than this to get going means a slow device or network.
const LATE_MS = 1200;

let late: boolean | null = null;

/** True where there is no time left to prepare anything behind the entry screen without holding the hero up. Decided once, as React starts. */
export const startsLate = () => (late ??= performance.now() > LATE_MS);

let began = 0;

/** How long the visitor has been looking at the entry screen. */
export const entryShownFor = () => performance.now() - began;

/** The entry screen that is on the page already or, if the visitor came here from another page of the site, a new one. */
export function entryScreen(): HTMLElement | null {
  const shown = document.getElementById(ENTRY_ID);
  began = (shown && performance.getEntriesByName("first-contentful-paint")[0]?.startTime) || performance.now();
  if (shown) return shown;
  const template = document.getElementById(ENTRY_TEMPLATE_ID);
  if (!(template instanceof HTMLTemplateElement)) return null;
  document.body.prepend(template.content.cloneNode(true));
  return document.getElementById(ENTRY_ID);
}

/** Lifts the screen off the hero. Only transform and opacity move: those run on the compositor, so the lift stays smooth while the main thread is busy. */
export function liftEntry(screen: HTMLElement, reduce: boolean) {
  const fade = (el: Element, seconds: number, delay: number, easing: string) =>
    el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: seconds * 1000, delay: delay * 1000, easing, fill: "both" });
  if (!reduce) {
    screen.animate([{ transform: "translateY(0%)" }, { transform: `translateY(-${RISE_PERCENT}%)` }], { duration: LIFT_SECONDS * 1000, easing: LIFT_EASE, fill: "both" });
    if (screen.firstElementChild) fade(screen.firstElementChild, SEAL_FADE_SECONDS, SEAL_FADE_DELAY, FADE_EASE);
  }
  const gone = reduce ? fade(screen, 0.3, 0, "ease-in-out") : fade(screen, LIFT_SECONDS - FADE_DELAY, FADE_DELAY, FADE_EASE);
  gone.onfinish = () => screen.remove();
}
