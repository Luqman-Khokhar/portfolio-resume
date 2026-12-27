/**
 * The map of the city, in its own units: 1600 wide, the ground at 780. The page draws it from this file before the rest has loaded,
 * so it holds only places and outlines.
 */
export const WIDTH = 1600;
export const HEIGHT = 868;
export const GROUND = 780;

type Box = [x: number, y: number, w: number, h: number];
export type Plot = {
  /** Height in the pile: 20 and up is the back row, 30 and up the front row. */
  z: number;
  box: Box;
  /** Where the mouse finds the building. */
  hit: Box[];
  /** The building with its lights off. */
  shape: string;
};

const block = (x: number, y: number, w: number, h: number, d: number) => `M${x} ${y}h${w}l${d} ${d / 2}v${h}H${x}z`;
/** A block down to the ground with a wider edge on its roof. */
const tower = (x: number, y: number, w: number, edge: number, d: number) => `M${x - 6} ${y - edge}h${w + 12}l${d} ${d / 2}v${edge}h-6V${GROUND}H${x}V${y}h-6z`;

export const PLOTS: Record<string, Plot> = {
  skip2beat: { z: 21, box: [262, 140, 212, 640], hit: [[274, 206, 172, 574], [290, 146, 140, 60]], shape: tower(274, 206, 172, 9, 20) },
  kroolo: { z: 22, box: [458, 52, 210, 728], hit: [[470, 134, 172, 646], [500, 104, 112, 30]], shape: tower(470, 134, 172, 9, 20) + block(502, 98, 108, 30, 18) },
  nexgen: { z: 23, box: [650, 0, 328, 780], hit: [[662, 110, 286, 670], [706, 70, 200, 40], [760, 40, 90, 30]], shape: tower(662, 112, 286, 9, 22) + block(706, 74, 198, 32, 18) + block(760, 45, 90, 28, 16) },
  health: { z: 24, box: [964, 140, 206, 640], hit: [[974, 214, 174, 566], [1030, 148, 62, 66]], shape: tower(974, 212, 174, 10, 13) },
  chirpbyte: { z: 25, box: [1160, 62, 212, 718], hit: [[1172, 150, 174, 630], [1194, 70, 130, 70]], shape: tower(1172, 150, 174, 9, 20) },
  frameo: { z: 26, box: [1354, 164, 252, 616], hit: [[1366, 200, 214, 580], [1430, 170, 86, 30]], shape: tower(1366, 204, 214, 8, 20) + block(1430, 172, 86, 26, 14) },
  saleem: {
    z: 31,
    box: [8, 316, 372, 464],
    hit: [[56, 470, 300, 310], [124, 352, 166, 118], [18, 400, 40, 380]],
    shape: "M22 444q0-22 15-36q15 14 15 36V780H22zM120 470q-4-38 20-64q24-26 66-48q42 22 66 48q28 28 20 64zM56 470h300l16 8V780H56z",
  },
  tfc: { z: 32, box: [356, 414, 358, 366], hit: [[372, 504, 322, 276], [430, 470, 206, 34], [486, 450, 96, 20]], shape: "M360 506L533 446L706 506L704 513V780H372V513h-10z" },
  acelive: { z: 33, box: [700, 484, 204, 296], hit: [[706, 494, 190, 72], [716, 566, 170, 214]], shape: "M706 494h190l12 6v72h-8V780H716V566h-10z" },
  alsalaam: { z: 34, box: [898, 486, 274, 294], hit: [[908, 512, 240, 268]], shape: tower(908, 520, 240, 9, 16) },
  primax: { z: 35, box: [1160, 512, 206, 268], hit: [[1172, 552, 164, 228], [1210, 526, 88, 26]], shape: "M1164 558L1254 520L1344 558h6V780H1172V558z" },
  yours: { z: 36, box: [1372, 424, 238, 356], hit: [[1398, 490, 166, 146], [1384, 434, 214, 20], [1376, 716, 224, 64]], shape: "M1574 440l4.5-24l4.5 24h15v26h-13V780h-11V448h-190v-8zM1374 736h228V780h-228z" },
};
export const isBack = (plot: Plot) => plot.z < 30;

