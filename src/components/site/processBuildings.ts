import { HUE, path, person, picture, rect, title } from "./city/draw";

/**
 * The visitor's own building, one picture per stage: drawn as a plan, half built, open.
 * Same walls in all three, so the eye reads one building growing. The ground is y 260.
 */
const BOX = "0 -50 320 310";
const { paper, shade, ink, honey, amber, brick, brickDark } = HUE;

const COLUMNS = [78, 110, 142, 174, 206];
const windows = (rows: number[], fill: (i: number) => string) =>
  rows.flatMap((y, r) => COLUMNS.map((x, c) => rect(x, y, 18, 24, fill(r * COLUMNS.length + c)))).join("");
const side = (top: number) => path(`M60 ${top}l-18-12V248l18 12z`, brickDark);
const helmet = (x: number, ground: number, height: number) => {
  const s = height / 56;
  return path(`M${x + 2.5 * s} ${ground - height + 7 * s}a${8.5 * s} ${8.5 * s} 0 0 1 ${17 * s} 0z`, honey) + rect(x + s, ground - height + 6 * s, 20 * s, 2.6 * s, honey);
};

const line = `stroke="${paper}" stroke-width="2.5" stroke-dasharray="8 6"`;
const plan =
  path("M60 60h180v200H60zM60 60L42 48h180l18 12M42 48v200l18 12", "none", line) +
  windows([80, 118, 156], () => "none").replace(/fill="none"/g, `fill="none" stroke="${paper}" stroke-width="2"`) +
  path("M132 260v-44h36v44", "none", `stroke="${paper}" stroke-width="2"`) +
  person(256, 260, 60, honey) +
  person(284, 260, 60, paper);

const build =
  side(146) +
  path("M60 146h180v114H60z", brick) +
  path("M60 146L42 134h180l18 12z", shade) +
  windows([160], () => ink) +
  rect(132, 210, 36, 50, ink) +
  [60, 102, 144, 186, 234].map((x) => rect(x, 60, 6, 86, paper)).join("") +
  [60, 102].map((y) => rect(60, y, 180, 6, paper)).join("") +
  person(110, 102, 38, paper) +
  helmet(110, 102, 38) +
  // the crane, bringing the next wall
  rect(268, -22, 9, 282, honey) +
  rect(128, -14, 178, 7, honey) +
  path("M272.5-40L140-13M272.5-40L300-13", "none", `stroke="${honey}" stroke-width="2.5"`) +
  rect(288, -7, 18, 18, shade) +
  path("M170-7v24M170 17l-20 10M170 17l20 10", "none", `stroke="${paper}" stroke-width="2"`) +
  rect(146, 27, 48, 24, brick);

const launch =
  side(60) +
  path("M60 60h180v200H60z", brick) +
  path("M60 60L42 48h180l18 12z", shade) +
  windows([76, 110, 144], (i) => (i % 7 === 3 ? amber : honey)) +
  rect(70, 180, 160, 32, paper) +
  title(150, 204, 24, "Your project", ink) +
  rect(132, 218, 36, 42, ink) +
  rect(82, 222, 36, 24, honey) +
  rect(182, 222, 36, 24, honey) +
  rect(139, -6, 4, 60, paper) +
  path("M143-6h46l-12 13l12 13h-46z", honey) +
  person(250, 260, 58, ink) +
  person(276, 260, 58, brick) +
  person(12, 260, 58, paper);

export const buildings = [plan, build, launch].map((art) => picture(BOX, art));
