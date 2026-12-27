import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, m as motion, useScroll, useSpring } from "framer-motion";
import { Download } from "lucide-react";
import { identity, navCta, navItems } from "@/data/portfolio";
import { startsLate } from "@/lib/entryScreen";
import { pageNow } from "@/lib/page";
import { goToAnchor } from "@/lib/smoothScroll";
import { Crest } from "./Crest";
import { RawNav } from "./notbuilt/RawNav";
import { HOVER_FINE, MENU_ID, NAV_TONE_EVENT } from "./primitives";

type DrawerFile = typeof import("./MenuDrawer");
type Drawer = DrawerFile["default"];
// The menu is fetched ahead, once the hero has arrived, so that it is there when somebody presses the button.
const DRAWER_AFTER_MS = 2500;

let drawerFile: Promise<DrawerFile> | undefined;
let nextTry = "";

/** Fetches the menu once. A browser remembers a file that failed and does not ask again, so every further try gets an address of its own. */
const loadDrawer = () =>
  (drawerFile ??= (nextTry ? (import(/* @vite-ignore */ nextTry) as Promise<DrawerFile>) : import("./MenuDrawer")).catch((error) => {
    drawerFile = undefined;
    const address = String(error).match(/https?:[^\s?]+\.js/)?.[0];
    if (address) nextTry = `${address}?${Date.now()}`;
    throw error;
  }));

