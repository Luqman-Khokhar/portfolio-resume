/**
 * The city is drawn as SVG text. Its pictures never change, so React puts each one on the page once, as it is,
 * and nothing has to be compared again while the visitor looks around.
 */
export const HUE = {
  paper: "#f6f2ea",
  shade: "#e4dccb",
  stone: "#c9bfa8",
  ink: "#08335e",
  deep: "#042039",
  dark: "#0b2947",
  black: "#0b0d10",
  honey: "#f7b836",
  amber: "#dc9c17",
  brick: "#c42f10",
  brickDark: "#9b230a",
  sky: "#1f5f9b",
  skyDark: "#184d80",
  post: "#134a80",
  wine: "#5a1420",
  wineDark: "#3f0d16",
  wood: "#a8651f",
  woodDark: "#8a4a1c",
  woodLight: "#c98a35",
  earth: "#6b3f1d",
} as const;

export const escape = (text: string) => text.replace(/&/g, "&amp;").replace(/</g, "&lt;");

export const rect = (x: number, y: number, w: number, h: number, fill: string, r = 0, more = "") =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}"${r ? ` rx="${r}"` : ""}${more && ` ${more}`}/>`;
export const path = (d: string, fill: string, more = "") => `<path d="${d}" fill="${fill}"${more && ` ${more}`}/>`;
export const disc = (x: number, y: number, r: number, fill: string, more = "") => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"${more && ` ${more}`}/>`;
export const group = (name: string, inside: string, more = "") => `<g class="${name}"${more && ` ${more}`}>${inside}</g>`;

/** A name on a building, and the small words under it. */
export const title = (x: number, y: number, size: number, text: string, fill: string) => `<text x="${x}" y="${y}" font-size="${size}" fill="${fill}">${escape(text)}</text>`;
export const words = (x: number, y: number, text: string, fill: string, size = 18) => `<text class="ct-words" x="${x}" y="${y}" fill="${fill}" style="--s:${size}">${escape(text)}</text>`;

export const picture = (box: string, inside: string, more = "") => `<svg viewBox="${box}" aria-hidden="true"${more && ` ${more}`}>${inside}</svg>`;

export const BODY = "M1 36q0-19 10-19t10 19l-2 20h-6l-2-14-2 14H3z";
/** Somebody standing on the ground at x, so many units tall. */
export const person = (x: number, ground: number, height: number, fill: string) =>
  `<g transform="translate(${x} ${ground - height}) scale(${+(height / 56).toFixed(4)})">${disc(11, 8, 7, fill)}${path(BODY, fill)}</g>`;

export const pot = (x: number, ground: number, s: number, fill: string, leaf: string = HUE.sky) =>
  path(`M${x - 20 * s} ${ground - 36 * s}h${40 * s}l${-6 * s} ${36 * s}h${-28 * s}z`, fill) +
  [[-34, -70], [-16, -96], [8, -100], [30, -74]]
    .map(([a, b]) => path(`M${x} ${ground - 36 * s}q${a * s * 0.2} ${b * s * 0.6} ${a * s} ${b * s}q${(a > 0 ? -14 : 14) * s} ${30 * s} ${-a * s} ${-b * s}z`, leaf))
    .join("");

export const crescent = (x: number, y: number, s: number) => path(`M${x} ${y}a${13 * s} ${13 * s} 0 1 0 ${12 * s} ${18 * s}a${10 * s} ${10 * s} 0 1 1 ${-12 * s} ${-18 * s}z`, HUE.honey);

/** The tracker's car, with the pin that shows where it is. */
export const TRACKED_CAR =
  path("M71 48q-17-17-17-29a17 17 0 0 1 34 0q0 12-17 29z", HUE.ink) +
  disc(71, 19, 6.5, HUE.paper) +
  path("M1 92V74q2-8 14-9l16-2q14-20 26-20h34q14 0 26 21l16 4q8 2 8 10v14z", HUE.paper) +
  path("M40 62q10-13 18-13h8v13zM72 49h16q10 0 18 14H72z", HUE.deep) +
  path("M1 76h9v7H1z", HUE.honey) +
  path("M132 76h9v7h-9z", HUE.brick) +
  [33, 111].map((x) => disc(x, 93, 13, HUE.black) + disc(x, 93, 6, HUE.shade) + rect(x - 1.5, 81, 3, 24, HUE.black)).join("");

// ---- the products' own screens ----

/** Phone screens cut out of the store pictures: the picture's size, then the part that is the screen. */
const SCREENS = {
  saleem1: { file: "saleem-p", size: [1170, 1281], cut: "25 51 534 1174" },
  saleem2: { file: "saleem-p", size: [1170, 1281], cut: "611 51 534 1174" },
  kroolo: { file: "kroolo-p", size: [330, 635], cut: "50 32 270 593" },
  health: { file: "health-p", size: [450, 865], cut: "50 35 380 821" },
  chirpbyte: { file: "chirpbyte-p", size: [560, 1076], cut: "48 50 462 1008" },
  skip2beat: { file: "skip2beat-p", size: [450, 865], cut: "49 35 368 822" },
} as const;
export type Screen = keyof typeof SCREENS;

/** Small copies hang in the street, the full pictures in the rooms. */
export const photo = (file: string, street = false) => `/Projects/city/${street ? "street/" : ""}${file}.webp`;

/** One phone, 276 units tall, standing at x. */
const phone = (x: number, screen: Screen, street: boolean) => {
  const { file, size, cut } = SCREENS[screen];
  const h = 263.86;
  const w = 120.03;
  const id = `ct-cut-${screen}${street ? "-street" : ""}`;
  const place = `x="${x - w / 2}" y="-269.93" width="${w}" height="${h}"`;
  return (
    rect(x - w / 2 - 6.07, -276, w + 12.14, 276, HUE.black, 20.7) +
    `<clipPath id="${id}"><rect ${place} rx="15.5"/></clipPath><g clip-path="url(#${id})"><svg ${place} viewBox="${cut}" preserveAspectRatio="none"><image href="${photo(file, street)}" width="${size[0]}" height="${size[1]}"/></svg></g>`
  );
};

/** What stands in a phone app's window: one phone, or two for Saleem. */
export const phones = (id: string, street: boolean) =>
  id === "saleem" ? { box: "-144 -276 288 276", w: 288, art: phone(-76, "saleem1", street) + phone(76, "saleem2", street) } : { box: "-67 -276 134 276", w: 134, art: phone(0, id as Screen, street) };

/** The sign on the empty plot. */
export const plotSign = (name: string, sign: string) => {
  const [first, second] = name.split(" ");
  return rect(0, 0, 176, 150, HUE.honey) + title(88, 56, 38, first, HUE.ink) + title(88, 96, 38, second, HUE.ink) + words(88, 129, sign, HUE.ink);
};
