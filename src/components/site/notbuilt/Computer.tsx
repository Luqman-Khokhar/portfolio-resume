import { useEffect, useState, type CSSProperties } from "react";
import { identity } from "@/data/portfolio";
import type { Engine } from "./engine";
import type { Desktop } from "./layouts";

const Folder = () => (
  <svg aria-hidden="true" viewBox="0 0 48 48" className="h-full w-full">
    <path d="M4 11c0-2 1-3 3-3h12l5 5h17c2 0 3 1 3 3v5H4z" fill="#d9981a" />
    <path d="M4 18h40v20c0 2-1 3-3 3H7c-2 0-3-1-3-3z" fill="#f7b836" />
  </svg>
);

/** The visitor's own time, the way their computer shows it. */
function Clock() {
  const now = () => new Date().toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
  const [time, setTime] = useState(now);
  useEffect(() => {
    const id = window.setInterval(() => setTime(now()), 20000);
    return () => window.clearInterval(id);
  }, []);
  return <>{time}</>;
}

/** The stand behind the computer. */
export const Stand = ({ engine, place }: { engine: Engine; place: Desktop }) => (
  <svg ref={engine.part("stand")} aria-hidden="true" viewBox="0 0 300 120" preserveAspectRatio="none" className="nb-layer" style={{ width: place.stand.w, height: place.stand.h }}>
    <path d="M112 0h76l11 106h-98z" fill="#08335e" />
    <path d="M112 0h76l1.6 15h-79.2z" fill="#042039" />
    <path d="M34 120c0-9 6-14 15-14h202c9 0 15 5 15 14z" fill="#042039" />
  </svg>
);

/** A real desktop: wallpaper, two things to open, a taskbar. The Projects folder leads to the next section. */
export function Computer({ engine, place, wide, initial }: { engine: Engine; place: Desktop; wide: boolean; initial: string }) {
  const { k, folder, screen, taskbar } = place;
  const shortcut = (y: number): CSSProperties => ({ left: folder.x - screen.x - 24 * k, top: y - screen.y, width: 100 * k, fontSize: Math.max(11, 14 * k), fontWeight: 600, lineHeight: 1.2, color: "#f6f2ea", textAlign: "center" });
  const icon: CSSProperties = { margin: "0 auto 0.35em", width: 52 * k, height: 52 * k };

  return (
    <div ref={engine.part("computer")} className="nb-layer nb-computer">
      <svg aria-hidden="true" viewBox="0 0 1120 640" preserveAspectRatio="xMidYMid slice" className="nb-fill h-full w-full">
        <path d="M0 0h1120v640H0z" fill="#2f7ab8" />
        <circle cx="60" cy="700" r="860" fill="#2468a3" />
        <circle cx="60" cy="700" r="690" fill="#1b588f" />
        <circle cx="60" cy="700" r="520" fill="#13497b" />
        <circle cx="60" cy="700" r="350" fill="#0c3c69" />
      </svg>
      <div ref={engine.part("shortcuts")} className="nb-layer">
        {wide && (
          <>
            <a href={identity.cv} target="_blank" rel="noopener noreferrer" className="absolute" style={shortcut(folder.y - 98 * k)}>
              <div style={icon}>
                <svg aria-hidden="true" viewBox="0 0 48 48" className="h-full w-full">
                  <path d="M10 3h19l10 10v32H10z" fill="#f6f2ea" />
                  <path d="M29 3v10h10z" fill="#b9c9d6" />
                  <path d="M16 22h17M16 29h17M16 36h10" stroke="#08335e" strokeWidth="2.5" />
                </svg>
              </div>
              CV.pdf
            </a>
            <button type="button" onClick={engine.goToWork} className="absolute" style={shortcut(folder.y)}>
              <div className="nb-ping" style={{ ...icon, borderRadius: 10 }}><Folder /></div>
              Projects
            </button>
          </>
        )}
      </div>
      <div ref={engine.part("taskbar")} className="absolute inset-x-0 bottom-0" style={{ height: taskbar, fontSize: Math.max(wide ? 11 : 9, (wide ? 15 : 12.5) * k), background: "#0d3f6d", color: "#f6f2ea" }}>
        <div aria-hidden="true" className="nb-fill flex items-center justify-center" style={{ gap: "0.85em" }}>
          <div className="nb-display relative text-center text-white" style={{ width: "2.2em", height: "2.2em", borderRadius: "0.55em", background: "#ed3f1c" }}>
            <span className="block" style={{ fontSize: "1.4em", lineHeight: "1.571em" }}>{initial}</span>
            <span className="nb-dot absolute" style={{ left: "50%", bottom: "-0.48em", width: "0.9em", height: "0.2em", marginLeft: "-0.45em", background: "#f7b836" }} />
          </div>
          <svg viewBox="0 0 44 44" style={{ width: "2.2em", height: "2.2em" }}>
            <rect width="44" height="44" rx="11" fill="#f6f2ea" />
            <circle cx="22" cy="22" r="13" fill="#2f7ab8" />
            <path d="M9 22h26M22 9c-8 8-8 18 0 26M22 9c8 8 8 18 0 26" fill="none" stroke="#f6f2ea" strokeWidth="2" />
          </svg>
          <svg viewBox="0 0 44 44" style={{ width: "2.2em", height: "2.2em" }}>
            <rect width="44" height="44" rx="11" fill="#042039" />
            <path d="M12 15l7 7-7 7M22 30h10" fill="none" stroke="#f6f2ea" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>
        {!wide && (
          <button type="button" aria-label="Open Projects" onClick={engine.goToWork} className="absolute" style={{ left: folder.x - screen.x, top: folder.y - screen.y - screen.h, width: folder.s, height: folder.s }}>
            <div className="nb-ping h-full w-full" style={{ borderRadius: 8 }}><Folder /></div>
          </button>
        )}
        <div aria-hidden="true" className="absolute top-0 flex h-full items-center font-semibold" style={{ right: "1em", gap: "0.7em" }}>
          <svg viewBox="0 0 24 24" fill="none" stroke="#f6f2ea" strokeWidth="2.4" strokeLinecap="round" style={{ width: "1.35em", height: "1.35em" }}>
            <path d="M2 9c6-5.5 14-5.500 20 0M6 13.5c3.500-3 8.500-3 12 0M10 18c1.200-1 2.800-1 4 0" opacity="0.45" />
            <path d="M4 3l16 18" />
          </svg>
          <Clock />
        </div>
      </div>
    </div>
  );
}
