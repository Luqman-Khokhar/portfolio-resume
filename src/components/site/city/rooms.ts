import { disc, HUE, path, person, picture, pot, rect, TRACKED_CAR } from "./draw";

const { paper, shade, ink, deep, dark, black, honey, amber, brick, brickDark, sky, skyDark, wine, wineDark, wood, woodDark, woodLight, earth } = HUE;

export type RoomLook = {
  wall: string;
  /** The strip along the foot of the wall. */
  skirting: string;
  floor: string;
  text: string;
  accent: string;
  button: string;
  buttonText: string;
  frame?: string;
  /** A pattern along the floor, as a picture address. */
  rug?: string;
  /** What stands on the floor, 900 x 200, and what hangs from the ceiling, 60 x 230. */
  things: string;
  hanging: string;
  /** What the flying picture shows: a phone, a framed screen, or the sign of the empty plot. The first file is also the one in the street. */
  show: { kind: "phone"; more?: string; wide?: boolean } | { kind: "screen"; files: string[]; ratio?: number } | { kind: "sign" };
};

const light = { text: ink, button: ink, buttonText: paper };
const night = { text: paper, button: paper, buttonText: ink };

const things = (inside: string) => picture("0 0 900 200", inside, 'class="ct-things"');
const hanging = (inside: string) => picture("0 0 60 230", inside, 'class="ct-hang"');
const lamp = (cord: string, shadeColour: string) => hanging(rect(28.5, 0, 3, 120, cord) + path("M4 146q4-28 26-28t26 28z", shadeColour) + rect(4, 146, 52, 6, paper));
const outline = (x: number, y: number, w: number, h: number, r: number, colour: string) => rect(x, y, w, h, "none", r, `stroke="${colour}" stroke-width="8"`);

const shoe = (x: number, y: number, fill: string) => path(`M${x} ${y}v-15q0-7 9-7q5 10 15 11q16 1 17 11z`, fill);
const desk = (x: number) => rect(x, 92, 190, 12, honey) + rect(x + 10, 104, 9, 92, ink) + rect(x + 171, 104, 9, 92, ink);
const screenOnDesk = (x: number) => path(`M${x + 52} 48h80v40h-80z`, black) + path(`M${x + 57} 53h70v31h-70z`, "#2b1b66") + path(`M${x + 40} 87h104v5h-104z`, shade);
const books = (x: number) => path(`M${x + 64} 92v-12h66v12z`, brick) + path(`M${x + 58} 80v-12h76v12z`, paper) + path(`M${x + 68} 68v-11h58v11z`, ink);
const crate = (x: number, y: number, w: number, h: number, fill: string) => rect(x, y, w, h, fill) + rect(x + w / 2 - 6, y, 12, h * 0.36, paper);
const jar = (x: number, y: number, w: number, h: number, fill: string) => rect(x, y, w, h, fill, 5);

