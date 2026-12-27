import { crescent, disc, group, HUE, path, person, photo, phones, plotSign, rect, title, words } from "./draw";
import { chance, GROUND as G } from "./plan";

/** What the building's own signs say. */
type Signs = { name: string; sign: string };

const { paper, shade, stone, ink, dark, honey, amber, brick, brickDark, sky, skyDark, wine, wineDark, wood, woodDark } = HUE;
const NAVY = "#123f6b";

// ---- parts that every building is made of ----

const side = (x: number, y: number, w: number, d: number, fill: string) => path(`M${x + w} ${y}l${d} ${d / 2}V${G}h${-d}z`, fill);
const tower = (x: number, y: number, w: number, fill: string, dim: string, d = 20) => side(x, y, w, d, dim) + rect(x, y, w, G - y, fill);
const block = (x: number, y: number, w: number, h: number, fill: string, dim: string, d: number) => path(`M${x + w} ${y}l${d} ${d / 2}v${h}h${-d}z`, dim) + rect(x, y, w, h, fill);
/** The edge on top of a roof: y is where the wall starts. */
const edge = (x: number, y: number, w: number, h: number, fill: string, dim: string, d = 20) =>
  path(`M${x + w + 6} ${y - h}l${d} ${d / 2}v${h}l${-d} ${-d / 2}z`, dim) + rect(x - 6, y - h, w + 12, h, fill);

/**
 * A grid of windows. All that are on are one shape, all that are off another, and a third shape lies ready to switch the dark ones on:
 * three shapes instead of hundreds keep the city quick to draw.
 */
export const lights = (x: number, y: number, across: number, down: number, w: number, h: number, stepX: number, stepY: number, on: string, off: string, seed = 1, share = 0.55, switches = true) => {
  let lit = "";
  let unlit = "";
  for (let j = 0; j < down; j++)
    for (let i = 0; i < across; i++) {
      const pane = `M${+(x + i * stepX).toFixed(1)} ${+(y + j * stepY).toFixed(1)}h${w}v${h}h${-w}z`;
      if (chance(i, j, seed) < share) lit += pane;
      else unlit += pane;
    }
  return path(lit, on) + path(unlit, off) + (switches && unlit ? path(unlit, on, 'class="ct-more"') : "");
};

/** The product in its window. The room's picture starts from this rectangle, so it is marked. */
const phoneWindow = (id: string, middle: number, bottom: number, h: number) => {
  const { box, w, art } = phones(id, true);
  const wide = (w * h) / 276;
  const place = `x="${+(middle - wide / 2).toFixed(2)}" y="${bottom - h}" width="${+wide.toFixed(2)}" height="${h}"`;
  return `<g data-window><rect ${place} fill="none"/><svg ${place} viewBox="${box}">${art}</svg></g>`;
};
const screenWindow = (x: number, y: number, w: number, h: number, file: string) =>
  `<image data-window x="${x}" y="${y}" width="${w}" height="${h}" preserveAspectRatio="xMidYMin slice" href="${photo(file, true)}"/>`;

// ---- the back row ----

const skip2beat = ({ name, sign }: Signs) => {
  const [x, w, c] = [274, 172, 360];
  const plates = [[-76, 15, 42], [-88, 10, 27], [61, 15, 42], [78, 10, 27]].map(([d, a, b]) => rect(c + d, 153 - b / 2, a, b, honey, 4)).join("");
  return (
    person(c - 8, 198, 40, paper) + group("ct-lift", rect(c - 62, 150, 124, 6, shade) + plates) +
    tower(x, 206, w, brick, brickDark) + edge(x, 206, w, 9, brickDark, "#7a1b07") + title(c, 247, 33, name, paper) + words(c, 269, sign, paper) +
    rect(c - 56, 280, 112, 192, honey) + phoneWindow("skip2beat", c, 468, 182) +
    lights(x + 9, 284, 1, 8, 10, 15, 1, 24, honey, brickDark, 3) + lights(x + w - 19, 284, 1, 8, 10, 15, 1, 24, honey, brickDark, 5) + lights(x + 12, 490, 6, 12, 14, 14, 26.5, 24, honey, brickDark, 7)
  );
};

