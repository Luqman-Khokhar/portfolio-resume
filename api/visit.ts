// Tells the owner about a visit through a Discord webhook, and later adds how long the visitor stayed to the same message.

const BODY_LIMIT = 1024;
const DISCORD_TIMEOUT_MS = 5000;
const LONGEST_WAIT_SECONDS = 5;
const LONGEST_STAY_SECONDS = 86400;

// The ids of the sections on the page, and what the owner calls them.
const SECTIONS = {
  home: "Hero",
  about: "About",
  services: "Services",
  projects: "Work",
  experience: "Experience",
  skills: "Stack",
  process: "Process",
  contact: "Contact",
};
const MOST_SHOWN = 3;

// Most bots never run the script that calls this. The lookbehind keeps Cubot phones off the list.
const BOT = /(?<!cu)bot|crawl|spider|headless|lighthouse|pagespeed|inspectiontool|googleother|screenshot|gtmetrix|ptst/i;
// The order matters in both lists: Android also says Linux, and most browsers also say Chrome or Safari.
const SYSTEMS: [RegExp, string][] = [
  [/iPhone|iPad/, "iOS"],
  [/Android/, "Android"],
  [/Windows/, "Windows"],
  [/Mac OS X/, "macOS"],
  [/Linux|CrOS/, "Linux"],
];
const BROWSERS: [RegExp, string][] = [
  [/LinkedInApp/, "LinkedIn app"],
  [/Instagram/, "Instagram app"],
  [/FBA[NV]/, "Facebook app"],
  [/Edg/, "Edge"],
  [/OP[RT]\//, "Opera"],
  [/SamsungBrowser/, "Samsung Internet"],
  [/Firefox|FxiOS/, "Firefox"],
  [/Chrome|CriOS/, "Chrome"],
  [/Safari/, "Safari"],
];
const nameIn = (list: [RegExp, string][], agent: string) => list.find(([test]) => test.test(agent))?.[1] ?? "unknown";

/** Text from outside, short and with nothing in it that Discord would format or link. */
const plain = (text: string) => text.replace(/\s+/g, " ").slice(0, 80).replace(/[\\*_~|<>[\]()#`:@]/g, "\\$&");

/** Vercel guesses the place from the IP address and sends it along with every request. */
function placeOf(headers: Headers) {
  let city = headers.get("x-vercel-ip-city") || "Unknown city";
  try {
    city = decodeURIComponent(city);
  } catch {
    /* not encoded after all: keep it as it came */
  }
  const code = headers.get("x-vercel-ip-country") ?? "";
  if (!/^[A-Z]{2}$/.test(code)) return plain(city);
  const flag = String.fromCodePoint(...[...code].map((letter) => 0x1f1a5 + letter.charCodeAt(0)));
  return `${flag} ${plain(city)}, ${new Intl.DisplayNames(["en"], { type: "region" }).of(code)} (approx.)`;
}

function sourceOf(body: string) {
  try {
    return plain(new URL(JSON.parse(body).referrer).hostname.replace(/^www\./, ""));
  } catch {
    return "a direct link";
  }
}

const timeNow = () => new Date().toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short", hour12: true, timeZone: "Asia/Karachi" });

const timeOf = (seconds: number) => (seconds < 60 ? `${seconds}s` : `${Math.floor(seconds / 60)}m ${seconds % 60}s`);

const webhook = () => process.env.DISCORD_WEBHOOK_URL?.trim();
const empty = (status: number) => new Response(null, { status });

/** What the page sent, or null if it did not come from the site itself or is far too long. */
async function bodyOf(request: Request) {
  if (request.headers.get("origin") !== `https://${request.headers.get("host")}`) return null;
  const body = await request.text();
  return body.length > BODY_LIMIT ? null : body;
}

/** Calls Discord, with one more try if it is busy. Gives the message it answers with, or null if that failed. */
async function discord(method: string, url: string, host: string | null, message: object): Promise<{ id: string } | null> {
  const call = () =>
    fetch(url, {
      method,
      headers: { "Content-Type": "application/json", "User-Agent": `DiscordBot (https://${host}, 1.0)` },
      body: JSON.stringify(message),
      signal: AbortSignal.timeout(DISCORD_TIMEOUT_MS),
    });
  try {
    let res = await call();
    const wait = Number(res.headers.get("retry-after")) || 1;
    if ((res.status === 429 || res.status >= 500) && wait <= LONGEST_WAIT_SECONDS) {
      await new Promise((resolve) => setTimeout(resolve, wait * 1000));
      res = await call();
    }
    if (res.ok) return await res.json();
    console.error("Visit alert: Discord answered", res.status);
  } catch (error) {
    // Only the name: the message of an error can hold the secret webhook URL.
    console.error("Visit alert:", (error as Error).name);
  }
  return null;
}

/** A visit begins. Answers with the id of the message, which the page needs for PATCH. */
export async function POST(request: Request) {
  const { headers } = request;
  const body = await bodyOf(request);
  if (body === null) return empty(403);

  const agent = headers.get("user-agent") ?? "";
  const hook = webhook();
  if (!hook || !agent || BOT.test(agent)) return empty(204);

  const content = [
    // As code, because Discord turns parts of an IPv6 address such as :100: into emoji.
    `${placeOf(headers)} | \`${headers.get("x-real-ip") ?? "unknown IP"}\``,
    `${timeNow()} (Pakistan time)`,
    `${nameIn(SYSTEMS, agent)}, ${nameIn(BROWSERS, agent)} | from ${sourceOf(body)}`,
  ].join("\n");
  const sent = await discord("POST", `${hook}?wait=true`, headers.get("host"), { content, allowed_mentions: { parse: [] } });
  // Anything but a success makes the page try again on the next load.
  return sent ? Response.json({ id: sent.id }) : empty(502);
}

/** The visitor leaves, or looks at another tab: puts the seconds spent on each section below the message, in place of what was there. */
export async function PATCH(request: Request) {
  const body = await bodyOf(request);
  if (body === null) return empty(403);
  let visit: { id?: unknown; seconds?: Record<string, unknown> } | null = null;
  try {
    visit = JSON.parse(body);
  } catch {
    /* turned away below */
  }
  const id = typeof visit?.id === "string" ? visit.id : "";
  const stays = Object.entries(SECTIONS)
    .map(([section, name]) => {
      const seconds = visit?.seconds?.[section];
      return { name, seconds: typeof seconds === "number" ? Math.round(seconds) : 0 };
    })
    .filter(({ seconds }) => seconds > 0 && seconds <= LONGEST_STAY_SECONDS)
    .sort((a, b) => b.seconds - a.seconds);
  if (!/^\d{17,20}$/.test(id) || !stays.length) return empty(400);

  const hook = webhook();
  if (!hook) return empty(204);
  const total = stays.reduce((sum, { seconds }) => sum + seconds, 0);
  const most = stays.slice(0, MOST_SHOWN).map(({ name, seconds }) => `${name} ${timeOf(seconds)}`);
  // An embed, because Discord then leaves the text of the message as it is.
  const embeds = [{ description: `Stayed ${timeOf(total)}, most on: ${most.join(", ")}` }];
  return empty((await discord("PATCH", `${hook}/messages/${id}`, request.headers.get("host"), { embeds })) ? 204 : 502);
}
