import { after, placeOf, type Place } from "./places";
import { isBack, PLOTS, WIDTH, type Plot } from "./plan";

type Building = Place & { plot: Plot; middle: number; el: HTMLButtonElement };

const MOVE = "cubic-bezier(0.62, 0.02, 0.18, 1)";
const ARRIVE = "cubic-bezier(0.2, 0.8, 0.2, 1)";
/** How long the way through the window takes, in milliseconds. Out again is one and a half times as fast. */
const INSIDE = 980;
/** How far each layer moves with the mouse, in pixels: near things more than far things. */
const BACK = 12;
const FRONT = 19;

const wait = (ms: number) => new Promise((done) => window.setTimeout(done, ms));
const mouse = window.matchMedia("(hover: hover)");
const calm = window.matchMedia("(prefers-reduced-motion: reduce)");

/**
 * Runs the city. React puts it on the page once; from then on this class writes classes and styles itself,
 * so nothing renders while the visitor looks around.
 */
export class Engine {
  private section!: HTMLElement;
  private view!: HTMLElement;
  private cam!: HTMLElement;
  private scene!: HTMLElement;
  /** The layer over the whole page that holds the rooms. */
  private house!: HTMLElement;
  private rooms!: (ids: string[]) => void;

  private all: Building[] = [];
  /** The night over the street, and the two searchlights. */
  private shades: Element[] = [];
  private lit: Building | null = null;
  private inside: Building | null = null;
  private ready = "";
  private leaving: Promise<void> | null = null;
  private walking: Promise<void> | null = null;
  /** The entry in the browser history that belongs to the open room. */
  private mark = "";
  /** The way in, while it plays and as long as the visitor is in the room. The first one is only a clock: see shots(). */
  private run: Animation[] = [];
  private zoom: ((p: number) => void) | null = null;
  /** The travel agency's plane. */
  private flight: Animation | null = null;

  private drawn = false;
  private landed = false;
  private power = false;
  private seen = false;
  private timers: number[] = [];
  private offTimer = 0;
  private darkTimer = 0;
  private readyTimer = 0;

  private aimAt = 0;
  private aimed = 0;
  private frame = 0;
  private swiped = false;

  /** Starts everything and returns how to stop it. */
  start(section: HTMLElement, house: HTMLElement, rooms: (ids: string[]) => void) {
    const find = <T extends Element>(name: string) => section.querySelector<T & HTMLElement>(name)!;
    this.section = section;
    this.house = house;
    this.rooms = rooms;
    this.view = find(".ct-view");
    this.cam = find(".ct-cam");
    this.scene = find(".ct-scene");
    this.all = [...section.querySelectorAll<HTMLButtonElement>(".ct-b")].map((el) => {
      const plot = PLOTS[el.dataset.id!];
      return { ...placeOf(el.dataset.id!), plot, el, middle: plot.box[0] + plot.box[2] / 2 };
    });

    this.shades = [...section.querySelectorAll(".ct-night, .ct-beam")];

    const stop = new AbortController();
    const { signal } = stop;
    const { view } = this;
    view.addEventListener("pointermove", this.onMove, { signal });
    view.addEventListener("pointerleave", this.onOut, { signal });
    view.addEventListener("click", this.onClick, { signal });
    view.addEventListener("scroll", this.onSwipe, { signal, passive: true });
    view.addEventListener("focusin", this.onFocus, { signal });
    // While swiping, the building in the middle stays lit: somebody may be on the way to the button below it.
    view.addEventListener("focusout", () => this.inside || this.swipes() || this.light(null), { signal });
    find(".ct-enter").addEventListener("click", () => this.lit && this.enter(this.lit), { signal });
    // On the document: a click on the wall takes the keyboard focus out of the room.
    document.addEventListener("keydown", this.onKey, { signal });
    window.addEventListener("popstate", this.onHistory, { signal });
    window.addEventListener("resize", this.watchLanding, { signal });
    window.addEventListener("scroll", this.onPageScroll, { signal, passive: true });
    window.addEventListener("scroll", this.fill, { signal, passive: true });

    const near = new IntersectionObserver(([e]) => {
      this.seen = e.isIntersecting;
      section.classList.toggle("is-live", this.seen);
      this.fill();
    });
    near.observe(section);
    this.watchLanding();

    return () => {
      stop.abort();
      near.disconnect();
      this.landing?.disconnect();
      this.timers.forEach(window.clearTimeout);
      for (const t of [this.offTimer, this.darkTimer, this.readyTimer, this.passing]) window.clearTimeout(t);
      cancelAnimationFrame(this.frame);
      this.frame = 0;
      this.stopRun();
      this.lock(false);
    };
  }

