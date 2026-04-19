// Native smooth scrolling only: wheel, keys, touch and anchors all stay with the browser.
const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Told before the page glides somewhere, with the position it goes to: a pinned scene on the way can sit it out. */
export const JUMP_EVENT = "page-jump";

export function scrollToY(y: number, instant = false) {
  const top = Math.min(Math.max(0, y), document.documentElement.scrollHeight - window.innerHeight);
  window.dispatchEvent(new CustomEvent(JUMP_EVENT, { detail: top }));
  window.scrollTo({ top, behavior: instant || reducedMotion() ? "auto" : "smooth" });
}

export function scrollToHash(hash: string, instant = false) {
  if (!hash || hash === "#") return false;
  let el: Element | null = null;
  try {
    el = document.querySelector(hash);
  } catch {
    return false;
  }
  if (!el) return false;
  const margin = parseFloat(getComputedStyle(el).scrollMarginTop) || 0;
  scrollToY(el.getBoundingClientRect().top + window.scrollY - margin, instant);
  return true;
}

/** Click handler for in-page anchors: smooth scroll, and the hash follows without a jump or a history entry. */
export function goToAnchor(e: { preventDefault: () => void }, href: string) {
  e.preventDefault();
  if (scrollToHash(href)) {
    try {
      window.history.replaceState(null, "", href);
    } catch {
      /* some sandboxes block history updates; the scroll already happened */
    }
  }
}
