import { memo, type MutableRefObject } from "react";
import { m as motion, useReducedMotion } from "framer-motion";
import type { SkillProof, useSkillCards } from "./SkillCards";

import type { At } from "./keyboardRows";

/** What a key can ask of the board. Read when something happens, so it never makes a key render again. */
export interface KeyActions {
  press: (at: At) => void;
  hover: (at: At | null) => void;
  focus: (at: At) => void;
  register: (at: At, el: HTMLButtonElement | null) => void;
  propsFor: ReturnType<typeof useSkillCards>["propsFor"];
}

interface KeycapProps {
  row: number;
  col: number;
  proof: SkillProof;
  label: string;
  /** Seconds this key waits before dropping in, so a board lands row by row. */
  delay: number;
  compact: boolean;
  shown: boolean;
  pressed: boolean;
  dimmed: boolean;
  focusable: boolean;
  /** 0 until a key in this row was pressed. */
  rippleId: number;
  /** In milliseconds. */
  rippleDelay: number;
  /** Its project cards are on show. */
  open: boolean;
  actions: MutableRefObject<KeyActions>;
}

/**
 * One skill as a key. Width follows the legend so every row fills like a real board; a latched key stays lit until another is pressed.
 * Memoised, and so given plain values only: a mouse crossing the board changes two keys at a time, not all of them.
 */
export const Keycap = memo(function Keycap({ row, col, proof, label, delay, compact, shown, pressed, dimmed, focusable, rippleId, rippleDelay, open, actions }: KeycapProps) {
  const reduce = useReducedMotion();
  const count = proof.cards.length;
  const at = { row, col };
  /** The project fan's own handlers. They come after the key's. */
  const fan = () => (count ? actions.current.propsFor(proof) : undefined);
  // Arriving keys drop in on a spring; leaving ones just get out of the way.
  const variants = reduce
    ? { on: { opacity: 1, transition: { duration: 0.15 } }, off: { opacity: 0, transition: { duration: 0.1 } } }
    : {
        on: { opacity: 1, y: 0, transition: { type: "spring" as const, stiffness: 420, damping: 26, delay } },
        off: { opacity: 0, y: -22, transition: { duration: 0.12 } },
      };

  return (
    <motion.li
      className={`flex min-w-[5.5rem] ${compact ? "" : "xl:min-w-0"}`}
      style={{ flexGrow: Math.max(5, proof.name.length), flexBasis: 0 }}
      variants={variants}
      initial={reduce ? false : "off"}
      animate={shown ? "on" : "off"}
    >
      <button
        ref={(el) => actions.current.register(at, el)}
        type="button"
        tabIndex={focusable ? 0 : -1}
        aria-pressed={pressed}
        aria-label={label}
        data-dim={dimmed ? true : undefined}
        className={`keycap relative flex w-full items-center justify-center rounded-xl px-3 py-1.5 text-center font-medium leading-tight [text-wrap:balance] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-honey ${
          compact ? "min-h-[clamp(2.75rem,7.5svh,4.25rem)] text-[0.875rem] [@media(max-height:480px)]:min-h-10" : "min-h-[3.25rem] text-[clamp(0.8125rem,1.15vw,1.0625rem)]"
        }`}
        data-skill-proof={count ? true : undefined}
        data-open={open || undefined}
        onPointerEnter={(e) => {
          if (e.pointerType === "mouse") actions.current.hover(at);
          fan()?.onPointerEnter(e);
        }}
        onPointerMove={(e) => fan()?.onPointerMove(e)}
        onPointerLeave={(e) => {
          if (e.pointerType === "mouse") actions.current.hover(null);
          fan()?.onPointerLeave(e);
        }}
        onPointerDown={(e) => fan()?.onPointerDown(e)}
        onClick={(e) => {
          actions.current.press(at);
          fan()?.onClick(e);
        }}
        onFocus={(e) => {
          actions.current.focus(at);
          fan()?.onFocus(e);
        }}
        onBlur={() => fan()?.onBlur()}
      >
        {rippleId > 0 && !reduce && <span key={rippleId} aria-hidden="true" className="key-ripple" style={{ animationDelay: `${rippleDelay}ms` }} />}
        {proof.name}
        {count > 0 && (
          <span aria-hidden="true" className="absolute right-1.5 top-1 font-mono text-[0.75rem] leading-none opacity-70">
            {count}
          </span>
        )}
      </button>
    </motion.li>
  );
});
