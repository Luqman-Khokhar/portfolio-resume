import { pageNow, type Page } from "./page";
import { menuHeight } from "./scale";
import { JUMP_EVENT } from "./smoothScroll";

/** How long the page may take to settle after a new size, in milliseconds. */
const SETTLE = 400;

/**
 * Most sections are as tall as the screen or taller, so turning a phone or resizing the window moves all of them.
 * This keeps the visitor at the same point of the section they were in. Services does that for itself: see show() in its engine.
 * Returns how to stop it.
 */
export function keepPlace() {
  let width = window.innerWidth;
  /** Where the visitor was at the last scroll, on the page as it was then. */
  let seen: { y: number; page: Page } | null = null;
  let place: { section: Element; share: number } | null = null;
  let until = 0;
  let frame = 0;

  const note = () => {
    // The page is still moving to its new size.
    if (frame || window.innerWidth !== width) return;
    const y = window.scrollY;
    place = null;
    // The top of the page stays the top.
    seen = y < 1 ? null : { y, page: pageNow() };
  };

  /** Worked out only once the page gets another size: this runs on every scroll otherwise. */
  const placeOf = ({ y, page }: NonNullable<typeof seen>) => {
    // Sections overlap: the last one that has reached the menu is the one on show.
    const on = [...page.sections].reverse().find((s) => s.top - y <= page.menu + 1);
    return on ? { section: on.el, share: (page.menu + y - on.top) / on.height } : null;
  };

  const hold = () => {
    const box = place!.section.getBoundingClientRect();
    const by = box.top + place!.share * box.height - menuHeight();
    if (Math.abs(by) > 1) window.scrollTo({ top: window.scrollY + by, behavior: "instant" });
    frame = performance.now() < until ? requestAnimationFrame(hold) : 0;
  };
  const onResize = () => {
    // Only the height: a phone's address bar or keyboard.
    if (window.innerWidth === width) return;
    width = window.innerWidth;
    if (seen) place = placeOf(seen);
    seen = null;
    if (!place || place.section.id === "services") return;
    until = performance.now() + SETTLE;
    cancelAnimationFrame(frame);
    hold();
  };

  // The visitor moves on before the page has settled: that wins.
  const release = () => {
    if (!frame) return;
    cancelAnimationFrame(frame);
    frame = 0;
  };
  const inputs = ["wheel", "touchstart", "keydown", "pointerdown", JUMP_EVENT];

  window.addEventListener("scroll", note, { passive: true });
  window.addEventListener("resize", onResize);
  inputs.forEach((name) => window.addEventListener(name, release, { passive: true }));
  return () => {
    window.removeEventListener("scroll", note);
    window.removeEventListener("resize", onResize);
    inputs.forEach((name) => window.removeEventListener(name, release));
    cancelAnimationFrame(frame);
  };
}
