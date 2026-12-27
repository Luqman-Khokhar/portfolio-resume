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
  let place: { section: Element; share: number } | null = null;
  let until = 0;
  let frame = 0;

  const note = () => {
    // The page is still moving to its new size.
    if (frame || window.innerWidth !== width) return;
    // The top of the page stays the top.
    if (window.scrollY < 1) {
      place = null;
      return;
    }
    const line = menuHeight();
    // Sections overlap: the last one that has reached the menu is the one on show.
    const section = [...document.querySelectorAll("main > *")].reverse().find((s) => s.getBoundingClientRect().top <= line + 1);
    const box = section?.getBoundingClientRect();
    place = section && box ? { section, share: (line - box.top) / box.height } : null;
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
