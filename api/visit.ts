// Tells the owner about a visit through a Discord webhook. The page does not wait for the answer.

const BODY_LIMIT = 1024;
const DISCORD_TIMEOUT_MS = 5000;
const LONGEST_WAIT_SECONDS = 5;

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

/** Posts the message, with one more try if Discord is busy. */
async function send(hook: string, host: string, content: string) {
  const post = () =>
    fetch(`${hook}?wait=true`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "User-Agent": `DiscordBot (https://${host}, 1.0)` },
      body: JSON.stringify({ content, allowed_mentions: { parse: [] } }),
      signal: AbortSignal.timeout(DISCORD_TIMEOUT_MS),
    });
  let res = await post();
  const wait = Number(res.headers.get("retry-after")) || 1;
  if ((res.status === 429 || res.status >= 500) && wait <= LONGEST_WAIT_SECONDS) {
    await new Promise((resolve) => setTimeout(resolve, wait * 1000));
    res = await post();
  }
  if (!res.ok) console.error("Visit alert: Discord answered", res.status);
  return res.ok;
}

export async function POST(request: Request) {
  const { headers } = request;
  const host = headers.get("host") ?? "";
  if (headers.get("origin") !== `https://${host}`) return new Response(null, { status: 403 });
  const body = await request.text();
  if (body.length > BODY_LIMIT) return new Response(null, { status: 413 });

  const agent = headers.get("user-agent") ?? "";
  const hook = process.env.DISCORD_WEBHOOK_URL?.trim();
  if (!hook || !agent || BOT.test(agent)) return new Response(null, { status: 204 });

  const content = [
    // As code, because Discord turns parts of an IPv6 address such as :100: into emoji.
    `${placeOf(headers)} | \`${headers.get("x-real-ip") ?? "unknown IP"}\``,
    `${timeNow()} (Pakistan time)`,
    `${nameIn(SYSTEMS, agent)}, ${nameIn(BROWSERS, agent)} | from ${sourceOf(body)}`,
  ].join("\n");
  // Only the name of an error is logged: its message can hold the secret webhook URL.
  const sent = await send(hook, host, content).catch((error) => {
    console.error("Visit alert:", error.name);
    return false;
  });
  // Anything but a success makes the page try again on the next load.
  return new Response(null, { status: sent ? 204 : 502 });
}
