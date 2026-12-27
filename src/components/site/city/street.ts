import { lights } from "./buildings";
import { BODY, disc, HUE, path, picture, rect, TRACKED_CAR } from "./draw";
import { chance, FAR, farShape, GROUND, LAYER, LOWS, MIDS, slabs, STARS } from "./plan";

const { paper, shade, ink, deep, honey, brick, sky, black } = HUE;
const LAMP = "#a57a24";
const BLUE_LAMP = "#3d638a";
const WINDOW = "#c08f2f";

const layer = (inside: string) => `<svg viewBox="${LAYER}" preserveAspectRatio="none" aria-hidden="true">${inside}</svg>`;

/** The skyline at the back: one flat shape with a few lights in it. */
export const farTown = () => {
  let warm = "";
  let cold = "";
  FAR.forEach(([x, y, w], i) => {
    for (let j = 0; j < 9; j++) {
      if (chance(i, j, 8) >= 0.62) continue;
      const pane = `M${x + 8 + Math.floor(chance(i, j, 2) * ((w - 18) / 11)) * 11} ${y + 14 + j * 22}h5v8h-5z`;
      if (chance(i, j, 6) < 0.5) warm += pane;
      else cold += pane;
    }
  });
  const needle = [0, 1, 2, 3, 4, 5].map((j) => `M${164 + (j % 3) * 18} ${282 + j * 26}h5v10h-5z`);
  warm += needle.filter((_, j) => j % 2).join("");
  cold += needle.filter((_, j) => !(j % 2)).join("");
  return layer(disc(1066, 86, 30, shade) + STARS.map(([x, y, r]) => disc(x, y, r, paper)).join("") + path(farShape, "#072f55") + path(warm, LAMP) + path(cold, BLUE_LAMP));
};

/** Buildings nobody can visit, between the skyline and the projects. */
export const midTown = () => {
  const roofs = MIDS.map(([x, y, w], i) => (i % 3 === 0 ? rect(x + w * 0.6 - 14, y - 47, 29, 40, "#14507f") : i % 3 === 1 ? rect(x + w * 0.4 - 1.5, y - 53, 3, 46, "#14507f") + disc(x + w * 0.4, y - 53, 4, brick) : "")).join("");
  const tops = (all: typeof MIDS, edge: number, fill: string) => path(all.map(([x, y, w]) => `M${x - 4} ${y - edge}h${w + 8}v${edge}h${-w - 8}z`).join(""), fill);
  const rows = (all: typeof MIDS, stepX: number, stepY: number, w: number, h: number, left: number, top: number, off: string, share: number, seed: number) =>
    all.map(([x, y, width], i) => lights(x + left, y + top, Math.floor((width - left - 1) / stepX), Math.floor((GROUND - y - top + 14) / stepY), w, h, stepX, stepY, WINDOW, off, i + seed, share, false)).join("");
  return layer(
    roofs + path(slabs(MIDS, 7), "#0d3f6e") + tops(MIDS, 7, "#14507f") + rows(MIDS, 17, 25, 9, 13, 9, 14, "#0a3157", 0.4, 2) +
      path(slabs(LOWS, 8), "#14507f") + tops(LOWS, 8, "#1d5d90") + rows(LOWS, 26, 29, 14, 17, 12, 18, "#0d3f6e", 0.5, 9),
  );
};

export const PLANE = picture(
  "0 0 150 60",
  path("M8 21q0-11 16-11h82l36 9q8 5 0 9l-11 3h-103q-20 0-20-10z", paper) + path("M10 16L0-10h12l21 22zM72 21h34l-35 36h-16z", shade) + [0, 1, 2, 3].map((i) => disc(56 + i * 17, 18, 3, sky)).join(""),
);

// ---- traffic ----

/**
 * Cars and people are pictures (img) that all start in the same grid cell and are pushed into place by their margin. Drawings,
 * or anything placed with position: absolute, would each get a layer of their own; like this Chrome paints a whole lane into one.
 */
