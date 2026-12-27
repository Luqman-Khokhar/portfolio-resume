import { JUMP_EVENT } from "@/lib/smoothScroll";
import { setRawMenu } from "@/lib/rawMenu";
import { NAV_TONE_EVENT } from "../primitives";
import { CARDS, GROUPS, SHELF, WORDS } from "./content";
import { progressBar, type Dims, type Layouts, type Scene, type Size, type Spot } from "./layouts";
import type { Ruler } from "./ruler";
import { between, clamp, DEEP, ease, EMBER, HONEY, INK, lerp, LINK, PAPER, SKY, snap, tint, tintAlong } from "./theme";
import { BUILT, CHANGE_SECONDS, FOLDER_SECONDS, LIGHTS, PLAY, platformAt, STAGE, steppedScroll, STOPS, WHEEL, WORK_STAY } from "./timeline";
import type { Visitor } from "./visitor";

export type View = { size: Size; dims: Dims; layouts: Layouts; ruler: Ruler; visitor: Visitor };
type Look = Partial<Record<"transform" | "width" | "height" | "opacity" | "visibility" | "color" | "background" | "backgroundColor" | "borderColor" | "borderWidth" | "borderRadius" | "boxShadow" | "clipPath" | "padding" | "top" | "left", string>>;

const BASE = 100; // every moving text is set at 100px and scaled
const px = (n: number) => `${Math.round(n * 100) / 100}px`;
const num = (n: number) => String(Math.round(n * 1000) / 1000);
const at = (x: number, y: number) => `translate(${px(x)}, ${px(y)})`;
// What Work, the next section, is doing: see city/engine.ts.
const inRoom = () => document.documentElement.classList.contains("ct-locked");
const lightsComing = () => !!document.querySelector('.ct[data-power="coming"]');
const seen = (yes: boolean) => (yes ? "inherit" : "hidden");
const between2 = <T extends object>(a: T, b: T, t: number) => {
  const out = {} as Record<string, number>;
  for (const k in a) if (typeof a[k] === "number") out[k] = lerp(a[k] as number, b[k] as number, t);
  return out as unknown as T;
};

/**
 * Moves the section. React puts the parts on the page once; from then on the engine writes their styles itself,
 * so nothing renders while the visitor scrolls. It runs only while something still has to move.
 */
export class Engine {
  /** Scroll position in screens, with a short glide. */
  private s = -1;
  /** 0 built page, 1 web, 2 mobile, 3 desktop. Runs on a clock, so no change can stop halfway. */
  private v = 0;
  /** How far the Projects folder is open. */
  private x = 0;
  private to = -1;
  /** The visitor pressed something that leads to this place in the section: get there without delay. */
  private hurry: number | null = null;
  /** While the wheel moves the page: where it is and where it is going, in pixels. */
  private wheel: { at: number; to: number } | null = null;
  private listening = false;
  /** Where the page itself is, before any stepping. */
  private here = -1;
  /** For a moment after a phone is turned, the browser moves the page by itself. This is the place to go back to. */
  private hold: { s: number; until: number } | null = null;
  private frame = 0;
  private last = 0;
  private painted = "";
  private settled = false;
  private jump: number | null = null;
  private jumpTimer = 0;
  private jumpOpens = false;
  private view: View | null = null;
  private track: HTMLElement | null = null;
  private pin: HTMLElement | null = null;
  private calm = window.matchMedia("(prefers-reduced-motion: reduce)");
  private stopReplay: (() => void) | null = null;
  private shift = { x: 0, y: 0 };
  private held: { x: number; y: number; dx: number; dy: number } | null = null;

  /** The visitor's real time on each step, until the desktop arrives. */
  private lengths = [0, 0, 0, 0, 0, 0];
  private step: number | null = null;
  private stepStart = 0;
  private seconds: number | null = null;

  private parts = new Map<string, HTMLElement | SVGElement>();
  private refs = new Map<string, (el: HTMLElement | SVGElement | null) => void>();
  private written = new WeakMap<Element, Record<string, string>>();

  constructor(private onFinish: (seconds: number, lengths: number[]) => void) {}

  /** A ref for one part. The same name always gives the same function, so React never detaches it. */
  part = (name: string) => {
    let ref = this.refs.get(name);
    if (!ref) {
      ref = (el) => {
        if (el) this.parts.set(name, el);
        else this.parts.delete(name);
      };
      this.refs.set(name, ref);
    }
    return ref;
  };

  start(track: HTMLElement, pin: HTMLElement) {
    this.track = track;
    this.pin = pin;
    window.addEventListener("scroll", this.aim, { passive: true });
    window.addEventListener(JUMP_EVENT, this.onJump);
    window.addEventListener("touchstart", this.onTouch, { passive: true });
    this.calm.addEventListener("change", this.aim);
    return () => {
      window.removeEventListener("scroll", this.aim);
      window.removeEventListener(JUMP_EVENT, this.onJump);
      window.removeEventListener("touchstart", this.onTouch);
      this.calm.removeEventListener("change", this.aim);
      this.listen(false);
      cancelAnimationFrame(this.frame);
      this.frame = 0;
      this.stopReplay?.();
      this.endJump();
      setRawMenu({ on: false, layout: 0, type: 0, colour: 0 });
    };
  }