/** Two prayer mats side by side make the carpet. */
const CARPET = `data:image/svg+xml,${encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 100">${path("M10 100V46Q12 26 60 4Q108 26 110 46V100z", brickDark)}${path("M24 100V54Q26 38 60 20Q94 38 96 54V100z", brick)}</svg>`,
)}`;

export const ROOMS: Record<string, RoomLook> = {
  saleem: {
    ...light, wall: paper, skirting: shade, floor: brick, accent: brick, rug: CARPET,
    things: things(
      rect(70, 96, 230, 10, ink) + rect(70, 146, 230, 10, ink) + rect(74, 96, 8, 98, ink) + rect(288, 96, 8, 98, ink) +
        shoe(92, 96, sky) + shoe(162, 96, brick) + shoe(228, 96, deep) + shoe(98, 146, honey) + shoe(176, 146, sky) +
        path("M430 186l58-62 10 8-52 60zM526 186l-58-62-10 8 52 60z", honey) + path("M420 118q30-14 58 6q28-20 58-6v14q-30-12-58 6q-28-18-58-6z", paper),
    ),
    hanging: hanging(rect(28.5, 0, 3, 110, ink) + path("M18 122q12-22 24 0z", ink) + path("M10 124h40l6 44q-26 34-52 0z", honey) + rect(8, 120, 44, 7, ink, 2) + path("M22 190h16l-8 16z", ink)),
    show: { kind: "phone" },
  },
  nexgen: {
    ...night, wall: brick, skirting: brickDark, floor: "#2a3440", accent: honey,
    things: things(
      `<svg x="40" y="-6" width="270" height="202" viewBox="0 0 142 106">${TRACKED_CAR}</svg>` + [0, 1, 2].map((i) => rect(392, 158 - i * 36, 112, 34, black, 12) + rect(392, 172 - i * 36, 112, 5, "#4a5663")).join("") +
        path("M600 194l28-92h16l28 92z", honey) + path("M613 152h46l6 20h-58z", paper) + rect(588, 188, 96, 10, honey, 3) + person(320, 196, 154, sky),
    ),
    hanging: lamp(deep, honey),
    show: { kind: "screen", files: ["nexgen-a", "nexgen-b"] },
  },
  tfc: {
    ...night, wall: sky, skirting: skyDark, floor: woodDark, accent: honey,
    things: things(desk(60) + screenOnDesk(60) + desk(320) + books(320) + desk(580) + screenOnDesk(580) + person(262, 196, 156, paper) + person(780, 196, 144, brick)),
    hanging: lamp(ink, honey),
    show: { kind: "screen", files: ["tfc-a", "tfc-b"] },
  },
  chirpbyte: {
    ...night, wall: sky, skirting: skyDark, floor: ink, accent: honey,
    things: things(
      person(70, 196, 150, paper) + path("M150 6h120q10 0 10 10v40q0 10-10 10h-92l-26 20v-20h-2q-10 0-10-10V16q0-10 10-10z", honey) + rect(164, 24, 84, 8, ink) + rect(164, 42, 54, 8, ink) +
        person(470, 196, 150, brick) + path("M320 26h112q10 0 10 10v36q0 10-10 10h-2v20l-24-20h-86q-10 0-10-10V36q0-10 10-10z", paper) + rect(328, 42, 84, 8, ink) + rect(328, 58, 48, 8, ink) +
        rect(150, 128, 300, 12, honey) + rect(166, 140, 10, 56, honey) + rect(424, 140, 10, 56, honey),
    ),
    hanging: lamp(ink, honey),
    show: { kind: "phone", more: "chirpbyte-b" },
  },
  skip2beat: {
    ...night, wall: brick, skirting: brickDark, floor: dark, accent: honey,
    things: things(
      person(146, 196, 150, paper) + rect(66, 46, 238, 9, shade) + [[40, 26, 88], [68, 14, 56], [304, 26, 88], [288, 14, 56]].map(([x, w, h]) => rect(x, 50 - h / 2, w, h, honey, 5)).join("") +
        rect(400, 146, 240, 12, honey, 6) + rect(424, 158, 12, 38, honey) + rect(604, 158, 12, 38, honey) + rect(430, 104, 150, 9, shade) + rect(410, 84, 20, 48, sky, 4) + rect(584, 84, 20, 48, sky, 4) +
        path("M716 196a24 24 0 1 1 26 0zM716 158q0-22 13-22t13 22h-7q0-12-6-12t-6 12z", honey),
    ),
    hanging: lamp(deep, honey),
    show: { kind: "phone", more: "skip2beat-a", wide: true },
  },
  kroolo: {
    ...light, wall: honey, skirting: amber, floor: ink, accent: brick, frame: paper,
    things: things(
      person(96, 190, 140, brick) + person(206, 190, 146, paper) + person(316, 190, 138, sky) + rect(50, 112, 390, 12, shade) + rect(66, 124, 10, 72, shade) + rect(414, 124, 10, 72, shade) +
        rect(120, 72, 62, 38, black) + rect(330, 72, 62, 38, black) + pot(520, 196, 1.25, honey),
    ),
    hanging: lamp(ink, paper),
    show: { kind: "phone", more: "kroolo-a", wide: true },
  },
  health: {
    ...light, wall: paper, skirting: shade, floor: sky, accent: brick,
    things: things(
      [40, 112, 186].map((y) => rect(56, y, 250, 10, ink)).join("") + rect(56, 40, 9, 156, ink) + rect(297, 40, 9, 156, ink) +
        jar(78, 66, 20, 46, brick) + jar(108, 78, 28, 34, honey) + jar(148, 60, 18, 52, paper) + jar(178, 74, 30, 38, brick) + jar(222, 64, 20, 48, honey) + jar(254, 80, 30, 32, paper) +
        jar(78, 146, 30, 40, honey) + jar(120, 138, 18, 48, brick) + jar(150, 150, 34, 36, paper) + jar(196, 140, 20, 46, honey) + jar(230, 148, 42, 38, brick) +
        person(352, 196, 150, paper) + person(424, 196, 142, honey) + pot(560, 196, 1.2, brick, ink),
    ),
    hanging: hanging(rect(28.5, 0, 3, 116, ink) + rect(20, 114, 20, 60, brick) + rect(0, 134, 60, 20, brick)),
    show: { kind: "phone", more: "health-a", wide: true },
  },
  alsalaam: {
    ...night, wall: brick, skirting: brickDark, floor: "#d9c49a", accent: honey,
    things: things(
      rect(60, 96, 96, 100, ink, 10) + outline(88, 74, 40, 26, 8, ink) + rect(60, 126, 96, 8, honey) + rect(172, 130, 120, 66, sky, 10) + outline(212, 114, 40, 20, 8, sky) + rect(172, 150, 120, 7, paper) +
        person(320, 196, 152, ink) + person(394, 196, 120, brick) + path("M560 196q6-70-4-128h12q14 60 8 128z", woodDark) +
        [[-78, 14], [-58, -34], [58, -34], [78, 14], [0, -58]].map(([a, b]) => path(`M562 72q${a * 0.5} ${b - 30} ${a} ${b + 8}q${-a * 0.4} -14 ${-a} ${-b - 8}z`, sky)).join(""),
    ),
    hanging: lamp(deep, honey),
    show: { kind: "screen", files: ["alsalaam-a", "alsalaam-b"] },
  },
  primax: {
    ...light, wall: honey, skirting: amber, floor: "#3a4653", accent: brick, frame: ink,
    things: things(
      crate(50, 116, 90, 80, wood) + crate(146, 126, 76, 70, woodDark) + crate(84, 46, 84, 70, woodLight) + crate(228, 104, 96, 92, wood) + crate(244, 38, 70, 66, woodDark) + person(352, 196, 150, paper) +
        rect(470, 150, 92, 46, brick, 6) + outline(486, 98, 56, 54, 4, brick) + rect(566, 60, 9, 136, shade) + rect(575, 186, 86, 8, shade) + rect(584, 122, 70, 62, woodLight) + disc(492, 190, 13, black) + disc(546, 190, 13, black),
    ),
    hanging: lamp(ink, paper),
    show: { kind: "screen", files: ["primax-m"], ratio: 0.817 },
  },
  acelive: {
    ...night, wall: wine, skirting: wineDark, floor: "#260509", accent: honey,
    things: things(
      ([[40, honey], [126, paper], [212, brick], [298, honey], [384, sky], [470, paper]] as const).map(([x, fill], i) => disc(x + 34, 86 + (i % 2) * 8, 24, fill) + path(`M${x - 4} 196v-54q0-28 38-28t38 28v54z`, fill)).join("") +
        [40, 126, 212, 298, 384, 470].map((x) => rect(x - 8, 140, 84, 60, "#8a2233", 14)).join("") + rect(640, 50, 7, 146, shade) + rect(616, 190, 56, 7, shade) + rect(630, 16, 27, 48, honey, 13),
    ),
    hanging: lamp("#260509", honey),
    show: { kind: "screen", files: ["acelive-m"], ratio: 0.8163 },
  },
  frameo: {
    ...light, wall: paper, skirting: shade, floor: "#2a3440", accent: brick,
    things: things(
      path("M116 112l-44 84h14l36-70 36 70h14l-44-84z", ink) + rect(66, 42, 112, 72, ink, 8) + rect(178, 60, 34, 36, ink) + disc(110, 78, 22, paper) + disc(110, 78, 12, brick) + rect(82, 28, 40, 16, brick, 4) +
        person(248, 196, 146, brick) + rect(420, 70, 8, 126, shade) + path("M366 10h116l-20 62h-76z", honey) + rect(396, 190, 56, 7, shade) +
        path("M560 120h110v10h-110zM566 130l84 66h14l-84-66zM664 130l-84 66h-14l84-66z", brick) + rect(560, 66, 8, 62, brick) + rect(560, 66, 110, 26, brick) + rect(662, 66, 8, 62, brick),
    ),
    hanging: lamp(ink, honey),
    show: { kind: "screen", files: ["frameo-a"] },
  },
  yours: {
    ...night, wall: dark, skirting: skyDark, floor: earth, accent: honey, button: honey,
    things: things(
      [[50, 166], [116, 166], [182, 166], [83, 136], [149, 136], [116, 106]].map(([x, y]) => rect(x, y, 62, 27, brick)).join("") + person(290, 196, 150, honey) + path("M295 58q0-27 24.5-27t24.5 27z", brick) + rect(287, 56, 65, 7, brick) +
        rect(430, 60, 9, 136, shade) + rect(486, 60, 9, 136, shade) + [80, 110, 140, 170].map((y) => rect(436, y, 54, 7, shade)).join("") + path("M600 196l24-86h16l24 86z", honey) + path("M612 154h40l6 20h-52z", paper),
    ),
    hanging: hanging(rect(28.5, 0, 3, 128, honey) + path("M30 126v22a16 16 0 1 1-16 16", "none", `stroke="${honey}" stroke-width="7"`)),
    show: { kind: "sign" },
  },
};