const kroolo = ({ name, sign }: Signs) => {
  const [x, w, c, off] = [470, 172, 556, "#b97f0e"];
  return (
    rect(c - 1.5, 60, 3, 44, shade) + disc(c, 60, 4, brick) + block(502, 104, 108, 32, honey, amber, 18) + lights(511, 112, 6, 1, 9, 14, 16.2, 1, paper, amber, 2, 0.7) + edge(502, 104, 108, 6, paper, shade, 18) +
    tower(x, 134, w, honey, amber) + edge(x, 134, w, 9, paper, shade) + title(c, 181, 43, name, ink) + words(c, 204, sign, ink) +
    rect(c - 60, 214, 120, 236, ink) + phoneWindow("kroolo", c, 446, 228) +
    lights(x + 8, 218, 1, 10, 12, 15, 1, 24, paper, off, 4) + lights(x + w - 20, 218, 1, 10, 12, 15, 1, 24, paper, off, 9) + lights(x + 12, 470, 6, 12, 14, 14, 26.5, 24, paper, off, 6)
  );
};

const nexgen = ({ name, sign }: Signs) => {
  const [x, w, c] = [662, 286, 805];
  const dish = path("M868 34a30 30 0 0 0 43 40z", paper) + path("M879 59a30 30 0 0 0 32 15l-14-13z", shade) + disc(903, 44, 4.5, honey);
  return (
    rect(c - 2.5, 4, 5, 44, shade) + disc(c, 5, 4.5, honey) + path(`M${c - 14} 48l8-20h12l8 20z`, shade) +
    block(760, 48, 90, 30, brick, brickDark, 16) + lights(768, 55, 6, 1, 8, 14, 13, 1, honey, brickDark, 8, 0.8) + edge(760, 50, 90, 5, honey, amber, 16) +
    rect(891, 62, 5, 20, paper) + group("ct-dish", dish) +
    block(706, 80, 198, 32, brick, brickDark, 18) + lights(715, 88, 12, 1, 9, 15, 15.6, 1, honey, brickDark, 4, 0.6) + edge(706, 80, 198, 6, honey, amber, 18) +
    tower(x, 112, w, brick, brickDark, 22) + edge(x, 112, w, 9, honey, amber, 22) + title(c, 156, 35, name, paper) + words(c, 180, sign, paper) +
    rect(c - 133, 192, 266, 170, honey) + screenWindow(c - 128, 197, 256, 160, "nexgen-a") + lights(x + 14, 376, 10, 16, 16, 14, 26.8, 24, honey, brickDark, 5)
  );
};

const health = ({ name, sign }: Signs) => {
  const [x, w, c] = [974, 174, 1061];
  const last = name.lastIndexOf(" ");
  return (
    group("ct-cross", rect(c - 11, 146, 22, 56, brick) + rect(c - 28, 163, 56, 22, brick)) + tower(x, 212, w, paper, shade, 13) + edge(x, 212, w, 10, brick, brickDark, 13) +
    title(c, 249, 33, name.slice(0, last), ink) + title(c, 280, 33, name.slice(last + 1), ink) + words(c, 302, sign, ink) +
    rect(c - 55, 312, 110, 196, honey) + phoneWindow("health", c, 504, 186) +
    lights(x + 9, 316, 1, 8, 12, 15, 1, 24, honey, sky, 4) + lights(x + w - 21, 316, 1, 8, 12, 15, 1, 24, honey, sky, 2) + lights(x + 12, 524, 6, 10, 14, 14, 27, 24, honey, sky, 3)
  );
};

const chirpbyte = ({ name, sign }: Signs) => {
  const [x, w, c] = [1172, 174, 1259];
  const bubble =
    path("M-84-104h168q14 0 14 14v50q0 14-14 14h-104l-30 26v-26h-34q-14 0-14-14v-50q0-14 14-14z", paper) + [-36, 0, 36].map((d) => disc(d, -65, 9, brick, 'class="ct-dot"')).join("");
  return (
    `<g transform="translate(${c} 141) scale(.68)">${bubble}</g>` +
    tower(x, 150, w, sky, skyDark) + edge(x, 150, w, 9, paper, shade) + title(c, 190, 33, name, paper) + words(c, 213, sign, paper) +
    rect(c - 64, 224, 128, 256, honey) + phoneWindow("chirpbyte", c, 476, 248) +
    lights(x + 6, 230, 1, 10, 11, 15, 1, 25, honey, NAVY, 4) + lights(x + w - 17, 230, 1, 10, 11, 15, 1, 25, honey, NAVY, 7) + lights(x + 12, 500, 6, 11, 14, 14, 27, 24, honey, NAVY, 9)
  );
};