  /** Every drawing is on the page: the lights may come on. */
  done() {
    this.drawn = true;
    this.flight = this.section.querySelector(".ct-plane")!.getAnimations()[0] ?? null;
    this.lightsOn();
  }

  // ---------- the power ----------

  private landing: IntersectionObserver | null = null;
  /**
   * The last screen of Services lies over this section until its top reaches the menu, and shows the same city without power.
   * So the lights wait for that moment, and go out again once the city is covered.
   */
  private watchLanding = () => {
    this.landing?.disconnect();
    const menu = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--menu"));
    this.landing = new IntersectionObserver(
      ([e]) => {
        this.landed = e.isIntersecting;
        window.clearTimeout(this.offTimer);
        if (this.landed) this.lightsOn();
        else this.offTimer = window.setTimeout(this.lightsOff, 600);
      },
      { rootMargin: `100000px 0px ${Math.round(menu + 2 - window.innerHeight)}px 0px` },
    );
    this.landing.observe(this.section);
  };

  /** The progress line: how much of the stretch is behind the visitor on which the city stands still. */
  private fill = () => {
    if (!this.seen) return;
    const stay = this.section.nextElementSibling!.getBoundingClientRect();
    const done = (this.section.getBoundingClientRect().bottom - stay.top) / stay.height;
    this.section.querySelector<HTMLElement>(".ct-progress div")!.style.transform = `scaleX(${Math.min(1, Math.max(0, done || 0)).toFixed(4)})`;
  };

  private lightsOn() {
    if (!this.drawn || !this.landed || this.power) return;
    this.power = true;
    const { dataset } = this.section;
    // Somebody who prefers less motion, or who is already past the city, finds it lit.
    const atOnce = calm.matches || !this.seen;
    dataset.power = atOnce ? "on" : "coming";
    const inOrder = [...this.all].sort((a, b) => a.middle - b.middle);
    inOrder.forEach((b, i) => {
      if (atOnce) b.el.classList.add("is-on");
      else this.timers.push(window.setTimeout(() => b.el.classList.add("is-on"), 260 + i * 95));
    });
    if (!atOnce) this.timers.push(window.setTimeout(() => (dataset.power = "on"), 260 + inOrder.length * 95 + 600));
  }

  private lightsOff = () => {
    if (!this.power || this.landed || this.inside) return;
    this.power = false;
    this.timers.splice(0).forEach(window.clearTimeout);
    this.light(null);
    delete this.section.dataset.power;
    this.all.forEach((b) => b.el.classList.remove("is-on"));
    this.aimAt = this.aimed = 0;
    this.lean();
  };

  // ---------- one building lights up, the rest go dark ----------

