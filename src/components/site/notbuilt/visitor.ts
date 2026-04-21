// The heading's fonts have no emoji and only Latin letters. Emoji are dropped, with the joiners that hold them together; other scripts are set in the system's font, all at once.
export const EMOJI = /[\p{Extended_Pictographic}\p{Variation_Selector}\p{Regional_Indicator}\p{Emoji_Modifier}]\p{Join_Control}*/gu;
const FOREIGN = /[^\p{Script=Latin}\p{Script=Common}\p{Script=Inherited}]/u;
const RIGHT_TO_LEFT = /\p{Script=Arabic}|\p{Script=Hebrew}/u;
const ARABIC = /\p{Script=Arabic}/u;

export const isForeign = (text: string) => FOREIGN.test(text);

export type Visitor = { typed: string; plain: string; name: string; mark: string; initial: string; foreign: boolean };

/** What the visitor typed, ready to set: right-to-left names carry their own question mark. */
export function readVisitor(typed: string): Visitor {
  const plain = typed.replace(EMOJI, "").replace(/\s+/g, " ").trim();
  const rtl = RIGHT_TO_LEFT.test(plain);
  const name = rtl ? plain + (ARABIC.test(plain) ? "؟" : "?") : plain || "you";
  return { typed, plain, name, mark: rtl ? "" : "?", initial: plain ? [...plain][0].toUpperCase() : "?", foreign: isForeign(name) };
}