const frameo = ({ name, sign }: Signs) => {
  const [x, w, c] = [1366, 214, 1473];
  // The corners of a capture frame close in on the picture.
  const corner = (a: number, b: number, h: number, v: number, which: string) => path(`M${a} ${b + 22 * v}v${-22 * v}h${22 * h}`, "none", `class="ct-corner ${which}" stroke="${brick}" stroke-width="6"`);
  return (
    block(1430, 172, 86, 34, shade, stone, 14) + rect(1384, 186, 32, 20, brick, 4) + tower(x, 204, w, paper, shade) + edge(x, 204, w, 8, shade, stone) +
    title(c - 6, 249, 42, name, ink) + disc(x + w - 26, 236, 8, brick, 'class="ct-rec"') + words(c, 272, sign, ink) +
    rect(x + 12, 286, w - 24, 126, ink) + screenWindow(x + 16, 290, w - 32, 117.75, "frameo-a") +
    corner(x + 5, 279, 1, 1, "ct-tl") + corner(x + w - 5, 279, -1, 1, "ct-tr") + corner(x + 5, 419, 1, -1, "ct-bl") + corner(x + w - 5, 419, -1, -1, "ct-br") +
    lights(x + 14, 436, 7, 14, 16, 14, 28.4, 24, honey, "#d6ccb6", 6, 0.22)
  );
};

// ---- the front row ----

const saleem = ({ name, sign }: Signs) => {
  const c = 206;
  const dome =
    path("M-104 0q-22-46 12-84q34-34 92-64q58 30 92 64q34 38 12 84z", sky) + path("M92-84q34 38 12 84h-40q26-50-16-108q28 12 44 24z", skyDark) + rect(-1.5, -178, 3, 32, honey) + group("ct-moon", crescent(-2, -200, 1));
  return (
    rect(22, 444, 30, G - 444, shade) + rect(46, 444, 6, G - 444, stone) + rect(16, 496, 42, 8, honey) + path("M22 444q0-22 15-36q15 14 15 36z", sky) + rect(35.8, 396, 2.4, 14, honey) + group("ct-moon", crescent(36, 382, 0.5)) +
    rect(31, 456, 12, 24, honey, 6) + [540, 620, 700].map((y) => rect(31, y, 12, 26, dark, 6)).join("") +
    `<g transform="translate(${c} 462) scale(.72)">${dome}</g>` + rect(c - 86, 458, 172, 12, honey) +
    side(56, 470, 300, 16, stone) + rect(56, 470, 300, 310, paper) + title(c, 501, 27, name, ink) + words(c, 523, sign, ink) +
    path("M82 780V604C82 560 158 556 206 534C254 556 330 560 330 604V780z", honey) + phoneWindow("saleem", c, 773, 204)
  );
};

const tfc = ({ name, sign }: Signs) => {
  const [x, w, c] = [372, 322, 533];
  const hand = (which: string, inside: string) => group(`ct-hand ${which}`, inside, `style="transform-origin:${c}px 486px"`);
  return (
    rect(456, 424, 3, 60, paper) + group("ct-flag", path("M459 425h36l-8 10.5l8 10.5h-36z", brick)) + path(`M360 506L${c} 446L706 506z`, paper) + path(`M${c} 446L706 506h-44z`, shade) +
    disc(c, 486, 15, ink) + disc(c, 486, 11.5, paper) + hand("ct-hours", rect(c - 0.8, 485, 7.5, 2.2, ink)) + hand("ct-minutes", rect(c - 1, 476.5, 2, 10, ink)) +
    side(x, 512, w, 14, NAVY) + rect(x, 512, w, G - 512, sky) + rect(x - 10, 504, w + 20, 9, shade) + title(c, 549, 40, name, paper) + words(c, 572, sign, paper) +
    rect(c - 148, 583, 296, 186, honey) + screenWindow(c - 143, 588, 286, 176, "tfc-a") + rect(x, 583, 9, 186, paper) + rect(x + w - 9, 583, 9, 186, paper) + rect(x - 6, 769, w + 12, 11, shade)
  );
};

