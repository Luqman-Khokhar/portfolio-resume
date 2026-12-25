import { CARDS, GROUPS, HEADLINES } from "./content";
import type { Engine } from "./engine";
import type { HeadlineSpot, PlainPage } from "./layouts";
import { DEEP, HONEY, INK, NAVY, PAPER } from "./theme";

/** A text the engine draws: its letters change typeface one by one, from what a browser shows to the design. */
export function Text({ engine, name, fresh, old }: { engine: Engine; name: string; fresh: string; old: string }) {
  return (
    <div ref={engine.part(name)} aria-hidden="true" className="nb-text">
      <span className={fresh} />
      <span className={old} />
    </div>
  );
}

/** What a browser shows for a picture that has not loaded. */
const Torn = ({ engine, name }: { engine: Engine; name: string }) => (
  <svg ref={engine.part(name)} viewBox="0 0 16 16">
    <path d="M1.5 1.5h9l4 4v3l-3 2-3-2.5-3 3-4-2z" fill="#fff" stroke="#8a8a8a" />
    <path d="M10.5 1.5v4h4" fill="none" stroke="#8a8a8a" />
    <path d="M1.5 11.5l4-0.5 3-3 3 2.500 3-1.500v5.500h-13z" fill="#cfe3c4" stroke="#8a8a8a" />
  </svg>
);

/** The list of the plain page and the cards it grows into: the same eight elements. */
export function Cards({ engine, dots }: { engine: Engine; dots: PlainPage["dots"] }) {
  return (
    <div ref={engine.part("cards")} className="nb-layer">
      {GROUPS.map((group, i) => <div key={group.name} ref={engine.part(`pill${i}`)} className="nb-layer nb-pill" />)}
      {CARDS.map((card, i) => {
        const id = `card${i}`;
        return (
          <div key={id} ref={engine.part(id)} className="nb-layer nb-card" onClick={() => engine.openCard(card.platform)}>
            <div ref={engine.part(`${id}back`)} aria-hidden="true" className="nb-fill" style={{ background: card.platform === 1 ? DEEP : card.background }}>
              {card.platform === 1 ? (
                <>
                  <div ref={engine.part(`${id}glass`)} className="nb-layer" style={{ background: card.background }} />
                  <div ref={engine.part(`${id}isle`)} className="nb-layer nb-dot" style={{ background: DEEP }} />
                </>
              ) : (
                <div ref={engine.part(`${id}chrome`)} className="absolute inset-x-0 top-0" style={{ background: card.platform ? "#0d3f6d" : card.ink === DEEP ? "rgba(4, 32, 57, 0.13)" : "rgba(255, 255, 255, 0.18)" }}>
                  {card.platform === 0 ? (
                    <svg viewBox="0 0 64 20" preserveAspectRatio="xMinYMid meet" className="h-full w-full" fill={card.ink} fillOpacity="0.55">
                      <circle cx="16" cy="10" r="3.6" />
                      <circle cx="28" cy="10" r="3.6" />
                      <circle cx="40" cy="10" r="3.6" />
                    </svg>
                  ) : (
                    <svg viewBox="0 0 64 20" preserveAspectRatio="xMaxYMid meet" className="h-full w-full" fill="none" stroke="#f6f2ea" strokeWidth="1.8" strokeLinecap="round">
                      <path d="M12 10h7M43 6.500l7 7M50 6.500l-7 7" />
                      <rect x="27.5" y="6.5" width="7" height="7" />
                    </svg>
                  )}
                </div>
              )}
            </div>
            <div ref={engine.part(`${id}hole`)} aria-hidden="true" className="nb-layer nb-hole"><Torn engine={engine} name={`${id}torn`} /></div>
            <img ref={engine.part(`${id}picture`)} src={card.picture.still} data-still={card.picture.still} data-live={card.picture.live} alt="" draggable={false} className="nb-layer" style={{ background: card.background }} />
            {card.words.map((word, j) => <Text key={word} engine={engine} name={`${id}word${j}`} fresh="d" old="times" />)}
          </div>
        );
      })}
      {GROUPS.map((group, i) => (
        <div key={group.name}>
          <Text engine={engine} name={`group${i}`} fresh="s" old="times link" />
          <Text engine={engine} name={`runsOn${i}`} fresh="s" old="times" />
        </div>
      ))}
      <div ref={engine.part("dots")} aria-hidden="true" className="nb-layer">
        {dots.map((dot, i) => <div key={i} className="nb-text" style={{ transform: `translate(${dot.x}px, ${dot.y}px) scale(${dot.f / 100})`, color: "#000" }}><span className="times">{dot.t}</span></div>)}
      </div>
      <Text engine={engine} name="log" fresh="s" old="times" />
    </div>
  );
}

/** What a platform is for, said once in large type with small pictures between the words. */
export function Headline({ engine, index, spots }: { engine: Engine; index: number; spots: HeadlineSpot[] }) {
  const last = index === 2;
  return (
    <div ref={engine.part(`headline${index}`)} aria-hidden="true" className="nb-layer nb-headline" style={{ color: last ? INK : PAPER }}>
      {HEADLINES[index].map((part, i) => {
        const { x, y, w, h, f } = spots[i];
        if ("platform" in part) return <span key={i} className="tag" style={{ left: x, top: y, width: w, height: h, fontSize: f, background: last ? INK : HONEY, color: last ? PAPER : DEEP }}>{part.platform}</span>;
        if ("text" in part) return <span key={i} className="word" style={{ left: x, top: y, fontSize: f }}>{part.text}</span>;
        return <img key={i} ref={engine.part(`icon${index}-${i}`)} src={part.icon.still} data-still={part.icon.still} data-live={part.icon.live} alt="" draggable={false} style={{ left: x, top: y, width: f, height: f, borderRadius: f * 0.24, background: NAVY }} />;
      })}
    </div>
  );
}
