import { pageNow } from "./page";

/** Holds the day of the last alert, or "off" in the owner's own browsers. */
const KEY = "lk-visit";
// The hero has arrived by then.
const WAIT_MS = 1000;
// After this long without a sign of the visitor, the page is probably just left open.
const IDLE_MS = 60_000;
/** Where on the screen a section has to be to count as the one being looked at. The same as in the menu. */
const LOOK_AT = 0.45;

/** Opening the site with ?alerts=off stops the alerts from this browser for good, ?alerts=on brings them back. */
function followFlag() {
  const url = new URL(window.location.href);
  const flag = url.searchParams.get("alerts");
  if (flag !== "off" && flag !== "on") return;
  try {
    if (flag === "off") window.localStorage.setItem(KEY, "off");
    else window.localStorage.removeItem(KEY);
    // Gone from the address bar means that it worked.
    url.searchParams.delete("alerts");
    window.history.replaceState(window.history.state, "", url);
  } catch {
    /* no storage: the flag stays in the address bar */
  }
}
// As the script loads, so that it counts even if the tab is closed right away.
followFlag();

/** True once a day per browser. */
function firstToday() {
  const today = new Date().toDateString();
  try {
    const last = window.localStorage.getItem(KEY);
    if (last === "off" || last === today) return false;
    window.localStorage.setItem(KEY, today);
  } catch {
    /* no storage: every load counts as a visit */
  }
  return true;
}

const forgetToday = () => {
  try {
    window.localStorage.removeItem(KEY);
  } catch {
    /* no storage: nothing to forget */
  }
};

const tell = (method: string, what: object) =>
  fetch("/api/visit", {
    method,
    keepalive: true,
    priority: "low",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(what),
  });

/** Counts the seconds on each section for as long as the page is open, and sends them whenever the visitor leaves it or looks at another tab. */
function countSections(id: string) {
  const seconds: Record<string, number> = {};
  let news = false;
  let y = -1;
  let lastSign = 0;
  const sign = () => {
    lastSign = performance.now();
  };
  for (const type of ["pointermove", "pointerdown", "wheel", "keydown"]) window.addEventListener(type, sign, { passive: true });

  window.setInterval(() => {
    if (document.visibilityState === "hidden") return;
    // Seen here once a second, so that scrolling itself has nothing extra to do.
    if (window.scrollY !== y) {
      y = window.scrollY;
      sign();
    }
    if (performance.now() - lastSign > IDLE_MS) return;
    const look = y + window.innerHeight * LOOK_AT;
    let section = "home";
    for (const { el, top } of pageNow().sections) if (el.id && top <= look) section = el.id;
    seconds[section] = (seconds[section] ?? 0) + 1;
    news = true;
  }, 1000);

  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState !== "hidden" || !news) return;
    news = false;
    tell("PATCH", { id, seconds }).catch(() => undefined);
  });
}

/** Tells api/visit.ts, which sends the owner a message. If that fails, the next load tries again. */
function report() {
  if (navigator.webdriver || !firstToday()) return;
  tell("POST", { referrer: document.referrer.slice(0, 200) })
    .then(async (res) => {
      if (!res.ok) forgetToday();
      // Without a message there is nothing to add the sections to.
      else if (res.status === 200) countSections((await res.json()).id);
    })
    .catch(forgetToday);
}

/** Reports the visit shortly after the page is ready, and in a background tab only once the visitor looks at it. */
export function reportVisit() {
  let timer = 0;
  const start = () => {
    timer = window.setTimeout(report, WAIT_MS);
  };
  if (document.visibilityState === "visible") start();
  else document.addEventListener("visibilitychange", start, { once: true });
  return () => {
    window.clearTimeout(timer);
    document.removeEventListener("visibilitychange", start);
  };
}