  private light(b: Building | null) {
    window.clearTimeout(this.darkTimer);
    if (b === this.lit) return;
    // The first one lit darkens all the others. After that only the two that change are touched.
    if (!b || !this.lit) {
      for (const x of this.all) x.el.classList.toggle("is-dark", !!b);
      this.shades.forEach((el) => el.classList.toggle("is-seen", !!b));
    } else this.lit.el.classList.add("is-dark");
    this.lit?.el.classList.remove("is-lit");
    this.lit = b;
    const bar = this.section.querySelector(".ct-bar")!;
    bar.classList.toggle("is-told", !!b);
    this.flight?.updatePlaybackRate(b?.id === "alsalaam" ? 4 : 1);
    if (!b) return;
    b.el.classList.remove("is-dark");
    b.el.classList.add("is-lit");
    const [name, line, role] = bar.querySelector(".ct-told")!.children;
    name.textContent = b.title;
    line.textContent = b.line;
    role.textContent = b.role;
    bar.querySelector(".ct-enter")!.setAttribute("aria-label", `Go inside ${b.title}`);
    const [x, y, w] = b.plot.hit[0];
    const c = x + w / 2;
    this.section.querySelectorAll(".ct-beam path").forEach((beam, i) => {
      const s = i ? 1 : -1;
      beam.setAttribute("d", `M${c - s * w * 0.3} ${y + 60}L${c + s * 170} -900h${s * 190}L${c + s * w * 0.3} ${y + 60}z`);
    });
    this.soon(b);
  }

  /** Whoever rests on a building may go in: have its room ready. Every movement starts the wait again, so a passing mouse builds nothing. */
  private soon(b: Building) {
    window.clearTimeout(this.readyTimer);
    if (this.ready !== b.id) this.readyTimer = window.setTimeout(() => this.prepare(b), 90);
  }

  private prepare(b: Building) {
    if (this.inside && this.inside !== b) return;
    if (this.ready === b.id) return;
    this.ready = b.id;
    this.rooms([b.id]);
    // Pictures are decoded before anybody sees them, so the first frame of the way in does not wait for them.
    this.pictures(b).forEach((img) => img.decode().catch(() => undefined));
  }

  private room = (b: Building) => this.house.querySelector<HTMLElement>(`[data-room="${b.id}"]`)!;
  private pictures = (b: Building) => [...this.room(b).querySelectorAll<HTMLImageElement>(".ct-main > img:first-child, .ct-extra")];

  /** Which building is under this point of the screen, the front row first. */
  private find(x: number, y: number) {
    const box = this.scene.getBoundingClientRect();
    const u = box.width / WIDTH;
    let found: Building | null = null;
    for (const b of this.all) {
      if (found && found.plot.z > b.plot.z) continue;
      const X = (x - box.x + this.aimed * (isBack(b.plot) ? BACK : FRONT)) / u;
      const Y = (y - box.y) / u;
      if (b.plot.hit.some(([a, c, w, h]) => X >= a && X <= a + w && Y >= c && Y <= c + h)) found = b;
    }
    return found;
  }

  private passing = 0;
  private mouse: { x: number; y: number } | null = null;
  /** While the page scrolls the lights stay as they are: changing twelve buildings under a moving page costs frames. */
  private onPageScroll = () => {
    if (!this.power || this.inside || (!this.seen && !this.lit)) return;
    window.clearTimeout(this.passing);
    this.passing = window.setTimeout(() => {
      this.passing = 0;
      if (this.inside || this.swiped || (!this.lit && !this.mouse)) return;
      const b = this.mouse && this.seen ? this.find(this.mouse.x, this.mouse.y) : null;
      this.view.toggleAttribute("data-hot", !!b);
      if (b || !this.lit?.el.matches(":focus-visible")) this.light(b);
    }, 140);
  };

  private onMove = (e: PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    this.mouse = { x: e.clientX, y: e.clientY };
    if (this.inside || !this.power || this.passing) return;
    const b = this.find(e.clientX, e.clientY);
    this.view.toggleAttribute("data-hot", !!b);
    if (b) {
      this.light(b);
      this.soon(b);
    } else this.goDark();
    if (calm.matches || this.section.dataset.power !== "on") return;
    this.aimAt = (e.clientX / window.innerWidth - 0.5) * 2;
    if (!this.frame) this.frame = requestAnimationFrame(this.glide);
  };

  private onOut = () => {
    this.mouse = null;
    if (!this.inside && !this.passing) this.goDark();
  };

  /** Between two buildings the lights stay as they are for a moment, so the city does not flash. */
  private goDark() {
    window.clearTimeout(this.darkTimer);
    if (this.lit) this.darkTimer = window.setTimeout(() => this.light(null), 220);
  }

