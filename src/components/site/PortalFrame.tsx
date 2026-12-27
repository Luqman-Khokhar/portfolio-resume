import { useEffect, useRef } from "react";
import { m as motion, useReducedMotion, useScroll, useTransform, type MotionValue } from "framer-motion";
import { portal } from "@/data/portfolio";
import { createTornPaint, type TornPaint } from "@/lib/tornPaint";
import { OrnateFrame } from "./OrnateFrame";
import { menuHeight, remScale } from "@/lib/scale";
import { NAV_TONE_EVENT } from "./primitives";

// Where each part of the scene plays, as shares of the pinned scroll.
const WORDS_START = 0.12;
const WORDS_SPREAD = 0.14;
const WORD_FADE = 0.08;
const PAINT = [0.24, 0.8];
const ZOOM = [0.3, 0.82];
const CUE_TRACK_END = 0.66;
const CUE_FADE = [0.62, 0.68];

// Share of the frame artwork that is border, from OrnateFrame's 400 x 500 drawing.
const BORDER_X = 15 / 400;
const BORDER_Y = 15 / 500;
// Past the screen edge, so the notched corners are gone by the time the scene unpins.
const COVER_MARGIN = 1.3;
const PAINT_REACH = 0.55;
// Starting WebGL costs time, so it waits until the hero has arrived, or until the scene is on the screen if that comes first.
const WARM_AFTER_MS = 3600;

const clamp01 = (v: number) => Math.min(Math.max(v, 0), 1);
const easeInOut = (t: number) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);

// In the middle of the screen, and never tall enough to reach under the menu.
const FRAME_SIZE = "relative aspect-[4/5] h-[min(68svh,calc(100svh-2*var(--menu)-1rem),calc((100vw-2.5rem)*1.25))] [container-type:inline-size]";
const FRAME_TEXT = "absolute inset-[14%] grid place-items-center text-balance text-center font-display text-[min(clamp(1.9rem,6.4svh,max(62.4px,5.77svh)),15.5cqw)] font-medium leading-[1.04] tracking-tight text-ink";

/** Reads a theme color token as the 0–1 rgb the shader wants. */
function tokenRgb(token: string): [number, number, number] {
  const probe = document.createElement("div");
  probe.style.color = `hsl(${getComputedStyle(document.documentElement).getPropertyValue(token).trim()})`;
  document.body.appendChild(probe);
  const [r, g, b] = (getComputedStyle(probe).color.match(/[\d.]+/g) ?? ["255", "255", "255"]).map(Number);
  probe.remove();
  return [r / 255, g / 255, b / 255];
}

function FadingWord({ word, index, total, progress }: { word: string; index: number; total: number; progress: MotionValue<number> }) {
  const start = WORDS_START + (WORDS_SPREAD * index) / Math.max(total - 1, 1);
  const opacity = useTransform(progress, [start, start + WORD_FADE], [1, 0]);
  return <motion.span style={{ opacity }}>{word} </motion.span>;
}

