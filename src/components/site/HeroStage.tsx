import { Component, lazy, Suspense, useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { m as motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { hero, identity } from "@/data/portfolio";
import { entryShownFor, startsLate } from "@/lib/entryScreen";
import { introSeen, markSymbolsWarm } from "@/lib/symbolsWarm";
import { goToAnchor } from "@/lib/smoothScroll";
import { EchoTitle } from "./FitTitle";
import { useMediaQuery } from "./primitives";
import "./hero.css";

const loadSymbols = () => import("./HeroSymbols");
const HeroSymbols = lazy(loadSymbols);

const ECHO_DROP = [0.22, 0.42];
// Loading three.js blocks the page, so it waits until the preloader's seal has finished drawing (immediately when the intro is skipped).
const SEAL_DRAWN_MS = 600;
// Where that is too late already, they wait until the hero has arrived.
const HERO_ARRIVED_MS = 900;

// A phone on its side has no room for them beside the copy and the portrait. The same window as in hero.css.
const SHORT_QUERY = "(max-height: 540px) and (min-width: 480px)";

/** The canvas the symbols are drawn on, or null where WebGL2 does not work. Starting WebGL is slow, so the canvas that finds out is also the one that is used. */
const startWebGL = () => {
  try {
    const canvas = document.createElement("canvas");
    return canvas.getContext("webgl2", { alpha: true, antialias: true, depth: true, stencil: true, powerPreference: "high-performance" }) && canvas;
  } catch {
    return null;
  }
};

/** The symbols are decoration: if WebGL fails, the hero simply carries on without them. */
class SymbolsBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch() {
    markSymbolsWarm();
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

/**
 * Poster hero: giant name, portrait in front of it. On scroll the symbols rise away first and the
 * portrait moves with the page, while two hollow copies of the name fall away behind. Its torn lower
 * edge is cut into the image itself, since the navy portal scene follows straight on.
 */
export function HeroStage({ ready }: { ready: boolean }) {
  const stage = useRef<HTMLDivElement>(null);
  const portrait = useRef<HTMLImageElement>(null);
  const copy = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const short = useMediaQuery(SHORT_QUERY);
  // Not known until the symbols are about to load: finding out starts WebGL, and that would hold up the first paint.
  const [canvas, setCanvas] = useState<HTMLCanvasElement | null>();
  const symbols = canvas !== null && !short;
  const late = startsLate();
  const waits = late && !ready;
  const { scrollYProgress: p } = useScroll({ target: stage, offset: ["start start", "end start"] });

  useEffect(() => {
    if (!symbols) {
      markSymbolsWarm();
      // The scene gives its canvas up when it goes, so it needs a new one when it comes back.
      setCanvas((was) => was && undefined);
      return;
    }
    if (waits) {
      markSymbolsWarm();
      void loadSymbols();
      return;
    }
    let timer = 0;
    const wait = late ? HERO_ARRIVED_MS : reduce || introSeen() ? 0 : Math.max(0, SEAL_DRAWN_MS - entryShownFor());
    // Not before the page itself is on the screen.
    const frame = requestAnimationFrame(() => {
      timer = window.setTimeout(() => setCanvas(startWebGL()), wait);
    });
    return () => {
      cancelAnimationFrame(frame);
      window.clearTimeout(timer);
    };
  }, [symbols, reduce, late, waits]);

  const nameFits = useCallback((height: number) => stage.current?.style.setProperty("--name", `${height}px`), []);

  const echoOpacity = useTransform(p, [0, 0.02], [0, 1]);
  const echoNear = useTransform(p, (v) => v * ECHO_DROP[0] * (stage.current?.clientHeight ?? 0));
  const echoFar = useTransform(p, (v) => v * ECHO_DROP[1] * (stage.current?.clientHeight ?? 0));

  return (
    <section id="home" className="relative isolate bg-ink">
      <p className="sr-only">{hero.heading}</p>
      <div ref={stage} className="hero">
        {/* Ink scrim keeps the copy legible over the portrait and the symbols. On phones the copy brings its own: see hero.css. */}
        <div aria-hidden="true" className="hero-scrim pointer-events-none absolute inset-x-0 top-0 z-[35] h-svh">
          <div className="absolute inset-x-0 bottom-0 h-[48%] bg-gradient-to-t from-ink via-ink/85 to-transparent lg:h-[52%] lg:bg-[linear-gradient(to_right,hsl(var(--ink)/0.9),hsl(var(--ink)/0.75)_40%,transparent_66%)] xl:bg-[linear-gradient(to_right,hsl(var(--ink)/0.85),hsl(var(--ink)/0.65)_30%,transparent_54%)] lg:[mask-image:linear-gradient(to_top,#000_55%,transparent)]" />
        </div>

        <div className="hero-column">
          <div aria-hidden="true" className="hero-name">
            <EchoTitle
              text={identity.displayLines.join(" ")}
              ready={ready}
              onFit={nameFits}
              echoes={[{ y: echoNear, opacity: echoOpacity }, { y: echoFar, opacity: echoOpacity }]}
            />
          </div>

          <div className="hero-face">
            <div className="hero-face-box">
              <div className="hero-portrait">
                <motion.img
                  ref={portrait}
                  src={identity.portrait}
                  alt="Illustrated portrait of Muhammad Luqman Khokhar in a denim jacket"
                  width={777}
                  height={907}
                  {...{ fetchpriority: "high" }}
                  className="h-full w-auto max-w-none select-none object-contain"
                  draggable={false}
                  // Drifts up and settles while it fades in; the fade gets its own gentler curve so it never pops.
                  // Transform strings, not y/scale: they run on the compositor while the WebGL symbols start up.
                  initial={reduce ? false : { opacity: 0, transform: "translateY(56px) scale(0.96)" }}
                  animate={ready ? { opacity: 1, transform: "translateY(0px) scale(1)" } : undefined}
                  transition={{ transform: { duration: 1.8, delay: 0.35, ease: [0.25, 1, 0.5, 1] }, opacity: { duration: 1.2, delay: 0.35, ease: "easeOut" } }}
                  style={{ transformOrigin: "50% 100%" }}
                />
              </div>
            </div>
          </div>

          <motion.div
            ref={copy}
            className="hero-copy max-w-[34rem] lg:max-w-[28rem] xl:max-w-[34rem]"
            initial={reduce ? false : { opacity: 0, y: 16 }}
            animate={ready ? { opacity: 1, y: 0 } : undefined}
            transition={{ duration: 0.6, ease: "easeOut" }}
          >
            <p className="eyebrow text-balance text-honey">{hero.eyebrow}</p>
            <h1 className="mt-3 text-balance font-display text-[clamp(1.625rem,8.2vw,2rem)] font-medium leading-[1.05] tracking-tight text-paper md:text-[clamp(2rem,3.4vw,3.25rem)]">{hero.headline}</h1>
            <p className="mt-3 text-[0.9375rem] leading-relaxed text-paper/90 md:mt-4 md:text-base">{hero.sub}</p>
            <div className="mt-5 flex flex-wrap gap-2 sm:gap-3 md:mt-6">
              <a href={hero.primaryCta.href} onClick={(e) => goToAnchor(e, hero.primaryCta.href)} className="inline-flex min-h-12 flex-auto items-center justify-center whitespace-nowrap rounded-full bg-honey px-3 font-sans text-[clamp(0.875rem,4.1vw,1rem)] font-semibold text-ink sm:flex-none sm:px-6 transition-colors hover:bg-paper focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-paper focus-visible:ring-offset-2 focus-visible:ring-offset-ink active:scale-[0.98]">
                {hero.primaryCta.label}
              </a>
              <a href={hero.secondaryCta.href} onClick={(e) => goToAnchor(e, hero.secondaryCta.href)} className="inline-flex min-h-12 flex-auto items-center justify-center whitespace-nowrap rounded-full border border-paper/70 px-3 font-sans text-[clamp(0.875rem,4.1vw,1rem)] font-semibold text-paper sm:flex-none sm:px-6 transition-colors hover:border-honey hover:text-honey focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-honey focus-visible:ring-offset-2 focus-visible:ring-offset-ink active:scale-[0.98]">
                {hero.secondaryCta.label}
              </a>
            </div>
            <p className="mt-4 text-balance text-sm text-paper/80">
              {hero.proof} <span aria-hidden="true">·</span> {identity.availability}
            </p>
          </motion.div>
        </div>

        {canvas && symbols && (
          <div aria-hidden="true" className="absolute inset-0 z-30">
            <SymbolsBoundary>
              <Suspense fallback={null}>
                <HeroSymbols canvas={canvas} stage={stage} portrait={portrait} copy={copy} scroll={p} still={!!reduce} ready={ready} />
              </Suspense>
            </SymbolsBoundary>
          </div>
        )}
      </div>
    </section>
  );
}