const image = (w: number, h: number, inside: string) => `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w * 2}" height="${h * 2}">${inside}</svg>`)}`;
const turned = (w: number, inside: string) => `<g transform="translate(${w} 0) scale(-1 1)">${inside}</g>`;

const wheel = (x: number, y: number, r: number) => disc(x, y, r, black) + disc(x, y, r * 0.45, shade);
const car = (fill: string, taxi = false) =>
  (taxi ? rect(49, 0, 24, 7, paper, 2) : "") + path("M2 41V28q1-6 10-7l15-2q11-13 23-13h25q12 0 21 13l12 3q10 2 10 8v11z", fill) + path("M34 19q8-9 16-9h7v9zM62 10h12q9 0 16 9H62z", deep) +
      (taxi ? path([0, 1, 2, 3, 4, 5, 6, 7].map((i) => `M${28 + i * 8} ${25 + (i % 2) * 4}h8v4h-8z`).join(""), ink) : "") + rect(2, 28, 7, 5, paper) + rect(112, 28, 6, 5, brick) + wheel(28, 41, 9) + wheel(92, 41, 9);
const BUS =
  rect(2, 2, 196, 56, brick, 8) + [0, 1, 2, 3, 4, 5].map((i) => rect(12 + i * 30, 11, 24, 20, i === 4 ? shade : paper, 2)).join("") + rect(2, 38, 196, 5, honey) + rect(2, 44, 6, 7, paper) + wheel(42, 58, 10) + wheel(156, 58, 10);
const VAN = path("M4 50V26q2-18 20-20h100v44z", paper) + path("M12 26q3-11 14-12h14v12z", deep) + rect(56, 20, 50, 16, sky, 2) + rect(4, 32, 6, 6, honey) + wheel(34, 50, 9) + wheel(100, 50, 9);
/** The tracked car leaves its route behind it. */
const TRACKED = TRACKED_CAR + [0, 1, 2, 3, 4, 5, 6].map((i) => disc(160 + i * 18, 93, 3.4, honey)).join("");

/** Both directions: cars that drive to the right are the same ones, turned round. */
const vehicles = (away: boolean) => {
  const one = (w: number, h: number, inside: string) => image(w, h, away ? turned(w, inside) : inside);
  return { taxi: one(120, 50, car(honey, true)), white: one(120, 50, car(paper)), red: one(120, 50, car(brick)), blue: one(120, 50, car(sky)), bus: one(200, 68, BUS), van: one(130, 60, VAN), tracked: image(272, 106, TRACKED) };
};
const walker = (fill: string) => image(22, 56, disc(11, 8, 7, fill) + path(BODY, fill));

type Thing = [x: number, w: number, h: number, bottom: number, src: string];
/** How long a lane is before it starts again. */
const LANE = 2400;
const u = (n: number) => `calc(var(--u)*${n})`;
const spot = ([x, w, h, bottom, src]: Thing) => `<img${x < LANE * 2 ? "" : ' class="ct-third"'} alt="" src="${src}" style="margin:${u(bottom - h)} 0 0 ${u(x)};width:${u(w)}">`;
/** The third time is for very wide windows only: see city.css. */
const repeat = (things: Thing[]) => [0, LANE, LANE * 2].map((on) => things.map(([x, ...rest]) => spot([x + on, ...rest])).join("")).join("");

/** One lane is one long strip that slides past and starts again unseen, so the whole traffic is four moving layers. */
const lane = (name: string, seconds: number, start: number, inside: string) => `<div class="ct-lane ${name}" style="--t:${seconds}s;animation-delay:${start}s">${inside}</div>`;
const walkers = (people: [number, string][], bottom: number) => repeat(people.map(([x, fill], i) => [x, 13.5, 33 + (i % 3) * 2, bottom, walker(fill)]));

export const traffic = () => {
  const near = vehicles(true);
  const far = vehicles(false);
  return (
    lane("ct-walk", 62, -20, walkers([[90, paper], [380, honey], [640, brick], [668, shade], [1010, sky], [1330, paper], [1700, honey], [1980, brick], [2240, paper]], -3)) +
    lane("ct-walk ct-back", 54, -9, walkers([[210, shade], [520, paper], [860, honey], [1160, brick], [1188, paper], [1540, shade], [1850, sky], [2120, honey]], 2)) +
    lane("", 19, -4, repeat([[60, 104, 43, 31, far.taxi], [330, 98, 41, 31, far.white], [610, 172, 58, 31, far.bus], [1000, 104, 43, 31, far.taxi], [1270, 188, 73, 31, far.tracked], [1610, 104, 43, 31, far.taxi], [1860, 112, 52, 31, far.van], [2140, 98, 41, 31, far.blue]])) +
    lane("ct-back ct-near", 15, -7, repeat([[150, 112, 47, 64, near.taxi], [470, 106, 44, 64, near.red], [800, 112, 47, 64, near.taxi], [1060, 120, 55, 64, near.van], [1420, 112, 47, 64, near.taxi], [1700, 106, 44, 64, near.blue], [1960, 186, 63, 64, near.bus]]))
  );
};