  private onClick = (e: MouseEvent) => {
    const button = (e.target as Element).closest<HTMLElement>(".ct-b");
    const b = button ? this.all.find((x) => x.el === button) : this.find(e.clientX, e.clientY);
    if (b && this.power) this.enter(b);
  };

  private onFocus = (e: FocusEvent) => {
    const b = this.all.find((x) => x.el === e.target);
    if (!b || this.inside || !b.el.matches(":focus-visible")) return;
    this.light(b);
    this.centre(b);
  };

  /** Near things move more than far things. */
  private glide = () => {
    this.frame = 0;
    if (this.inside) return;
    this.aimed += (this.aimAt - this.aimed) * 0.09;
    this.lean();
    if (Math.abs(this.aimAt - this.aimed) > 0.01) this.frame = requestAnimationFrame(this.glide);
  };

  private lean() {
    this.section.querySelectorAll<HTMLElement>("[data-depth]").forEach((el) => (el.style.translate = this.aimed ? `${(-this.aimed * +el.dataset.depth!).toFixed(2)}px 0` : ""));
  }

  // ---------- phones: the city swipes sideways ----------

  private swipes = () => this.scene.offsetWidth > this.view.clientWidth + 4;

  private centre(b: Building) {
    if (this.swipes()) this.view.scrollTo({ left: (b.middle * this.scene.offsetWidth) / WIDTH - this.view.clientWidth / 2, behavior: "instant" });
  }

  /**
   * The building in the middle of the swipe is the lit one. At the two ends "the middle" moves outwards, so the first and last get their turn.
   * A small building stands almost exactly before a tall one, so its turn comes a little earlier and that of the tall one a little later.
   */
  private onSwipe = () => {
    const { view } = this;
    if (!this.swipes() || this.inside || !this.power || (!this.swiped && view.scrollLeft < 12)) return;
    this.swiped = true;
    const p = view.scrollLeft / (view.scrollWidth - view.clientWidth);
    const x = ((view.scrollLeft + view.clientWidth * (0.12 + 0.76 * p)) * WIDTH) / this.scene.offsetWidth;
    const far = (b: Building) => Math.abs(b.middle + (isBack(b.plot) ? 35 : -35) - x);
    this.light(this.all.reduce((a, b) => (far(b) < far(a) ? b : a)));
  };

  // ---------- going inside ----------

  /** The page behind stays where it is and is out of reach. The site hides its scroll bar, so nothing moves sideways. */
  private lock(yes: boolean) {
    document.documentElement.classList.toggle("ct-locked", yes);
    const app = document.getElementById("root");
    if (yes) app?.setAttribute("aria-hidden", "true");
    else app?.removeAttribute("aria-hidden");
    this.house.toggleAttribute("data-open", yes);
  }