function ScrollPortal({ ready }: { ready: boolean }) {
  const section = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const frame = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const cover = useRef(8);
  const warm = useRef<() => void>();
  const { scrollYProgress: p } = useScroll({ target: section, offset: ["start start", "end end"] });

  const scale = useTransform(p, (v) => Math.pow(cover.current, easeInOut(clamp01((v - ZOOM[0]) / (ZOOM[1] - ZOOM[0])))));
  const track = useTransform(p, [0, CUE_TRACK_END], [0, 1]);
  const cueOpacity = useTransform(p, CUE_FADE, [1, 0]);
  const cueY = useTransform(p, CUE_FADE, [0, 12]);
  const words = portal.headline.split(" ");

  useEffect(() => {
    const stageEl = stage.current;
    const frameEl = frame.current;
    const canvasEl = canvas.current;
    if (!stageEl || !frameEl || !canvasEl) return;
    /** Undefined until somebody comes near, null where WebGL2 does not work. */
    let paint: TornPaint | null | undefined;
    const start = () => {
      if (paint === undefined) paint = createTornPaint(canvasEl, tokenRgb("--paper"));
    };
    warm.current = start;

    // Where the nav marks sit, from the top corner of the screen.
    let mark = { x: 0, y: 0 };
    const measure = () => {
      mark = { x: 56 * remScale(), y: menuHeight() / 2 };
      const innerW = frameEl.offsetWidth * (1 - BORDER_X * 2);
      const innerH = frameEl.offsetHeight * (1 - BORDER_Y * 2);
      cover.current = COVER_MARGIN * Math.max(stageEl.offsetWidth / innerW, stageEl.offsetHeight / innerH);
      paint?.resize();
      wake();
    };

    let raf = 0;
    let onScreen = false;
    let painted = false;
    const wake = () => {
      if (!raf && onScreen) raf = requestAnimationFrame(tick);
    };
    const setNavTone = (tone: "light" | "dark") => {
      const sectionEl = section.current;
      if (!sectionEl || sectionEl.dataset.navTone === tone) return;
      sectionEl.dataset.navTone = tone;
      window.dispatchEvent(new Event(NAV_TONE_EVENT));
    };
    /** Runs while there is a torn edge to move. Before the paint starts and once it covers the screen it sleeps until the page scrolls. */
    const tick = (now: number) => {
      raf = 0;
      if (!paint) return;
      const built = paint.ready();
      if (built === null) return;
      if (!built) return wake();
      const grown = clamp01((p.get() - PAINT[0]) / (PAINT[1] - PAINT[0]));
      const spread = (grown * grown * Math.hypot(stageEl.offsetWidth, stageEl.offsetHeight)) / PAINT_REACH;
      if (spread < 0.5) {
        if (painted) paint.clear();
        painted = false;
        setTone("dark");
        setNavTone("dark");
        return;
      }
      const box = frameEl.getBoundingClientRect();
      const home = stageEl.getBoundingClientRect();
      const borderX = box.width * BORDER_X;
      const borderY = box.height * BORDER_Y;
      paint.draw(
        { x: box.left - home.left + borderX, y: box.top - home.top + borderY, width: box.width - borderX * 2, height: box.height - borderY * 2 },
        spread,
        now / 1000
      );
      painted = true;
      // Cue text sits on navy until the paint has reached it.
      setTone(spread * PAINT_REACH > box.top - home.top + borderY ? "light" : "dark");
      // Paint grows as a distance from the frame's inner rectangle, and its torn streaks run out to the full spread.
      const inner = { left: box.left - home.left + borderX, top: box.top - home.top + borderY };
      const markGap = Math.hypot(Math.max(inner.left - mark.x, 0), Math.max(inner.top - mark.y, 0));
      setNavTone(spread > markGap ? "light" : "dark");
      // The farthest corner, as the shader sees it: solid paint there means there is no edge left on the screen.
      const right = inner.left + box.width - borderX * 2;
      const bottom = inner.top + box.height - borderY * 2;
      const farthest = Math.hypot(Math.max(inner.left, home.width - right, 0), Math.max(inner.top, home.height - bottom, 0));
      if (!paint.covers(farthest, spread)) wake();
    };
    const setTone = (tone: "light" | "dark") => {
      if (stageEl.dataset.tone !== tone) stageEl.dataset.tone = tone;
    };
    const seen = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(raf);
      raf = 0;
      onScreen = entry.isIntersecting;
      // The arrow only moves where somebody can see it: see .cue-nudge.
      stageEl.toggleAttribute("data-on-screen", onScreen);
      if (onScreen) start();
      wake();
      // Right below the screen counts as on it, and that is where the scene stands when the page opens: hence one pixel less.
    }, { rootMargin: "-1px 0px" });
    seen.observe(stageEl);
    measure();
    const resized = new ResizeObserver(measure);
    resized.observe(stageEl);
    const unfollow = p.on("change", wake);

    return () => {
      cancelAnimationFrame(raf);
      warm.current = undefined;
      unfollow();
      seen.disconnect();
      resized.disconnect();
      paint?.dispose();
    };
  }, [p]);

  useEffect(() => {
    if (!ready) return;
    const timer = window.setTimeout(() => warm.current?.(), WARM_AFTER_MS);
    return () => window.clearTimeout(timer);
  }, [ready]);

  return (
    <section ref={section} aria-label={portal.headline} className="relative h-[260svh] bg-ink">
      <div ref={stage} data-tone="dark" className="group sticky top-0 grid h-svh place-items-center [overflow:clip]">
        <canvas ref={canvas} aria-hidden="true" className="pointer-events-none absolute inset-0 h-full w-full" />
        <motion.div ref={frame} className={`${FRAME_SIZE} z-[1]`} style={{ scale }}>
          <OrnateFrame className="absolute inset-0 h-full w-full" />
          <p className={FRAME_TEXT}>
            <span>
              {words.map((word, i) => (
                <FadingWord key={i} word={word} index={i} total={words.length} progress={p} />
              ))}
            </span>
          </p>
        </motion.div>
        <motion.div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-[clamp(0.75rem,3svh,1.5rem)] z-[2] flex flex-col items-center gap-2 text-paper transition-colors duration-300 group-data-[tone=light]:text-ink"
          style={{ opacity: cueOpacity, y: cueY }}
        >
          <span className="flex items-baseline gap-1 whitespace-nowrap text-sm leading-none">
            Keep scrolling <span className="cue-nudge inline-block text-honey-deep group-data-[tone=dark]:text-honey">↓</span>
          </span>
          <span className="block h-px w-[clamp(4.5rem,7vw,7.5rem)] bg-current/20">
            <motion.span className="block h-full origin-left bg-honey" style={{ scaleX: track }} />
          </span>
        </motion.div>
      </div>
    </section>
  );
}

/** Scene between hero and About: a framed line, then torn paper spreading until the frame fills the screen. */
export function PortalFrame({ ready }: { ready: boolean }) {
  const reduce = useReducedMotion();
  if (!reduce) return <ScrollPortal ready={ready} />;
  return (
    <section className="grid place-items-center bg-ink px-5 py-24">
      <div className={FRAME_SIZE}>
        <OrnateFrame className="absolute inset-0 h-full w-full" />
        <p className={FRAME_TEXT}>{portal.headline}</p>
      </div>
    </section>
  );
}