/** A steady kind of chance: the same three numbers always give the same answer. */
export const chance = (a: number, b: number, c: number) => {
  const v = Math.sin(a * 12.9898 + b * 78.233 + c * 37.719) * 43758.5453;
  return v - Math.floor(v);
};

/**
 * The far skyline runs on past both edges of the drawing, for wide windows. What stands outside LAYER, here and in the lists below,
 * is only seen in windows more than twice as wide as they are high: see skyline.css.
 */
export const FAR = (() => {
  const all: Box[] = [];
  const widthOf = (i: number) => 44 + chance(i, 1, 3) * 52;
  const add = (x: number, w: number) => {
    const y = Math.round(350 - (1 - Math.min(1, Math.abs(x - 860) / 1000)) * 150 + chance(all.length, 2, 5) * 110);
    all.push([Math.round(x), y, Math.round(w), GROUND - y]);
  };
  for (let x = -500; x < 3000; ) {
    const w = widthOf(all.length);
    add(x, w);
    x += w;
  }
  for (let x = -500; x > -1400; ) {
    const w = widthOf(all.length);
    x -= w;
    add(x, w);
  }
  return all;
})();
export const farShape =
  FAR.map(([x, y, w, h], i) => `M${x} ${y}h${w + 2}v${h}h${-w - 2}z${i % 4 === 1 ? `M${x + w / 2 - 2} ${y}v-34h4v34z` : ""}${i % 5 === 2 ? `M${x + 6} ${y}l${w / 2 - 6} -40l${w / 2 - 6} 40z` : ""}`).join("") +
  // The tall one with a needle.
  "M150 300h10v-38h10v-30h8l8.5-22v-38h3v38l8.5 22h8v30h10v38h10V780h-76z";

type Slab = [x: number, y: number, w: number];
export const MIDS: Slab[] = [[-480, 350, 120], [-346, 262, 104], [-228, 380, 120], [-96, 318, 92], [8, 292, 86], [112, 356, 96], [228, 330, 60], [430, 400, 50], [632, 300, 46], [934, 280, 52], [1132, 330, 52], [1330, 300, 46], [1560, 250, 104], [1682, 340, 112], [1812, 232, 108], [1936, 360, 120], [2064, 300, 60],
  [2190, 330, 110], [2318, 250, 104], [2440, 370, 118], [2572, 300, 90], [2690, 240, 108], [2820, 350, 112], [2950, 290, 90],
  [-610, 300, 108], [-738, 360, 112], [-850, 240, 92], [-980, 340, 110], [-1104, 290, 96], [-1240, 370, 120], [-1370, 260, 110]];
export const LOWS: Slab[] = [[-470, 560, 150], [-306, 500, 130], [-160, 590, 140], [1626, 570, 130], [1772, 510, 140], [1928, 580, 170],
  [2130, 520, 130], [2280, 580, 150], [2450, 510, 130], [2600, 570, 150], [2770, 530, 130], [2920, 590, 150],
  [-624, 520, 130], [-794, 580, 150], [-950, 510, 130], [-1120, 570, 150], [-1290, 530, 130], [-1440, 590, 130]];
export const slabs = (all: Slab[], edge: number) => all.map(([x, y, w]) => `M${x - 4} ${y - edge}h${w + 8}v${edge}h-4l16 8V${GROUND}H${x}V${y}h-4z`).join("");

export const STARS: [x: number, y: number, r: number][] = [[560, 20, 1.8], [760, -40, 1.5], [980, 40, 1.6], [1120, 30, 1.8], [1350, 70, 1.6], [1420, -20, 1.8], [1540, 90, 1.7], [1590, 20, 1.5], [690, -150, 1.6], [1480, -130, 1.7], [1230, -90, 1.6], [900, -120, 1.7], [-120, 60, 1.7], [-300, -40, 1.6], [1720, 60, 1.7], [1900, -60, 1.8], [2250, 40, 1.7], [2520, -30, 1.6], [2800, 60, 1.8], [-700, 20, 1.7], [-980, -40, 1.6], [-1240, 50, 1.7]];
/** The layers reach past the drawing: this is their part of it. */
export const LAYER = "-500 -400 2600 1268";