  /** The street and the picture move by the same numbers, so the window stays around the picture all the way in. */
  private shots(b: Building, room: HTMLElement): Animation[] {
    const one = (name: string) => room.querySelector<HTMLElement>(name);
    const main = one(".ct-main")!;
    const C = this.cam.getBoundingClientRect();
    const W = b.el.querySelector("[data-window]")!.getBoundingClientRect();
    const M = main.getBoundingClientRect();
    const S = M.width / W.width;
    // The zoom is written frame by frame against a clock. As a CSS animation, Chrome would first draw the whole city again
    // at its largest size, and the visitor would wait for that after every click.
    const [cx, cy] = [M.x - C.x - S * (W.x - C.x), M.y - C.y - S * (W.y - C.y)];
    const [mx, my] = [W.x - M.x, W.y - M.y];
    this.zoom = (p) => {
      this.cam.style.transform = `translate(${cx * p}px, ${cy * p}px) scale(${1 + (S - 1) * p})`;
      main.style.transform = `translate(${mx * (1 - p)}px, ${my * (1 - p)}px) scale(${1 / S + (1 - 1 / S) * p})`;
    };
    const clock = this.cam.animate([], { duration: INSIDE, easing: MOVE, fill: "both" });
    const soft = (el: Element | null, keys: Keyframe[], delay: number, duration: number) => el?.animate(keys, { duration, delay: INSIDE * delay, easing: ARRIVE, fill: "both" });
    const up: Keyframe[] = [{ opacity: 0, transform: "translateY(26px)" }, { opacity: 1, transform: "none" }];
    return [
      clock,
      one(".ct-wall")!.animate([{ opacity: 0 }, { opacity: 1 }], { duration: INSIDE * 0.42, delay: INSIDE * 0.4, fill: "both", easing: "linear" }),
      soft(one(".ct-floor"), [{ transform: "translateY(100%)" }, { transform: "none" }], 0.5, 520),
      soft(one(".ct-things"), [{ transform: "translateY(170%)" }, { transform: "none" }], 0.6, 620),
      soft(one(".ct-hang"), [{ transform: "translateY(-100%) rotate(9deg)" }, { transform: "none" }], 0.62, 700),
      ...[...one(".ct-story")!.children].map((el, i) => soft(el, up, 0.66 + i * 0.056, 460)),
      soft(one(".ct-choice, .ct-extra"), up, 0.8, 380),
      soft(one(".ct-leave"), [{ opacity: 0 }, { opacity: 1 }], 0.72, 300),
      soft(one(".ct-next"), up, 0.86, 380),
    ].filter((a): a is Animation => !!a);
  }

  /** Moves the zoom and waits until every part has arrived. Asked frame by frame, because Chrome does not always settle .finished after reverse(). */
  private settled() {
    const { run } = this;
    const from = performance.now();
    return new Promise<void>((done) => {
      const look = () => {
        if (run !== this.run) return done();
        this.follow();
        if (run.every((a) => a.playState !== "running") || performance.now() - from > 2600) done();
        else requestAnimationFrame(look);
      };
      look();
    });
  }

  private follow() {
    this.zoom?.(this.run[0].effect!.getComputedTiming().progress ?? 0);
  }

  private stopRun() {
    this.run.forEach((a) => a.cancel());
    this.run = [];
    this.zoom = null;
    this.cam.style.transform = "";
  }

  private async enter(b: Building) {
    if (this.inside) return;
    window.clearTimeout(this.readyTimer);
    this.light(b);
    this.inside = b;
    const W = b.el.querySelector("[data-window]")!.getBoundingClientRect();
    if (W.left < 0 || W.right > window.innerWidth) this.centre(b);
    this.prepare(b);
    const room = this.room(b);
    this.lock(true);
    this.mark = `room-${performance.now()}`;
    // Going back in the history would also move the page back to where that entry began.
    window.history.scrollRestoration = "manual";
    window.history.pushState({ ...window.history.state, city: this.mark }, "");
    // Not loaded yet? The street's small copy is behind it, so nobody has to wait for long.
    await Promise.race([Promise.all(this.pictures(b).map((img) => img.decode().catch(() => undefined))), wait(220)]);
    if (this.inside !== b || this.leaving) return;
    room.dataset.shown = "";
    this.section.classList.add("is-away");
    room.querySelector<HTMLElement>(".ct-leave")!.focus({ preventScroll: true });
    if (calm.matches) {
      room.animate([{ opacity: 0 }, { opacity: 1 }], 160);
      return;
    }
    this.run = this.shots(b, room);
    await this.settled();
  }

  /** The Back button of the browser or the phone leaves the room, not the site. */
  private onHistory = () => {
    if (this.inside && window.history.state?.city !== this.mark) void this.leave();
  };

  /** Whoever leaves in another way takes the entry of the room out of the history again. */
  private forget() {
    if (window.history.state?.city !== this.mark) return Promise.resolve();
    const gone = new Promise<void>((done) => window.addEventListener("popstate", () => done(), { once: true }));
    window.history.back();
    return Promise.race([gone, wait(400)]);
  }