  /** New size, new name or new fonts: everything is placed again at once. */
  show(view: View) {
    const old = this.view?.size;
    const resized = !old || old.rw !== view.size.rw || old.rh !== view.size.rh;
    if (resized) this.shift = { x: 0, y: 0 };
    this.view = view;
    // Turning the phone or resizing the window keeps the visitor on the step they were on.
    if (old && resized && this.jump === null && this.here > 0 && this.here < STAGE.end) {
      this.hold = { s: this.here, until: performance.now() + 400 };
      this.keep();
    }
    this.painted = "";
    this.aim();
    this.paint();
  }

  // ---------- scrolling ----------

  /** Page position at which the section is pinned under the menu. */
  private zero() {
    const { size } = this.view!;
    return this.track!.getBoundingClientRect().top + window.scrollY - size.menu;
  }

  private keep() {
    window.scrollTo({ top: this.zero() + this.hold!.s * this.view!.size.rh, behavior: "instant" });
  }

  private aim = () => {
    if (!this.view || !this.track) return;
    // The page has a new width and the scene does not know it yet: show() follows.
    if (document.documentElement.clientWidth !== this.view.size.rw) return;
    if (this.jump !== null) {
      if (Math.abs(window.scrollY - this.jump) < 2) this.endJump();
      return;
    }
    const { size } = this.view;
    const s = clamp((size.menu - this.track.getBoundingClientRect().top) / size.rh, -1, STAGE.end);
    if (this.hold && performance.now() > this.hold.until) this.hold = null;
    if (this.hold && Math.abs(s - this.hold.s) > 0.004) return this.keep();
    this.here = s;
    this.listen(s > -1 && !this.calm.matches);
    this.to = this.calm.matches ? steppedScroll(s) : s;
    // Off screen there is nothing to play: be ready in the right state. The same goes for a page that opens in the middle.
    if (!this.settled || s <= -1) {
      this.settled = true;
      this.s = this.to;
      this.v = platformAt(this.to);
      this.x = this.to >= STAGE.open ? 1 : 0;
    }
    this.wake();
  };

  /** The wheel is only listened to from this section on, up to where Work lets go of the page: elsewhere scrolling stays entirely with the browser. */
  private listen(yes: boolean) {
    if (yes === this.listening) return;
    this.listening = yes;
    if (yes) window.addEventListener("wheel", this.onWheel, { passive: false });
    else window.removeEventListener("wheel", this.onWheel);
  }