function useActiveSection() {
  const [active, setActive] = useState("#home");
  useEffect(() => {
    const onScroll = () => {
      const mid = window.scrollY + window.innerHeight * 0.45;
      const { sections } = pageNow();
      for (const item of [...navItems].reverse()) {
        const at = sections.find(({ el }) => `#${el.id}` === item.href);
        if (at && at.top <= mid) {
          setActive(item.href);
          return;
        }
      }
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  return active;
}

const luminance = (r: number, g: number, b: number) => 0.2126 * r + 0.7152 * g + 0.0722 * b;

/** Tone of whatever is actually painted under a point: the first element up the stack with a data-nav-tone or a near-opaque background. */
const toneAt = (x: number, y: number, skip: Element | null): boolean => {
  for (const el of document.elementsFromPoint(x, y)) {
    if (skip && skip.contains(el)) continue;
    const tone = (el.closest("[data-nav-tone]") as HTMLElement | null)?.dataset.navTone;
    if (tone) return tone === "light";
    const nums = (getComputedStyle(el).backgroundColor.match(/[\d.]+/g) ?? []).map(Number);
    if (nums.length >= 3 && (nums.length < 4 || nums[3] >= 0.9)) return luminance(nums[0], nums[1], nums[2]) > 128;
  }
  return false;
};

/** Finding what is painted behind the bar is slow, so while the page scrolls it is asked no more often than this. The colours fade for longer than that. */
const TONE_EVERY_MS = 100;

/** Tone behind the bar (honey would wash out on light) and whether the page has scrolled off the top. */
function useNavBacking(bar: React.RefObject<HTMLElement>) {
  const [state, setState] = useState({ over: false, scrolled: false });
  useEffect(() => {
    let last = 0;
    let later = 0;
    const check = () => {
      window.clearTimeout(later);
      later = 0;
      last = performance.now();
      const box = bar.current?.getBoundingClientRect();
      const y = box ? box.top + box.height / 2 : 48;
      const over = toneAt(window.innerWidth / 2, y, bar.current);
      const scrolled = window.scrollY > 40;
      setState((prev) => (prev.over === over && prev.scrolled === scrolled ? prev : { over, scrolled }));
    };
    const onScroll = () => {
      const scrolled = window.scrollY > 40;
      setState((prev) => (prev.scrolled === scrolled ? prev : { ...prev, scrolled }));
      if (later) return;
      const left = TONE_EVERY_MS - (performance.now() - last);
      if (left <= 0) check();
      else later = window.setTimeout(check, left);
    };
    check();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", check);
    window.addEventListener(NAV_TONE_EVENT, check);
    return () => {
      window.clearTimeout(later);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", check);
      window.removeEventListener(NAV_TONE_EVENT, check);
    };
  }, [bar]);
  return state;
}

export function SiteNav() {
  const active = useActiveSection();
  const barRef = useRef<HTMLDivElement>(null);
  const { over: overLight, scrolled } = useNavBacking(barRef);
  const [wanted, setOpen] = useState(false);
  const toggle = useRef<HTMLButtonElement>(null);
  const [Drawer, setDrawer] = useState<Drawer>();
  // Pressed before the menu has arrived: nothing changes until it can really open.
  const open = wanted && !!Drawer;
  const { scrollYProgress } = useScroll();
  const bar = useSpring(scrollYProgress, { stiffness: 160, damping: 30 });

  const fetchDrawer = useCallback(
    () =>
      loadDrawer().then(
        (file) => setDrawer(() => file.default),
        // No connection: the button stays a button, and the next press tries again.
        () => setOpen(false)
      ),
    []
  );
  useEffect(() => {
    const ahead = () => {
      if (toggle.current?.offsetParent) void fetchDrawer();
    };
    // On a slow connection right away, ahead of the hero's symbols: behind them, the first press would wait for three.js.
    if (startsLate()) return ahead();
    const timer = window.setTimeout(ahead, DRAWER_AFTER_MS);
    return () => window.clearTimeout(timer);
  }, [fetchDrawer]);
  useEffect(() => {
    if (wanted) void fetchDrawer();
  }, [wanted, fetchDrawer]);

  const go = (e: React.MouseEvent, href: string) => {
    setOpen(false);
    // Wait for the menu's scroll lock to release before moving the page.
    if (open) {
      e.preventDefault();
      window.setTimeout(() => goToAnchor({ preventDefault: () => undefined }, href), 340);
    } else goToAnchor(e, href);
  };

  return (
    <>
      <motion.div aria-hidden="true" className="fixed inset-x-0 top-0 z-[61] h-0.5 origin-left bg-honey" style={{ scaleX: bar }} />
      <div ref={barRef} className={`pointer-events-none fixed inset-x-0 top-0 ${open ? "z-[90]" : "z-[60]"} flex items-center justify-between px-4 pb-2 pt-[--menu-top] transition-colors duration-500 motion-reduce:transition-none sm:px-6 md:px-12 ${overLight && !open ? "text-ink" : "text-honey"}`}>
        <span aria-hidden="true" className={`pointer-events-none absolute inset-0 -z-10 border-b backdrop-blur-sm transition-opacity duration-300 motion-reduce:transition-none ${scrolled && !open ? "opacity-100" : "opacity-0"} ${overLight ? "border-ink/15 bg-paper/90" : "border-paper/10 bg-ink/90"}`} />
        <a href="#home" onClick={(e) => go(e, "#home")} aria-label="Muhammad Luqman Khokhar, back to top" data-raw="logo" aria-hidden={open || undefined} tabIndex={open ? -1 : undefined} className={`rounded-full transition-opacity duration-300 ${open ? "pointer-events-none opacity-0" : "pointer-events-auto"}`}>
          <Crest className="h-[--crest] w-auto" />
        </a>

        <div className="flex items-center gap-2 sm:gap-4 lg:gap-6">
          <nav aria-label="Primary" className={`hidden items-center gap-5 lg:flex ${open ? "pointer-events-none opacity-0" : ""}`}>
            {navItems.map((item) => (
              <a
                key={item.href}
                href={item.href}
                data-raw={item.href}
                onClick={(e) => go(e, item.href)}
                aria-current={active === item.href ? "true" : undefined}
                className={`pointer-events-auto rounded-sm py-2 [@media(pointer:coarse)]:py-3 text-sm font-semibold underline-offset-[6px] transition-opacity focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-current ${active === item.href ? "underline decoration-2" : `opacity-90 ${HOVER_FINE}:hover:underline`}`}
              >
                {item.name}
              </a>
            ))}
          </nav>
          <a
            href={identity.cv}
            download="Muhammad_Luqman_Khokhar_CV.pdf"
            aria-label="Download CV (PDF)"
            data-raw="cv"
            aria-hidden={open || undefined}
            tabIndex={open ? -1 : undefined}
            className={`hidden min-h-11 items-center gap-2 rounded-full border border-current px-4 text-sm font-semibold transition-[background-color,color,opacity] duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-current focus-visible:ring-offset-2 lg:inline-flex ${HOVER_FINE}:hover:bg-honey ${HOVER_FINE}:hover:text-ink ${HOVER_FINE}:hover:border-honey ${open ? "pointer-events-none opacity-0" : "pointer-events-auto"}`}
          >
            <Download aria-hidden="true" className="h-4 w-4" />
            CV
          </a>
          <a
            href={navCta.href}
            data-raw="cta"
            onClick={(e) => go(e, navCta.href)}
            aria-hidden={open || undefined}
            tabIndex={open ? -1 : undefined}
            className={`inline-flex min-h-11 items-center rounded-full bg-honey px-4 text-sm font-semibold text-ink transition-[background-color,opacity] duration-300 hover:bg-paper focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-paper focus-visible:ring-offset-2 focus-visible:ring-offset-ink ${open ? "pointer-events-none opacity-0" : "pointer-events-auto"}`}
          >
            {navCta.label}
          </a>
          <button
            ref={toggle}
            type="button"
            aria-haspopup="dialog"
            aria-expanded={open}
            aria-controls={MENU_ID}
            onPointerDown={() => void fetchDrawer()}
            onClick={() => setOpen(!open)}
            onKeyDown={(e) => { if (e.key === "Escape") setOpen(false); }}
            data-nav-toggle data-raw="menu" aria-label={open ? "Close menu" : "Open menu"} className="group pointer-events-auto flex h-12 w-12 items-center justify-end rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-current lg:hidden">
            {/* SVG bars antialias instead of snapping to device pixels, so browser zoom cannot leave one thinner. */}
            <svg aria-hidden="true" viewBox="0 0 32 14" className="h-3.5 w-8 overflow-visible fill-current">
              <rect width="32" height="2" className={`origin-center [transform-box:fill-box] transition-transform duration-300 [transition-timing-function:cubic-bezier(0.23,1,0.32,1)] ${open ? "translate-y-[6px] rotate-45" : "group-hover:-translate-y-0.5"}`} />
              <rect y="12" width="32" height="2" className={`origin-center [transform-box:fill-box] transition-transform duration-300 [transition-timing-function:cubic-bezier(0.23,1,0.32,1)] ${open ? "-translate-y-[6px] -rotate-45" : "group-hover:translate-y-0.5"}`} />
            </svg>
          </button>
        <AnimatePresence>
          {open && Drawer && <Drawer key="menu" active={active} toggle={toggle} onGo={go} onClose={() => setOpen(false)} />}
        </AnimatePresence>
        </div>
        <RawNav bar={barRef} hidden={open} onGo={go} onMenu={() => setOpen(true)} />
      </div>
    </>
  );
}
