import { CHAT, TIMES_ON_OFFER, type Topic } from "./content";
import type { Engine } from "./engine";
import type { Phone } from "./layouts";
import type { Ruler } from "./ruler";

export type Talk = { topic: Topic | "other"; text?: string; turn: number };
type Props = { engine: Engine; place: Phone; ruler: Ruler; talk: Talk; time: string | null; onAsk: (topic: Topic) => void; onTime: (time: string) => void };

/** How many lines a text takes at this width. */
function linesOf(ruler: Ruler, text: string, f: number, max: number) {
  let lines = 1;
  let used = 0;
  for (const word of text.split(" ")) {
    const w = ruler.sans(word) * f;
    const next = used ? used + ruler.sans(" ") * f + w : w;
    if (next <= max) used = next;
    else {
      lines += (used ? 1 : 0) + Math.ceil(w / max) - 1;
      used = w % max;
    }
  }
  return lines;
}

/** A phone app that answers: a map, a booking or a chat, depending on what the visitor asks for. */
export function Chat({ engine, place, ruler, talk, time, onAsk, onTime }: Props) {
  const { k, sheet, after } = place;
  const w = sheet.w - sheet.b * 2;
  const x = 14 * k;
  const f = Math.max(12, 15 * k);
  const { topic } = talk;
  const known = topic === "other" ? null : CHAT[topic];
  const asked = talk.text || known?.ask || "";
  const answer =
    !known ? "Noted. Press “Get it built” and I will put this in the message for you."
    : topic === "book" && time ? `${time} it is. This is how your customers would book.`
    : known.answer;

  // The map takes the height that the two bubbles and the row of questions leave.
  const rows = linesOf(ruler, asked, f, w * 0.8 - 35 * k);
  const askedH = rows > 1 ? rows * f * 1.3 + 20 * k : 42 * k;
  const y = after + 14 * k;
  const foot = sheet.h - sheet.b - 83 * k;
  const chipsH = 36 * k;
  const room = foot - chipsH - 11 * k - (y + askedH + 11 * k);
  const caption = f * 1.35 * linesOf(ruler, known?.answer ?? "", f, 262 * k - f * 1.8) + f * 1.6;
  const topics = Object.keys(CHAT) as Topic[];
  let others = topics.filter((t) => t !== topic).slice(0, 2);
  // On the smallest phones only one question fits. It is then always the next one, so all of them come by.
  const askF = Math.max(12, 14 * k);
  const chipW = (t: Topic) => (ruler.sans(CHAT[t].ask) + 2) * askF;
  if (chipW(others[0]) + 8 * k + chipW(others[1]) > w - x * 2) others = [topics[((topic === "other" ? -1 : topics.indexOf(topic)) + 1) % topics.length]];

  return (
    <div ref={engine.part("chat")} className="nb-layer" style={{ width: w, height: sheet.h - sheet.b * 2 }}>
      <div ref={engine.part("chathead")} className="absolute inset-x-0 top-0" style={{ height: 96 * k, borderBottom: "1.5px solid rgba(4, 32, 57, 0.14)" }}>
        <div className="absolute font-medium leading-none" style={{ left: 67 * k, top: 71 * k, fontSize: Math.max(11, 13 * k), color: "#4d6377" }}>Replies instantly</div>
      </div>
      <div aria-live="polite" className="absolute flex flex-col items-start" style={{ left: x, right: x, top: y, gap: 11 * k }}>
        <div ref={engine.part("asked")} className="self-end" style={{ maxWidth: w * 0.8 }}>
          <div key={talk.turn} className={`nb-bubble ${talk.turn ? "nb-pop now" : ""}`} style={{ minHeight: 42 * k, padding: `${(42 * k - f * 1.3) / 2}px ${17 * k}px`, borderRadius: `${20 * k}px ${20 * k}px ${6 * k}px ${20 * k}px`, background: "#08335e", color: "#f6f2ea", fontSize: f, lineHeight: `${f * 1.3}px` }}>
            {asked}
          </div>
        </div>
        <div ref={engine.part("answered")} style={{ width: 262 * k }}>
          <div key={talk.turn} className={`overflow-hidden bg-white ${talk.turn ? "nb-pop" : ""}`} style={{ borderRadius: `${20 * k}px ${20 * k}px ${20 * k}px ${6 * k}px`, fontSize: f }}>
            {topic === "map" && (
              <svg aria-hidden="true" viewBox="0 0 250 130" preserveAspectRatio="xMidYMid slice" className="w-full" style={{ height: Math.max(40, Math.min(150 * k, room - caption)) }}>
                <path fill="#2f7ab8" d="M0 0h250v130H0z" />
                <path fill="#13497b" d="M0 0h70v34H0zM84 0h90v26L84 38zM0 50h70v44H0zM188 0h62v14l-62 9zM0 108h70v22H0z" />
                <path fill="#8cc0a4" d="M84 53l90-13v44H84zM188 38l62-9v55h-62zM84 98h42v32H84z" />
                <path fill="#13497b" d="M140 98h110v32H140z" />
                <path fill="none" stroke="#f7b836" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" strokeDasharray="1 10" d="M42 101h36V46l100-14" />
                <circle cx="42" cy="101" r="8" fill="#f6f2ea" stroke="#042039" strokeWidth="4" />
                <path fill="#ed3f1c" d="M180 0c11 0 18 8 18 17 0 12-12 19-18 29-6-10-18-17-18-29 0-9 7-17 18-17z" />
                <circle cx="180" cy="17" r="6.5" fill="#f6f2ea" />
              </svg>
            )}
            {topic === "book" && (
              <div className="flex" style={{ gap: "0.5em", padding: "0.8em 0.8em 0" }}>
                {TIMES_ON_OFFER.map((t) => <button key={t} type="button" className="nb-time" aria-pressed={time === t} onClick={() => onTime(t)}>{t}</button>)}
              </div>
            )}
            <div className="font-medium" style={{ padding: "0.75em 0.9em 0.85em", lineHeight: 1.35 }}>{answer}</div>
          </div>
        </div>
      </div>
      <div ref={engine.part("asks")} className="absolute flex" style={{ left: x, top: foot - chipsH, height: chipsH, gap: 8 * k, fontSize: askF }}>
        {others.map((t) => <button key={t} type="button" className="nb-ask" onClick={() => onAsk(t)}>{CHAT[t].ask}</button>)}
      </div>
    </div>
  );
}