const acelive = ({ name, sign }: Signs) => {
  const [x, w, c] = [716, 170, 801];
  // The bulbs run in two groups that blink in turn: every moving part is a layer of its own, so there are two and not twenty-two.
  const bulbs = (odd: number) => Array.from({ length: 11 }, (_, i) => disc(+(714 + i * 17.4).toFixed(1), i % 2 === odd ? 501 : 559, 3.2, paper)).join("");
  const queue = [[-58, paper], [-34, honey], [-9, sky], [17, paper], [41, honey]] as const;
  return (
    side(x, 560, w, 14, wineDark) + rect(x, 560, w, G - 560, wine) + path("M896 494l12 6v66h-12z", amber) + rect(706, 494, 190, 72, honey) + title(c, 533, 33, name, ink) + words(c, 551, sign, ink, 17) +
    rect(c - 71, 576, 142, 172, honey) + screenWindow(c - 67, 580, 134, 164, "acelive-m") + rect(c - 71, 748, 142, 32, wineDark) + queue.map(([d, fill], i) => person(c + d, G, 27 + (i % 2) * 3, fill)).join("") +
    group("ct-bulbs", bulbs(0)) + group("ct-bulbs ct-odd", bulbs(1))
  );
};

const alsalaam = ({ name, sign }: Signs) => {
  const [x, w, c] = [908, 240, 1028];
  const tank = `<g transform="translate(934 511) scale(.6)">${path("M-15-18h3v18h-3zM12-18h3v18h-3zM-1.5-18h3v18h-3zM-21-50L0-68L21-50z", stone)}${rect(-18, -50, 36, 34, shade)}${rect(-18, -38, 36, 3, stone)}</g>`;
  const stripe = 228 / 7;
  const awning = Array.from({ length: 7 }, (_, i) => path(`M${+(c - 114 + stripe * i).toFixed(2)} 585h${stripe.toFixed(2)}v10a${(stripe / 2).toFixed(2)} ${(stripe / 2).toFixed(2)} 0 0 1 ${(-stripe).toFixed(2)} 0z`, i % 2 ? paper : honey)).join("");
  const handle = (at: number, y: number, fill: string) => rect(at, y, 12, 9, "none", 3, `stroke="${fill}" stroke-width="3"`);
  return (
    tank + side(x, 520, w, 16, brickDark) + rect(x, 520, w, G - 520, brick) + edge(x, 520, w, 9, honey, amber, 16) + title(c, 553, 29, name, paper) + words(c, 575, sign, paper) +
    rect(c - 112, 592, 224, 142, honey) + screenWindow(c - 107, 597, 214, 133, "alsalaam-a") + awning + rect(x + 16, 744, 50, G - 744, brickDark) + person(990, G, 34, paper) +
    rect(1024, 752, 32, 28, honey, 4) + handle(1034, 745, honey) + rect(1064, 744, 24, 36, paper, 4) + handle(1070, 737, paper) + rect(1096, 756, 34, 24, sky, 4)
  );
};

const primax = ({ name, sign }: Signs) => {
  const [x, w, c] = [1172, 164, 1254];
  return (
    path(`M1164 558L${c} 520L1344 558z`, amber) + side(x, 558, w, 14, amber) + rect(x, 558, w, G - 558, honey) + title(c, 585, 25, name, ink) + words(c, 604, sign, ink, 17) +
    rect(c - 64, 613, 128, 154, ink) + screenWindow(c - 60, 617, 120, 146, "primax-m") + rect(1338, 752, 26, 28, wood, 0, 'class="ct-box"') + rect(1341, 728, 21, 24, woodDark, 0, 'class="ct-box"')
  );
};

const yours = ({ name, sign }: Signs) => {
  const lattice = Array.from({ length: 9 }, (_, i) => path(`M1574 ${470 + i * 34}l9-17v4l-9 17z`, brickDark)).join("");
  const fence = Array.from({ length: 12 }, (_, i) => path(`M${1374 + i * 19} ${G}v-44l8-8l8 8v44z`, i % 2 ? sky : skyDark)).join("");
  const board = `<g data-window><svg x="1401" y="492" width="160" height="136.4" viewBox="0 0 176 150">${plotSign(name, sign)}</svg></g>`;
  return (
    rect(1574, 440, 9, G - 440, brick) + lattice + rect(1384, 440, 214, 8, brick) + path("M1574 440l4.5-24l4.5 24z", brick) + rect(1586, 448, 13, 18, ink) +
    group("ct-sway", rect(1420, 446, 2.5, 48, ink) + rect(1540, 446, 2.5, 48, ink) + board) +
    `<ellipse cx="1470" cy="${G}" rx="74" ry="26" fill="${HUE.earth}"/>` + person(1500, G - 14, 58, paper) + path("M1500 711q0-12 11.4-12t11.4 12z", honey) + rect(1496, 710, 31, 3.5, honey) + fence
  );
};

export const BUILDINGS: Record<string, (signs: Signs) => string> = { skip2beat, kroolo, nexgen, health, chirpbyte, frameo, saleem, tfc, acelive, alsalaam, primax, yours };
