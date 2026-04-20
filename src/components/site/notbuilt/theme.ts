// Colours and small maths for the "Not built yet" section. The colours are the site's own tokens as hex, because the engine blends them.
export const HONEY = "#f7b836";
export const INK = "#08335e";
export const DEEP = "#042039";
export const PAPER = "#f6f2ea";
export const EMBER = "#ed3f1c";
export const SKY = "#2468a3";
export const BLUE = "#2f7ab8";
export const NAVY = "#13497b";
export const SAGE = "#8cc0a4";
export const MIST = "#d5e2ec";
export const STEEL = "#b9c9d6";
/** What a browser gives an unstyled link. */
export const LINK = "#0000ee";

export const DISPLAY = "'Funnel Display', Impact, sans-serif";
export const SANS = "'Funnel Sans', system-ui, sans-serif";
export const TIMES = "'Times New Roman', Times, serif";
export const ARIAL = "Arial, sans-serif";

export const clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
/** How far s is between a and b, from 0 to 1. */
export const between = (s: number, a: number, b: number) => clamp((s - a) / (b - a));
export const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
/** Sharper than ease: parts that travel between two screens leave late and land early. */
export const snap = (t: number) => (t < 0.5 ? 8 * t * t * t * t : 1 - Math.pow(-2 * t + 2, 4) / 2);

const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));

/** The colour t of the way from one hex to another. */
export const tint = (from: string, to: string, t: number) => {
  if (t <= 0) return from;
  if (t >= 1) return to;
  const a = rgb(from);
  const b = rgb(to);
  return `rgb(${a.map((n, i) => Math.round(lerp(n, b[i], t))).join(", ")})`;
};

/** The same along a list of colours: 0 is the first, 1 the second, and so on. */
export const tintAlong = (colours: string[], t: number) => {
  const i = clamp(Math.floor(t), 0, colours.length - 2);
  return tint(colours[i], colours[i + 1], clamp(t - i));
};
