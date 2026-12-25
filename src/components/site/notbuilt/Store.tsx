import { SHELF } from "./content";
import type { Engine } from "./engine";
import type { Store as StorePlace } from "./layouts";
import { DEEP } from "./theme";
import type { Visitor } from "./visitor";

type Props = { engine: Engine; place: StorePlace; wide: boolean; visitor: Visitor; query: string; bag: Record<number, boolean>; onBag: (i: number) => void };

const LIGHTS = ["#ed3f1c", "#f7b836", "#5fa777"];

/** An online store in a browser window. The shelf really searches and the bag really counts. */
export function Store({ engine, place, wide, visitor, query, bag, onBag }: Props) {
  const { k, chrome, head, pad, itemW, itemH, gapX, gapY, top, cols } = place;
  const q = query.trim().toLowerCase();
  const found = SHELF.map((item) => !q || item.finds.split(" ").some((word) => word.startsWith(q)) || item.name.toLowerCase().includes(q));
  const count = Object.values(bag).filter(Boolean).length;
  const address = visitor.plain.toLowerCase().replace(/[^a-z0-9]+/g, "") || "yourstore";
  const pictureH = itemH - (wide ? 42 : 34) * k;
  const pictureS = Math.min(pictureH * 0.9, itemW * 0.7);
  const nameF = (wide ? 21 : 16) * k;
  const tagF = Math.max(11.5, (wide ? 14 : 12.5) * k);
  const tagH = (wide ? 28 : 24) * k;

  return (
    <div ref={engine.part("store")} className="nb-fill">
      <div ref={engine.part("shophead")} className="absolute inset-x-0 bg-white" style={{ top: chrome, height: head, fontSize: (wide ? 17 : 15.5) * k }}>
        <div className="absolute flex items-center" style={{ right: pad * 1.2, top: 0, height: wide ? head : 46 * k }}>
          <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke={DEEP} strokeWidth="2.2" strokeLinecap="round" style={{ width: "1.6em", height: "1.6em" }}>
            <circle cx="12" cy="8" r="4.2" />
            <path d="M4 20.5c1-4.2 4.200-6 8-6s7 1.800 8 6" />
          </svg>
          <div role="status" aria-label={`${count} in the bag`} className="relative" style={{ marginLeft: "0.7em", width: "1.6em", height: "1.6em" }}>
            <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke={DEEP} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" className="h-full w-full">
              <path d="M4.5 8h15l1 13h-17zM8.5 10.500V7a3.500 3.500 0 0 1 7 0v3.500" />
            </svg>
            <div aria-hidden="true" className="nb-dot absolute text-center font-bold text-white" style={{ right: "-0.75em", top: "-0.65em", minWidth: "1.7em", height: "1.7em", padding: "0 0.4em", background: "#ed3f1c", fontSize: "0.72em", lineHeight: "1.7em", opacity: count ? 1 : 0 }}>
              {count}
            </div>
          </div>
        </div>
      </div>

      <div ref={engine.part("chrome")} aria-hidden="true" className="absolute inset-x-0 top-0" style={{ height: chrome, fontSize: chrome / (wide ? 5.2 : 2.6), background: "#c3d2df" }}>
        {wide && (
          <div className="absolute inset-x-0 top-0" style={{ height: "2.6em" }}>
            <div className="absolute flex" style={{ left: "1.15em", top: "0.95em", gap: "0.5em" }}>
              {LIGHTS.map((c) => <div key={c} className="nb-dot" style={{ width: "0.8em", height: "0.8em", background: c }} />)}
            </div>
            <div className="absolute bottom-0 flex items-center font-semibold" style={{ left: "5.8em", width: "15em", height: "2.05em", padding: "0 0.85em", borderRadius: "0.7em 0.7em 0 0", background: "#f6f2ea", gap: "0.55em" }}>
              <div className="flex-none" style={{ width: "1.15em", height: "1.15em", borderRadius: "0.3em", background: "#ed3f1c" }} />
              <div className="min-w-0 flex-1 truncate" style={{ lineHeight: 1.4 }}>{visitor.plain || "Your store"}</div>
              <svg viewBox="0 0 10 10" stroke={DEEP} strokeWidth="1.5" strokeLinecap="round" className="flex-none" style={{ width: "0.65em", height: "0.65em" }}><path d="M1 1l8 8M9 1l-8 8" /></svg>
            </div>
            <svg viewBox="0 0 10 10" stroke={DEEP} strokeWidth="1.4" strokeLinecap="round" className="absolute" style={{ left: "21.7em", top: "1.15em", width: "0.85em", height: "0.85em" }}><path d="M5 .8v8.400M.8 5h8.400" /></svg>
          </div>
        )}
        <div className="absolute inset-x-0 bottom-0 flex items-center" style={{ height: "2.6em", padding: "0 1.05em", background: "#f6f2ea", gap: "0.9em" }}>
          {wide ? (
            <svg viewBox="0 0 68 16" fill="none" stroke={DEEP} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="flex-none" style={{ width: "4.25em", height: "1em" }}>
              <path d="M13 8H2M7 3L2 8l5 5" />
              <path d="M26 8h11M32 3l5 5-5 5" opacity="0.35" />
              <path d="M64.500 6A6 6 0 1 0 65 9.500M65 2v4.200h-4.200" />
            </svg>
          ) : (
            <div className="flex" style={{ gap: "0.4em" }}>
              {LIGHTS.map((c) => <div key={c} className="nb-dot" style={{ width: "0.7em", height: "0.7em", background: c }} />)}
            </div>
          )}
          <div className="nb-dot flex min-w-0 flex-1 items-center bg-white font-medium" style={{ height: "1.8em", padding: "0 0.9em", gap: "0.5em" }}>
            <svg viewBox="0 0 12 14" className="flex-none" style={{ width: "0.75em", height: "0.87em" }}>
              <path d="M3 6V4a3 3 0 0 1 6 0v2" fill="none" stroke={DEEP} strokeWidth="1.6" />
              <rect x="1" y="6" width="10" height="7.5" rx="1.6" fill={DEEP} />
            </svg>
            <div className="min-w-0 truncate" style={{ lineHeight: 1.4 }}>{address}.com</div>
          </div>
        </div>
      </div>

      <div ref={engine.part("shelf")} className="absolute inset-x-0 bottom-0 bg-white" style={{ height: place.shelf }}>
        {SHELF.map((item, i) => {
          // What the search leaves on the shelf closes ranks.
          const spot = found[i] ? found.slice(0, i).filter(Boolean).length : i;
          const [x, y, size] = item.print;
          const on = !!bag[i];
          return (
            <div
              key={item.name}
              className="nb-layer nb-item"
              style={{ width: itemW, height: itemH, transform: `translate(${pad + (spot % cols) * (itemW + gapX)}px, ${top + Math.floor(spot / cols) * (itemH + gapY)}px)`, opacity: found[i] ? 1 : 0, visibility: found[i] ? "inherit" : "hidden" }}
            >
              <div ref={engine.part(`item${i}`)} className="nb-fill">
                <button type="button" aria-pressed={on} aria-label={`${on ? "Take out" : "Add to bag"}: ${item.name}`} onClick={() => onBag(i)}>
                  <div className="absolute left-0 top-0 w-full overflow-hidden" style={{ height: pictureH, borderRadius: (wide ? 18 : 13) * k, background: item.background }}>
                    <img src={item.picture} alt="" draggable={false} className="absolute" style={{ left: (itemW - pictureS) / 2, top: (pictureH - pictureS) / 2, width: pictureS, height: pictureS }} />
                    <div
                      aria-hidden="true"
                      className="nb-display absolute text-center leading-none"
                      style={{ left: (itemW - pictureS) / 2 + pictureS * (x / 100 - 0.25), top: (pictureH - pictureS) / 2 + (pictureS * (y - size / 2)) / 100, width: pictureS * 0.5, fontSize: (pictureS * size) / 100, color: item.ink }}
                    >
                      {visitor.initial}
                    </div>
                  </div>
                  <div className="nb-display absolute left-0 leading-none" style={{ top: pictureH + (itemH - pictureH - nameF) / 2 + 3 * k, fontSize: nameF }}>{item.name}</div>
                  <div className="nb-dot absolute right-0 font-semibold" style={{ top: pictureH + (itemH - pictureH - tagH) / 2 + 3 * k, height: tagH, padding: `0 ${tagH * 0.44}px`, fontSize: tagF, lineHeight: `${tagH}px`, background: on ? DEEP : "#e8edf1", color: on ? "#fff" : DEEP }}>
                    {on ? "In the bag" : "Add"}
                  </div>
                </button>
              </div>
            </div>
          );
        })}
        {!found.some(Boolean) && (
          <div role="status" className="absolute font-semibold" style={{ left: pad, right: pad, top: top * 1.6, fontSize: (wide ? 22 : 17) * k, lineHeight: 1.35 }}>
            No “{query}” on this shelf yet. Yours can have it.
          </div>
        )}
      </div>
    </div>
  );
}
