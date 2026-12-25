import { CLIPS } from "./content";
import type { Engine } from "./engine";
import type { Desktop } from "./layouts";
import type { Ruler } from "./ruler";
import { clamp } from "./theme";

export type Take = { seconds: number; lengths: number[] };
type Props = { engine: Engine; place: Desktop; wide: boolean; ruler: Ruler; take: Take };

const spoken = (seconds: number) => (!seconds ? "scrolling." : seconds < 100 ? `${seconds} second${seconds === 1 ? "" : "s"}.` : `${Math.round(seconds / 60)} minutes.`);

/** A screen recorder that has recorded the visitor: how long the page took them to build. */
export function Recorder({ engine, place, wide, ruler, take }: Props) {
  const { k, sheet, titlebar, pad, row, rowY, picture, side, button, buttonH } = place;
  const x = (n: number) => n - sheet.x;
  const y = (n: number) => n - sheet.y;
  const { seconds } = take;
  const u = titlebar / 44;
  const doneF = wide ? Math.min(50 * k, side.w / ruler.display("23 seconds.")) : Math.min(21 * k, (picture.w - 4) / ruler.display("You built this in 23 seconds."));
  const timerF = (wide ? 22 : 15) * k;

  return (
    <div ref={engine.part("recorder")} className="nb-layer" style={{ width: sheet.w, height: sheet.h, color: "#f6f2ea" }}>
      <div ref={engine.part("titlebar")} onPointerDown={engine.grab} onPointerMove={engine.pull} onPointerUp={engine.drop} onPointerCancel={engine.drop} className="nb-titlebar absolute left-0 top-0 w-full" style={{ height: titlebar, background: "#08335e" }}>
        <svg aria-hidden="true" viewBox="0 0 74 14" fill="none" stroke="#f6f2ea" strokeWidth="2" className="absolute" style={{ width: 74 * u, height: 14 * u, right: 16 * u, top: 15 * u }}>
          <path d="M2 8h12M32 2h10v10H32zM61 2l10 10M71 2 61 12" />
        </svg>
      </div>
      <div ref={engine.part("done")} className="nb-display absolute" style={wide ? { left: x(side.x), top: y(picture.y), width: side.w + 6, fontSize: doneF, lineHeight: 1.04 } : { left: x(picture.x), top: y(picture.y + picture.h + pad), whiteSpace: "nowrap", fontSize: doneF, lineHeight: 1 }}>
        {seconds ? "You built this in " : "You built this by "}
        <span style={{ color: "#f7b836" }}>{spoken(seconds)}</span>
      </div>
      <button
        ref={engine.part("again")}
        type="button"
        onClick={engine.replay}
        className="absolute"
        style={{
          ...(wide ? { left: x(side.x), top: y(button.y - 58 * k), width: side.w, height: 46 * k } : { left: x(picture.x + picture.w * 0.56 + 8 * k), top: y(button.y), width: picture.w * 0.44 - 8 * k, height: buttonH }),
          borderRadius: (wide ? 13 : 11) * k, fontSize: (wide ? 17 : 14) * k, fontWeight: 700, color: "#f6f2ea", boxShadow: "inset 0 0 0 2px #f6f2ea",
        }}
      >
        Watch it again
      </button>
      {wide && (
        <div ref={engine.part("stop")} aria-hidden="true" className="nb-dot absolute" style={{ left: x(picture.x), top: y(rowY), width: 48 * k, height: 48 * k, background: "#0d3f6d" }}>
          <div className="absolute" style={{ left: "31%", top: "31%", width: "38%", height: "38%", borderRadius: "18%", background: "#ed3f1c" }} />
        </div>
      )}
      <div ref={engine.part("timer")} className="absolute text-right font-bold leading-none tabular-nums" style={{ right: pad, top: y(rowY) + (row - timerF) / 2, fontSize: timerF, visibility: seconds ? "inherit" : "hidden" }}>
        {Math.floor(seconds / 60)}:{String(seconds % 60).padStart(2, "0")}
      </div>
    </div>
  );
}

/** The timeline: a clip for every step, as long as the visitor really spent on it. */
export function Clips({ engine, place, wide, ruler, take }: Props) {
  const sum = take.lengths.reduce((a, b) => a + b, 0) || 1;
  const shares = take.lengths.map((ms) => Math.max(0.07, ms / sum));
  const all = shares.reduce((a, b) => a + b, 0);
  const f = (wide ? 14 : 10.5) * place.k;
  return (
    <div ref={engine.part("clips")} className="nb-fill flex" style={{ gap: 2 }}>
      {CLIPS.map((clip, i) => {
        const share = clamp(shares[i] / all);
        const fits = f >= 10 && ruler.sansBold(clip.name) * f + 8 < share * place.bar.w;
        return (
          <div key={clip.name} ref={engine.part(`clip${i}`)} title={`${clip.name}: ${(take.lengths[i] / 1000).toFixed(1)} s`} className="nb-clip" style={{ flex: `0 1 ${share * 100}%`, fontSize: f, background: clip.background, color: clip.ink }}>
            {fits ? clip.name : ""}
          </div>
        );
      })}
    </div>
  );
}
