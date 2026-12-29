/** Holds the day of the last alert, or "off" in the owner's own browsers. */
const KEY = "lk-visit";
// The hero has arrived by then.
const WAIT_MS = 1000;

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

/** Tells api/visit.ts, which sends the owner a message. If that fails, the next load tries again. */
function report() {
  if (navigator.webdriver || !firstToday()) return;
  fetch("/api/visit", {
    method: "POST",
    keepalive: true,
    priority: "low",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ referrer: document.referrer.slice(0, 200) }),
  }).then((res) => {
    if (!res.ok) forgetToday();
  }, forgetToday);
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
