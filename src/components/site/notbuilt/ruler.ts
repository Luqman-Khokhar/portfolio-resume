import { ARIAL, DISPLAY, SANS, TIMES } from "./theme";
import { isForeign } from "./visitor";

/** Text widths at a font size of 1px, so a layout can be worked out before anything is drawn. */
export type Ruler = {
  display: (text: string) => number;
  sans: (text: string) => number;
  sansBold: (text: string) => number;
  times: (text: string, bold?: boolean) => number;
  arial: (text: string) => number;
};

export const TRACKING = -0.035;

/** A ruler remembers what it measured. Make a new one when the fonts arrive. */
export function createRuler(measure?: (font: string, text: string) => number): Ruler {
  const known = new Map<string, number>();
  let context: CanvasRenderingContext2D | null = null;
  const onCanvas = (font: string, text: string) => {
    context ??= document.createElement("canvas").getContext("2d");
    if (!context) return text.length * 50;
    context.font = font;
    return context.measureText(text).width;
  };
  const width = (font: string, text: string, tracking = 0) => {
    const key = font + text;
    let w = known.get(key);
    if (w === undefined) known.set(key, (w = (measure ?? onCanvas)(font, text) / 100));
    return w + tracking * text.length;
  };
  return {
    display: (text) => width(`800 100px ${DISPLAY}`, text, isForeign(text) ? 0 : TRACKING),
    sans: (text) => width(`600 100px ${SANS}`, text),
    sansBold: (text) => width(`700 100px ${SANS}`, text),
    times: (text, bold) => width(`${bold ? "bold " : ""}100px ${TIMES}`, text),
    arial: (text) => width(`100px ${ARIAL}`, text),
  };
}