  private onWheel = (e: WheelEvent) => {
    this.hurry = null;
    // Zooming, scrolling sideways, an open menu or project, or a swipe that the browser is already busy with.
    if (!this.view || this.jump !== null || e.defaultPrevented || !e.cancelable || document.body.hasAttribute("data-scroll-locked") || inRoom() || e.ctrlKey || e.shiftKey || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
    const { rh } = this.view.size;
    const y = window.scrollY;
    const start = this.zero();
    const end = start + (STAGE.end + WORK_STAY) * rh;
    const inside = e.deltaY > 0 ? y > start - 1 && y < end - 1 : y > start + 1 && y < end + 1;
    if (!inside) {
      this.wheel = null;
      return;
    }
    e.preventDefault();
    const by = e.deltaY * (e.deltaMode === 1 ? 40 : e.deltaMode === 2 ? rh : 1);
    const turned = this.wheel && (this.wheel.to - this.wheel.at) * by < 0;
    const from = this.wheel && !turned ? this.wheel.to : y;
    const ahead = WHEEL.ahead * rh;
    this.wheel = { at: this.wheel?.at ?? y, to: clamp(from + by, y - ahead * 2, y + ahead) };
    this.wake();
  };

  private onTouch = () => {
    this.hurry = null;
    this.wheel = null;
  };

  /** One frame of the wheel's movement. */
  private roll(seconds: number) {
    const { wheel } = this;
    if (!wheel) return;
    // Something else moved the page meanwhile, a key or the scroll bar: that wins.
    if (Math.abs(window.scrollY - wheel.at) > 3 || inRoom()) {
      this.wheel = null;
      return;
    }
    const left = wheel.to - wheel.at;
    const most = (left < 0 ? WHEEL.up : lightsComing() ? LIGHTS : WHEEL.down) * this.view!.size.rh * seconds;
    wheel.at = Math.abs(left) < 0.5 ? wheel.to : wheel.at + clamp(left * (1 - Math.exp(-seconds * 11)), -most, most);
    window.scrollTo({ top: wheel.at, behavior: "instant" });
    if (wheel.at === wheel.to) this.wheel = null;
  }

  private wake() {
    if (this.frame) return;
    this.last = 0;
    this.frame = requestAnimationFrame(this.tick);
  }

  private tick = (t: number) => {
    const passed = this.last ? (t - this.last) / 1000 : 0.016;
    this.last = t;
    const calm = this.calm.matches;
    const jumping = this.jump !== null;

    const moment = clamp(passed, 0.001, 0.05);
    this.roll(moment);

    // The build follows the scroll with a short glide, and never faster than one can watch. Far behind, it catches up.
    const gap = this.to - this.s;
    const hurry = this.hurry !== null;
    const most = hurry ? Infinity : moment * (gap > 0 ? Math.max(PLAY.down, gap * 0.8) : Math.max(PLAY.up, -gap * 3));
    if (!jumping) this.s = calm || Math.abs(gap) < 0.0006 ? this.to : this.s + clamp(gap * (1 - Math.exp(-moment * (hurry ? 14 : 10))), -most, most);
    if (hurry && this.s === this.to && Math.abs(this.to - this.hurry!) < 0.01) this.hurry = null;

    // The platforms and the folder run on their own clocks.
    const beat = clamp(passed, 0.001, 0.12);
    const goal = jumping ? this.v : platformAt(this.s);
    const far = goal - this.v;
    this.v = calm || Math.abs(far) < 0.0001 ? goal : this.v + Math.sign(far) * Math.min(Math.abs(far), (beat / CHANGE_SECONDS) * Math.max(1, Math.abs(far) * 1.2));
    const open = jumping ? (this.jumpOpens ? 1 : this.x) : this.to >= STAGE.open ? 1 : 0;
    const left = open - this.x;
    this.x = calm || Math.abs(left) < 0.0001 ? open : this.x + Math.sign(left) * Math.min(Math.abs(left), beat / FOLDER_SECONDS);

    if (!jumping) this.time(t);
    this.paint();
    const still = !this.wheel && (jumping || this.s === this.to) && this.v === goal && this.x === open;
    this.frame = still ? 0 : requestAnimationFrame(this.tick);
  };

  private time(t: number) {
    if (this.seconds !== null) return;
    const { s, v } = this;
    const step = s <= 0.004 ? -1 : v > 1.5 ? 5 : v > 0.5 ? 4 : s > STAGE.type ? 3 : s > STAGE.layout ? 2 : s > STAGE.raw ? 1 : 0;
    if (this.step === null) {
      if (step < 0) return;
      // Arrived in the middle: there is no build to time.
      if (step > 3) this.finish(0);
      this.step = step;
      this.stepStart = t;
      return;
    }
    if (step < 0) {
      this.step = null;
      this.lengths = [0, 0, 0, 0, 0, 0];
      return;
    }
    this.lengths[this.step] += t - this.stepStart;
    this.stepStart = t;
    this.step = step;
    if (v >= 2.55) this.finish(Math.max(1, Math.round(this.lengths.reduce((a, b) => a + b, 0) / 1000)));
  }

  private finish(seconds: number) {
    this.seconds = seconds;
    this.onFinish(seconds, this.lengths);
  }

  /** A menu link that goes past the section must not play it: no flashing colours, and the menu stays whole. */
  private onJump = (e: Event) => {
    if (!this.view || !this.track) return;
    const target = (e as CustomEvent<number>).detail;
    const from = window.scrollY;
    const start = this.zero();
    const top = start - this.view.size.rh;
    const bottom = start + STAGE.end * this.view.size.rh;
    if (Math.abs(target - from) < 2) return;
    const passes = Math.min(from, target) < bottom && Math.max(from, target) > start + STAGE.raw * this.view.size.rh;
    this.wheel = null;
    if (from > top && from < bottom && target > start - 2 && target < bottom) this.hurry = (target - start) / this.view.size.rh;
    else this.hurry = null;
    if (!passes || this.hurry !== null) return;
    this.stopReplay?.();
    this.jump = target;
    setRawMenu({ on: false, layout: 0, type: 0, colour: 0 });
    // On the way down the top of Work is shown instead of the show; a visitor who is watching sees it open. On the way up the screen stays as it is.
    this.jumpOpens = target >= bottom;
    if (this.jumpOpens && from <= top) this.x = 1;
    this.painted = "";
    this.paint();
    this.wake();
    window.addEventListener("scrollend", this.endJump);
    for (const kind of ["wheel", "touchstart", "keydown"]) window.addEventListener(kind, this.endJump, { passive: true });
    window.clearTimeout(this.jumpTimer);
    this.jumpTimer = window.setTimeout(this.endJump, 3000);
  };

  private endJump = () => {
    window.clearTimeout(this.jumpTimer);
    window.removeEventListener("scrollend", this.endJump);
    for (const kind of ["wheel", "touchstart", "keydown"]) window.removeEventListener(kind, this.endJump);
    if (this.jump === null) return;
    this.jump = null;
    this.settled = false;
    // What a jump skipped was not built by the visitor: their time starts again.
    this.step = null;
    this.lengths = [0, 0, 0, 0, 0, 0];
    this.painted = "";
    this.aim();
  };

  private glide(s: number, extra = 0) {
    if (!this.view || !this.track) return;
    this.stopReplay?.();
    this.wheel = null;
    this.hurry = s;
    window.scrollTo({ top: this.zero() + s * this.view.size.rh + extra, behavior: this.calm.matches ? "auto" : "smooth" });
  }

  goTo = (platform: number) => this.glide(STOPS[platform]);
  /** A card leads to its platform, once the page is built. */
  openCard = (platform: number) => {
    if (this.parts.get("stage")?.dataset.ready === "true") this.goTo(platform);
  };
  goToWork = () => this.glide(STAGE.end, 1);
  /** Which platform is on screen: 0 none yet, then web, mobile, desktop. */
  platform = () => platformAt(Math.max(0, this.s));

  /** Plays the whole build back by scrolling the page. Anything the visitor does stops it. With reduced motion it steps through the stages. */
  replay = () => {
    if (!this.view || !this.track || !this.pin) return;
    this.stopReplay?.();
    const { rh } = this.view.size;
    const start = this.zero();
    const calm = this.calm.matches;
    const marks = [0, BUILT, ...STOPS];
    const kinds = ["wheel", "touchstart", "pointerdown", "keydown"];
    let began = 0;
    let put: number | null = null;
    let frame = 0;
    const stop = () => {
      cancelAnimationFrame(frame);
      kinds.forEach((kind) => window.removeEventListener(kind, stop));
      this.stopReplay = null;
    };
    const run = (t: number) => {
      if (put !== null && Math.abs(window.scrollY - put) > 3) return stop();
      began = began || t;
      const i = Math.min(4, Math.floor((t - began) / 1400));
      const p = calm ? i / 4 : clamp((t - began - 500) / 12000);
      const top = Math.round(start + (calm ? marks[i] : STOPS[2] * p) * rh);
      if (top !== put) {
        window.scrollTo({ top, behavior: "auto" });
        put = window.scrollY;
      }
      if (p < 1) frame = requestAnimationFrame(run);
      else stop();
    };
    kinds.forEach((kind) => window.addEventListener(kind, stop, { passive: true }));
    this.pin.focus({ preventScroll: true });
    this.stopReplay = stop;
    frame = requestAnimationFrame(run);
  };

  // ---------- dragging the desktop window ----------

  grab = (e: React.PointerEvent<HTMLElement>) => {
    if (e.button) return;
    this.held = { x: e.clientX, y: e.clientY, dx: this.shift.x, dy: this.shift.y };
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  pull = (e: React.PointerEvent<HTMLElement>) => {
    if (!this.held || !this.view) return;
    const { Z } = this.view.dims;
    const { screen, sheet } = this.view.layouts.desktop;
    this.shift = {
      x: clamp(this.held.dx + (e.clientX - this.held.x) / Z, screen.x - sheet.x, screen.x + screen.w - sheet.w - sheet.x),
      y: clamp(this.held.dy + (e.clientY - this.held.y) / Z, screen.y - sheet.y, screen.y + screen.h - sheet.h - sheet.y),
    };
    this.painted = "";
    this.wake();
  };

  drop = () => {
    this.held = null;
  };

  // ---------- drawing ----------

  private set = (name: string, look: Look) => {
    const el = this.parts.get(name);
    if (!el) return;
    let was = this.written.get(el);
    if (!was) this.written.set(el, (was = {}));
    for (const key in look) {
      const value = look[key as keyof Look]!;
      if (was[key] === value) continue;
      was[key] = value;
      el.style[key as "transform"] = value;
    }
  };

  private mark(name: string, value: string) {
    const root = this.parts.get("stage");
    if (root && root.dataset[name] !== value) root.dataset[name] = value;
  }

  /** Swaps a picture for the version that moves, once, at the moment it is first seen. */
  private enliven(name: string, live: boolean) {
    const el = this.parts.get(name) as HTMLImageElement | undefined;
    if (!el) return;
    const src = (live ? el.dataset.live : el.dataset.still)!;
    if (el.src !== src) el.src = src;
  }

  private paint() {
    const { view, pin } = this;
    if (!view || !pin) return;
    const { s, v } = this;
    const jumping = this.jump !== null;
    const x = Math.max(this.x, jumping ? 0 : clamp((Math.max(s, this.to) - STAGE.open) / 0.3));
    const gone = !jumping && x === 1 && this.to >= STAGE.end;
    // The progress bar moves all the way through, also where the scene stands still. It is full when the folder opens.
    const done = num(clamp((this.calm.matches ? this.here : s) / STAGE.open));
    this.set("progressfill", { transform: view.dims.wide ? `scaleY(${done})` : `scaleX(${done})` });
    const key = [s < STAGE.pictures + 0.02 ? s : 9, v, x, gone, jumping].join("|");
    if (key === this.painted) return;
    this.painted = key;

    const { size, dims, layouts, ruler, visitor } = view;
    const { W, H, Z, extra } = dims;
    const { wide, plain, built, store, phone, desktop } = layouts;
    const full = H + extra;
    const { set } = this;

    // The build: layout, then type, then colour, then pictures.
    const pA = between(s, STAGE.raw, STAGE.layout);
    const pB = between(s, STAGE.layout - 0.05, STAGE.type);
    const pC = between(s, STAGE.type - 0.02, STAGE.colour);
    const pD = between(s, STAGE.colour - 0.04, STAGE.pictures);
    const turn = (delay: number, room = 0.5) => ease(clamp((pA - delay * room) / (1 - room)));

    // Every platform change has three beats: the old content leaves, the shared parts travel, the new content arrives.
    const h = [0, 1, 2].map((i) => snap(clamp((v - i - 0.14) / 0.66)));
    const shown = (i: number) => (v <= i ? clamp((v - i + 1 - 0.64) / 0.36) : 1 - clamp((v - i) / 0.2));
    const inWeb = shown(1);
    const inPhone = shown(2);
    const inDesktop = shown(3);
    const part = v % 1;
    const blink = part > 0 ? Math.max(1 - clamp(part / 0.14), clamp((part - 0.7) / 0.24)) : 1;
    const late = v < 1 ? clamp((v - 0.6) / 0.4) : 1;

    /** Where a shared part is now, on its way through the five screens. */
    const place = <T extends object>(get: (scene: Scene) => T, delay = 0): T => {
      if (v <= 0) return pA >= 1 ? get(built) : between2(get(plain), get(built), turn(delay));
      const from = v <= 1 ? built : v <= 2 ? store : phone;
      const next = v <= 1 ? store : v <= 2 ? phone : desktop;
      return between2(get(from), get(next), h[v <= 1 ? 0 : v <= 2 ? 1 : 2]);
    };

    // From the built page to the store, the end of the heading first drops to the second line and then slides under it.
    const across = snap(clamp((v - 0.36) / 0.44));
    const ownLine = built.words[5].y > built.words[3].y;
    const placeWord = <T extends Spot | Scene["field"]>(get: (scene: Scene) => T, i: number): T => {
      const spot = place(get, 0.95);
      if (!wide || i < 3 || v <= 0 || v >= 1) return spot;
      const lead = ownLine && i > 4 ? 5 : 3;
      const a = get(built);
      const b = get(store);
      const a0 = built.words[lead];
      const b0 = store.words[lead];
      const down = snap(!ownLine ? clamp((v - 0.14) / 0.4) : lead === 5 ? clamp((v - 0.14) / 0.26) : clamp((v - 0.3) / 0.36));
      return { ...spot, x: lerp(a0.x, b0.x, across) + lerp(a.x - a0.x, b.x - b0.x, h[0]), y: lerp(a0.y, b0.y, down) + lerp(a.y - a0.y, b.y - b0.y, h[0]) };
    };

    // ---- the room behind ----
    pin.style.backgroundColor = v <= 0 ? (pC >= 1 ? HONEY : "#ffffff") : tintAlong([SKY, INK], h[1]);
    // Scrolling back up covers the lit city again: its lights fade out instead of going out at once.
    if (!gone && pin.style.visibility === "hidden" && x === 1 && !this.calm.matches) pin.animate([{ opacity: 0 }, { opacity: 1 }], 260);
    pin.style.visibility = gone ? "hidden" : "visible";
    // Once Work has taken over, the menu stands on that section's night sky and not on paper.
    if (this.track && (this.track.dataset.navTone === "dark") !== gone) {
      this.track.dataset.navTone = gone ? "dark" : "light";
      window.dispatchEvent(new Event(NAV_TONE_EVENT));
    }
    set("scene", { visibility: x === 1 ? "hidden" : "visible" });
    set("paper", { transform: at(0, full * (1 - snap(clamp((v - 2) / 0.72)))), visibility: seen(v > 2) });
    this.mark("ready", String(pD >= 1 && v === 0));
    this.mark("lit", String(v === 3 && x === 0));
    this.mark("moving", String(v % 1 !== 0));

    // ---- the computer: the phone's body stretches into it, and the stand slides out from behind ----
    const body = between2(phone.sheet, desktop.computer, h[2]);
    const up = ease(clamp(inDesktop * 1.4));
    set("computer", { visibility: seen(h[2] > 0), transform: at(body.x, body.y), width: px(body.w), height: px(body.h), borderWidth: px(body.b), borderRadius: px(body.r) });
    set("stand", { visibility: seen(up > 0), transform: at(desktop.computer.x + desktop.computer.w / 2 - desktop.stand.w / 2, body.y + body.h - 1 - desktop.stand.h * 1.1 * (1 - up)) });
    set("taskbar", { transform: `translateY(${num((1 - up) * 100)}%)` });
    set("shortcuts", { opacity: num(inDesktop), visibility: seen(wide && inDesktop > 0) });
    set("window", { transform: at(this.shift.x * h[2], this.shift.y * h[2]) });

    // ---- the sheet: page, then browser, then phone, then app window ----
    const sheet = place((l) => l.sheet);
    const honey = place((l) => l.honey);
    set("sheet", {
      transform: at(sheet.x, sheet.y), width: px(sheet.w), height: px(sheet.h), borderWidth: px(sheet.b), borderRadius: px(sheet.r),
      backgroundColor: v <= 1 ? "#ffffff" : tint("#ffffff", PAPER, h[1]),
      boxShadow: h[0] > 0 ? `0 ${px(34 * h[0])} ${px(70 * h[0])} ${px(-26 * h[0])} rgba(4, 23, 42, ${num(0.7 * h[0])})` : "none",
    });
    set("night", { transform: `translateY(${num((1 - ease(clamp((v - 2.42) / 0.36))) * 100)}%)`, visibility: seen(v > 2.4) });

    // Colour floods out of the button.
    const heart = { x: built.button.x + built.button.w / 2, y: built.button.y + built.button.h / 2 };
    const reach = (Math.hypot(Math.max(heart.x, W - heart.x), Math.max(heart.y, full - heart.y)) + 120) * pC * pC * (3 - 2 * pC);
    const coloured = (cx: number, cy: number) => (pC >= 1 ? 1 : pC <= 0 ? 0 : clamp((reach - Math.hypot(cx - heart.x, cy - heart.y)) / 90));
    set("honey", {
      visibility: seen(pC > 0), transform: at(honey.x - sheet.x - sheet.b, honey.y - sheet.y - sheet.b), width: px(honey.w), height: px(honey.h), borderRadius: px(honey.r),
      clipPath: pC >= 1 ? "none" : `circle(${px(reach)} at ${px(heart.x)} ${px(heart.y)})`,
    });
    set("guides", { visibility: seen(pA > 0 && pC < 0.5), opacity: num(clamp(pA / 0.15) * (1 - clamp(pC / 0.5)) * 0.55), clipPath: `inset(0 0 ${num(100 - clamp(pA / 0.6) * 100)}% 0)` });

    // ---- the progress bar takes the colours of whatever is behind it: plain page, honey, blue, paper ----
    const track = progressBar(size, dims);
    const trackY = (track.y + track.h / 2 + size.menu) / Z;
    const onPaper = v > 2 ? clamp((trackY - full * (1 - snap(clamp((v - 2) / 0.72)))) / 40) : 0;
    const behind = coloured((track.x + track.w / 2) / Z, trackY) + h[0] + onPaper;
    set("progress", { opacity: num(1 - clamp(x / 0.2)) });
    set("progresstrack", { backgroundColor: tintAlong(["#000000", DEEP, PAPER, DEEP], behind) });
    set("progressfill", { backgroundColor: tintAlong(["#000000", DEEP, HONEY, EMBER], behind) });

    /** Draws a text: its first letters already have the new typeface, the rest still have the browser's. */
    const type = (name: string, text: string, spot: Spot, o: { colour: string; delay?: number; opacity?: number; whole?: boolean }) => {
      const opacity = o.opacity ?? 1;
      if (opacity < 0.01) return set(name, { visibility: "hidden" });
      const delay = (o.delay ?? 0) * 0.6;
      const n = o.whole ? (pB > delay + 0.2 ? text.length : 0) : Math.round(text.length * clamp((pB - delay) / 0.4));
      set(name, { visibility: "inherit", transform: `${at(spot.x, spot.y)} scale(${(spot.f / BASE).toFixed(5)})`, color: o.colour, opacity: num(opacity) });
      const el = this.parts.get(name);
      if (!el) return;
      const [fresh, old] = el.children;
      if (fresh.textContent !== text.slice(0, n)) fresh.textContent = text.slice(0, n);
      if (old.textContent !== text.slice(n)) old.textContent = text.slice(n);
    };

    // ---- the question ----
    const all = [...WORDS, visitor.name, visitor.mark];
    all.forEach((word, i) => {
      if (!word) return set(`word${i}`, { visibility: "hidden" });
      const q = placeWord((l) => l.words[i], i);
      type(`word${i}`, word, q, { delay: i / 9, whole: i === 5 && visitor.foreign, colour: tint("#000000", i >= 5 ? EMBER : DEEP, coloured(q.x + 60, q.y + 40)) });
    });
    const w5 = placeWord((l) => l.words[5], 5);
    const w6 = placeWord((l) => l.words[6], 6);
    const field = placeWord((l) => l.field, 5);
    const fieldColour = coloured(field.x + field.w / 2, field.y);
    set("field", { transform: at(field.x, field.y), width: px(field.w), height: px(field.h), borderRadius: px(field.h * 0.14 * fieldColour), backgroundColor: tint("#ffffff", PAPER, fieldColour), borderColor: tint("#767676", PAPER, fieldColour) });
    set("name", { transform: at(field.x, field.y), width: px(field.w), height: px(field.h) });
    const nameEnd = w5.x + lerp(ruler.arial(visitor.name), ruler.display(visitor.name), pB) * w5.f;
    const markEnd = w6.x + lerp(ruler.times(visitor.mark, true), ruler.display(visitor.mark), pB) * w6.f;
    set("caret", { transform: at(pA < 0.7 ? nameEnd + 2 : markEnd + w6.f * 0.02, field.y + field.h * 0.16), width: px(Math.max(1, w5.f * 0.045)), height: px(field.h * 0.68), backgroundColor: tint("#000000", DEEP, fieldColour) });

    // ---- the button ----
    const button = place((l) => l.button);
    const buttonOpacity = wide && v < 1 ? 1 : blink;
    const buttonColour = coloured(button.x + button.w / 2, button.y + button.h / 2);
    const label = "Get it built";
    const labelW = lerp(ruler.arial(label), ruler.sans(label), pB) * button.f;
    set("button", { transform: at(button.x, button.y), width: px(button.w), height: px(button.h), borderRadius: px(lerp(3, button.r, buttonColour)), borderColor: tint("#767676", EMBER, buttonColour), backgroundColor: tint("#efefef", EMBER, buttonColour), opacity: num(buttonOpacity) });
    type("label", label, { x: button.x + (button.w - labelW) / 2, y: button.y + (button.h - button.f) / 2, f: button.f }, { delay: 0.5, opacity: buttonOpacity, colour: tint("#000000", "#ffffff", buttonColour) });
    set("press", { transform: at(button.x, button.y), width: px(button.w), height: px(button.h), borderRadius: px(button.r) });

    // ---- the store's name becomes the app's name, then the window's title ----
    const role = ["Your store", "Your app", "Screen recorder"][clamp(Math.round(v - 1), 0, 2)];
    const roleShown = visitor.plain || v <= 1 ? 1 : clamp(Math.abs((v % 1 || 1) - 0.5) * 4 - 0.6);
    type("title", visitor.plain || role, place((l) => l.title), { whole: visitor.foreign, colour: v < 2.5 ? DEEP : PAPER, opacity: late * (v > 2 ? blink : roleShown) });
    const logo = place((l) => l.logo);
    set("logo", { transform: `${at(logo.x, logo.y)} scale(${num(logo.s / BASE)})`, opacity: num(late), visibility: seen(late > 0.01) });

    // ---- the search bar becomes the message bar, then the recorder's timeline ----
    const bar = place((l) => l.bar);
    const barOpacity = Math.min(late, blink);
    set("bar", { transform: at(bar.x, bar.y), width: px(bar.w), height: px(bar.h), borderRadius: px(bar.r), backgroundColor: tintAlong(["#eef1f4", "#ffffff", INK], h[1] + h[2]), opacity: num(barOpacity), visibility: seen(barOpacity > 0.01) });
    set("search", { opacity: num(inWeb), visibility: seen(inWeb > 0) });
    set("message", { opacity: num(inPhone), visibility: seen(inPhone > 0) });
    set("clips", { opacity: num(inDesktop), visibility: seen(inDesktop > 0) });

    this.paintStore(store, inWeb);
    this.paintPhone(phone, inPhone);
    this.paintRecorder(desktop, inDesktop);

    // ---- the plain page's list grows into outlines, takes its colour, then loads its pictures ----
    const leave = clamp(v / 0.2);
    set("cards", { visibility: seen(v < 0.2) });
    set("shortcutsToPlatforms", { visibility: seen(v < 0.05) });
    if (v < 0.2) {
      CARDS.forEach((card, i) => {
        // The bottom of the list leaves first, so nothing crosses on the way.
        const t = turn([0.93, 0.84, 0.74, 0.62, 0.32, 0.22, 0.08, 0][i], 0.68);
        const a = plain.cards[i];
        const b = built.cards[i];
        const q = between2(a, b, t);
        const pic = between2(a.picture, b.picture, t);
        const colour = coloured(q.x + q.w * 0.5, q.y + q.h * 0.5);
        const loaded = clamp((pD - i * 0.07) / 0.5);
        const outline = clamp(t * 3 - 2);
        const torn = px(lerp(a.torn, b.torn, t));
        const id = `card${i}`;
        set(id, {
          transform: at(q.x + [-1, 0, 1][card.platform] * 70 * leave, q.y + [30, 90, 0][card.platform] * leave), width: px(q.w), height: px(q.h), borderRadius: px(q.r),
          boxShadow: `inset 0 0 0 1px rgba(118, 118, 118, ${num(outline * (1 - colour))})`, opacity: num(1 - leave),
        });
        set(`${id}back`, { opacity: num(colour) });
        if (card.platform === 1) {
          set(`${id}glass`, { transform: at(q.b, q.b), width: px(q.w - q.b * 2), height: px(q.h - q.b * 2), borderRadius: px(q.r - q.b) });
          set(`${id}isle`, { transform: at(q.w * 0.35, q.b + q.w * 0.045), width: px(q.w * 0.3), height: px(q.w * 0.085) });
        } else set(`${id}chrome`, { height: px(q.chrome) });
        const round = Math.max(0, q.r - q.b);
        set(`${id}hole`, { visibility: seen(loaded < 1), transform: at(pic.x, pic.y), width: px(pic.w), height: px(pic.h), borderColor: `rgba(138, 138, 138, ${num(outline)})`, padding: px(4 * t) });
        set(`${id}torn`, { width: torn, height: torn });
        set(`${id}picture`, { visibility: seen(loaded > 0), transform: at(pic.x, pic.y), width: px(pic.w), height: px(pic.h), borderRadius: card.platform === 1 ? `0 0 ${px(round)} ${px(round)}` : "0", clipPath: loaded >= 1 ? "none" : `inset(0 0 ${num(100 - loaded * 100)}% 0)` });
        this.enliven(`${id}picture`, loaded >= 1);
        card.words.forEach((word, j) => type(`${id}word${j}`, word, between2(a.words[j], b.words[j], t), { delay: 0.12 + i * 0.1 + j * 0.04, colour: tint("#000000", card.ink, colour) }));
      });

      GROUPS.forEach((group, i) => {
        const t = turn([1, 0.42, 0.15][i], 0.68);
        const pill = between2(plain.groups[i].pill, built.groups[i].pill, t);
        const colour = coloured(pill.x + pill.w / 2, pill.y);
        const opacity = 1 - leave;
        const delay = 0.1 + i * 0.3;
        const w = lerp(ruler.times(group.name), ruler.sans(group.name), pB) * pill.f;
        set(`pill${i}`, { transform: at(pill.x, pill.y), width: px(pill.w), height: px(pill.h), opacity: num(colour * opacity) });
        type(`group${i}`, group.name, { x: pill.x + (pill.w - w) / 2, y: pill.y + (pill.h - pill.f) / 2, f: pill.f }, { delay, opacity, colour: tint(LINK, HONEY, colour) });
        type(`runsOn${i}`, group.runsOn, between2(plain.groups[i].runsOn, built.groups[i].runsOn, t), { delay: delay + 0.05, opacity, colour: tint("#000000", DEEP, colour) });
        set(`show${i}`, { transform: at(pill.x, pill.y), width: px(Math.max(pill.w, 40)), height: px(Math.max(pill.h, 18)) });
      });

      set("dots", { opacity: num(1 - clamp(pA / 0.15)), visibility: seen(pA < 0.15) });

      // The plain page's one line of text becomes the running commentary.
      const small = W < 360;
      const steps: [number, string, string][] = [
        [STAGE.raw, small ? "It isn't broken. It isn't built yet." : "It isn't broken. It isn't built yet. Keep scrolling.", ""],
        [STAGE.layout, "Adding layout.", "display: grid"],
        [STAGE.type, "Setting the type.", small ? "" : "font-family: 'Funnel Display'"],
        [STAGE.colour, "Adding colour.", "background: #f7b836"],
        [STAGE.pictures, "Loading pictures.", ""],
        [Infinity, "Built. Keep scrolling.", ""],
      ];
      const [, said, code] = steps.find(([until]) => s < until)!;
      const spot = pA > 0.5 ? built.log : plain.log;
      type("log", said + (code ? `   ${code}` : ""), spot, { opacity: Math.max(1 - clamp(pA / 0.12), clamp((pA - 0.84) / 0.16)) * (1 - clamp(v / 0.15)), colour: tint("#000000", DEEP, coloured(spot.x, spot.y)) });
    }

    // ---- each platform's headline: the old one leaves as a whole, the new one arrives as a whole ----
    [0, 1, 2].forEach((i) => {
      const o = v < 0.5 ? 0 : shown(i + 1);
      const slide = v <= i + 1 ? (1 - ease(o)) * (i === 0 || !wide ? -28 : 46) : (o - 1) * 30;
      set(`headline${i}`, { visibility: seen(o > 0.01), opacity: num(o), transform: at(0, slide) });
      if (i === 0) for (const n of [3, 5, 7]) this.enliven(`icon0-${n}`, o > 0.5);
      if (i === 1) for (const n of [2, 4]) this.enliven(`icon1-${n}`, o > 0.5);
      if (i === 2) this.enliven("icon2-3", o > 0.5);
    });

    // ---- the Projects folder opens, and what comes out of it is the next section ----
    const folder = { x: desktop.folder.x * Z, y: desktop.folder.y * Z - size.menu, s: desktop.folder.s * Z };
    const rise = ease(clamp(x / 0.2));
    const grow = ease(clamp((x - 0.14) / 0.86));
    const roomH = size.rh + size.extra - size.menu;
    const leaf = { x: lerp(folder.x + folder.s * 0.13, 0, grow), y: lerp(folder.y + folder.s * (0.3 - rise * 0.34), 0, grow), w: lerp(folder.s * 0.74, size.rw, grow), h: lerp(folder.s * 0.52, roomH, grow) };
    set("leaf", { visibility: x > 0 && !gone ? "visible" : "hidden", transform: at(leaf.x, leaf.y), width: px(leaf.w), height: px(leaf.h), borderRadius: px(lerp(4, 0, grow)), boxShadow: grow < 1 ? `0 20px 60px -10px rgba(4, 23, 42, ${num(0.6 * (1 - grow))})` : "none" });
    set("copy", { transform: `scale(${(leaf.w / size.rw).toFixed(5)})` });
    set("flap", { visibility: x > 0 && v > 2.95 && x < 0.34 ? "visible" : "hidden", transform: `${at(folder.x, folder.y)} scaleY(${num(1 - 0.3 * rise)})`, width: px(folder.s), height: px(folder.s), opacity: num(1 - clamp((x - 0.24) / 0.1)) });

    if (!jumping) setRawMenu({ on: s > -0.012 && pC < 1, layout: pA, type: pB, colour: pC });
  }

  private paintStore(store: Layouts["store"], u: number) {
    this.set("store", { visibility: seen(u > 0) });
    if (u <= 0) return;
    this.set("chrome", { transform: at(0, -(1 - u) * (store.chrome + 2)) });
    this.set("shophead", { opacity: num(u) });
    this.set("shelf", { opacity: num(clamp(u * 3)) });
    SHELF.forEach((_, i) => {
      const p = ease(clamp(u * 1.7 - i * 0.16));
      this.set(`item${i}`, { transform: at(0, (1 - p) * 60 * store.k), opacity: num(p) });
    });
  }

  private paintPhone(phone: Layouts["phone"], u: number) {
    this.set("chat", { visibility: seen(u > 0) });
    this.set("island", { transform: `scale(${num(ease(u))})`, visibility: seen(u > 0) });
    if (u <= 0) return;
    this.set("chathead", { opacity: num(u) });
    ["asked", "answered", "asks"].forEach((name, i) => {
      const p = ease(clamp(u * 1.9 - i * 0.3));
      this.set(name, { transform: at(0, (1 - p) * 30 * phone.k), opacity: num(p) });
    });
  }

  private paintRecorder(desktop: Layouts["desktop"], u: number) {
    this.set("recorder", { visibility: seen(u > 0) });
    if (u <= 0) return;
    const p = (i: number) => ease(clamp(u * 1.6 - i * 0.2));
    this.set("titlebar", { opacity: num(clamp(u * 2)) });
    this.set("done", { opacity: num(p(0)), transform: at(0, (1 - p(0)) * 24 * desktop.k) });
    for (const name of ["again", "stop", "timer"]) this.set(name, { opacity: num(p(1)) });
    for (let i = 0; i < 6; i++) this.set(`clip${i}`, { transform: `scaleX(${num(ease(clamp(u * 2.2 - i * 0.2)))})` });
  }
}