  /** Back out through the window. Somebody on the way to the contact form leaves by the door: the room just fades. */
  leave = (byDoor = false) => (this.leaving ??= this.goOut(byDoor).finally(() => (this.leaving = null)));

  private async goOut(byDoor: boolean) {
    await this.walking;
    const b = this.inside;
    if (!b) return;
    const forgotten = this.forget();
    const room = this.room(b);
    if (calm.matches || byDoor) {
      await Promise.race([room.animate([{ opacity: 1 }, { opacity: 0 }], { duration: byDoor ? 220 : 140, fill: "forwards" }).finished.catch(() => undefined), wait(400)]);
    } else if (room.dataset.shown !== undefined) {
      room.scrollTo({ top: 0 });
      room.querySelector<HTMLElement>('.ct-choice button:first-child[aria-pressed="false"]')?.click();
      if (this.run.every((a) => a.playState !== "running")) {
        this.stopRun();
        room.querySelector<HTMLElement>(".ct-main")!.style.transform = "";
        this.run = this.shots(b, room);
        this.run.forEach((a) => a.finish());
      }
      this.run.forEach((a) => {
        a.updatePlaybackRate(1.5);
        a.reverse();
      });
      await this.settled();
    }
    await forgotten;
    window.history.scrollRestoration = "auto";
    this.lock(false);
    this.rooms([]);
    this.say("");
    this.ready = "";
    this.stopRun();
    this.section.classList.remove("is-away");
    this.inside = null;
    b.el.focus({ preventScroll: true });
    if (!mouse.matches) this.prepare(b);
    if (!this.landed) this.offTimer = window.setTimeout(this.lightsOff, 600);
  }

  /** Next door. The city behind moves on too, so that "Back" leaves through the right window. */
  walk = () => {
    const from = this.inside;
    if (from && !this.leaving) this.walking ??= this.goNext(from).finally(() => (this.walking = null));
  };

  private async goNext(from: Building) {
    const id = after(from.id).id;
    const to = this.all.find((b) => b.id === id)!;
    this.rooms([from.id, to.id]);
    const [a, b] = [this.room(from), this.room(to)];
    this.run.forEach((x) => x.finish());
    this.inside = to;
    this.ready = to.id;
    this.light(to);
    window.clearTimeout(this.readyTimer);
    this.centre(to);
    await Promise.race([Promise.all(this.pictures(to).map((img) => img.decode().catch(() => undefined))), wait(220)]);
    b.dataset.shown = "";
    if (!calm.matches) {
      const slide: KeyframeAnimationOptions = { duration: 680, easing: "cubic-bezier(0.7, 0, 0.2, 1)", fill: "both" };
      const pair = [a.animate([{ transform: "none" }, { transform: "translateX(-100%)" }], slide), b.animate([{ transform: "translateX(100%)" }, { transform: "none" }], slide)];
      await Promise.race([Promise.all(pair.map((x) => x.finished)).catch(() => undefined), wait(1200)]);
      pair[1].cancel();
    }
    this.stopRun();
    this.rooms([to.id]);
    b.querySelector<HTMLElement>(".ct-next")!.focus({ preventScroll: true });
    this.say(`${to.title}. ${to.line}`);
  }

  /** For screen readers: the focus goes from one "Next" button to the other, which says nothing about the room in between. */
  private say(text: string) {
    this.house.querySelector("[role=status]")!.textContent = text;
  }

  /** Escape leaves, and Tab stays in the room. */
  private onKey = (e: KeyboardEvent) => {
    if (!this.inside) return;
    if (e.key === "Escape") {
      e.preventDefault();
      void this.leave();
    }
    if (e.key !== "Tab") return;
    const stops = [...this.room(this.inside).querySelectorAll<HTMLElement>("button, a[href]")];
    const at = stops.indexOf(document.activeElement as HTMLElement);
    const next = e.shiftKey ? (at <= 0 ? stops.length - 1 : null) : at === stops.length - 1 || at < 0 ? 0 : null;
    if (next === null) return;
    e.preventDefault();
    stops[next].focus();
  };
}
