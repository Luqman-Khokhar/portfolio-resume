import { memo, useCallback, useEffect, useLayoutEffect, useRef, useState, type RefObject } from "react";
import { createPortal, flushSync } from "react-dom";
import { goToAnchor } from "@/lib/smoothScroll";
import { BUILDINGS } from "./buildings";
import { HUE } from "./draw";
import { Engine } from "./engine";
import { isBack, PLOTS } from "./plan";
import { PLACES, placeOf } from "./places";
import { Room } from "./Room";
import { farTown, midTown, PLANE, traffic } from "./street";
import "./city.css";

const middle = (id: string) => PLOTS[id].box[0] + PLOTS[id].box[2] / 2;
const row = (back: boolean) => PLACES.filter((p) => isBack(PLOTS[p.id]) === back).sort((a, b) => middle(a.id) - middle(b.id));

const Row = ({ back }: { back: boolean }) => (
  <div className={`ct-row ${back ? "ct-row-back" : "ct-row-front"}`} data-depth={back ? 12 : 19}>
    {row(back).map((p) => {
      const { box, z } = PLOTS[p.id];
      const place = Object.fromEntries(["--x", "--y", "--w", "--h"].map((name, i) => [name, box[i]]));
      return <button key={p.id} type="button" data-id={p.id} data-draw={p.id} aria-haspopup="dialog" aria-label={`${p.title}. ${p.line} ${p.role}. Go inside.`} className="ct-b" style={{ ...place, zIndex: z }} />;
    })}
  </div>
);

/** Everything in the street. It renders once and stays: the drawings are added one at a time while the page is idle. */
const Town = memo(() => (
  <>
    <div className="ct-layer ct-far" data-depth="3" data-draw="far" />
    <div className="ct-plane" data-draw="plane" />
    <div className="ct-layer ct-mid" data-depth="7" data-draw="mid" />
    <div className="ct-night" />
    <svg className="ct-beam" viewBox="0 0 1600 868" aria-hidden="true">
      <path fill={HUE.honey} opacity=".16" />
      <path fill={HUE.honey} opacity=".16" />
    </svg>
    <Row back />
    <Row back={false} />
    <div className="ct-traffic" data-depth="25" data-draw="traffic" aria-hidden="true" />
    <div className="ct-night ct-night-road" />
  </>
));
Town.displayName = "Town";

const draw = (name: string) => {
  if (name === "far") return farTown();
  if (name === "mid") return midTown();
  if (name === "plane") return PLANE;
  if (name === "traffic") return traffic();
  const { title, sign } = placeOf(name);
  return `<svg viewBox="${PLOTS[name].box.join(" ")}" aria-hidden="true">${BUILDINGS[name]({ name: title, sign })}</svg>`;
};

const idle = (work: () => void) => (window.requestIdleCallback ? window.requestIdleCallback(work, { timeout: 400 }) : window.setTimeout(work, 30));
const stopIdle = (id: number) => (window.cancelIdleCallback ? window.cancelIdleCallback(id) : window.clearTimeout(id));

/** The lit city and the rooms behind its windows. */
export default function City({ section }: { section: RefObject<HTMLDivElement> }) {
  const house = useRef<HTMLDivElement>(null);
  const [engine] = useState(() => new Engine());
  const [open, setOpen] = useState<string[]>([]);

  // The engine measures a room right after it asked for it, so the room has to be there at once.
  const show = useCallback((ids: string[]) => flushSync(() => setOpen(ids)), []);
  useLayoutEffect(() => engine.start(section.current!, house.current!, show), [engine, section, show]);

  useEffect(() => {
    const parts = [...section.current!.querySelectorAll<HTMLElement>("[data-draw]")];
    let waiting = 0;
    const next = () => {
      const part = parts.shift();
      if (!part) return engine.done();
      part.innerHTML = draw(part.dataset.draw!);
      waiting = idle(next);
    };
    waiting = idle(next);
    return () => stopIdle(waiting);
  }, [engine, section]);

  const start = async () => {
    await engine.leave(true);
    // On a phone the form comes after the contact details, so go to the form itself. Its keyboard focus goes along.
    goToAnchor({ preventDefault: () => undefined }, window.matchMedia("(min-width: 768px)").matches ? "#contact" : "#enquiry");
    document.getElementById("enquiry")?.focus({ preventScroll: true });
  };

  return (
    <>
      <Town />
      {createPortal(
        <div ref={house} className="ct-house" role="dialog" aria-modal="true" aria-label={open.length ? placeOf(open[open.length - 1]).title : undefined}>
          <p role="status" className="sr-only" />
          {open.map((id) => (
            <Room key={id} place={placeOf(id)} onBack={() => void engine.leave()} onNext={engine.walk} onStart={() => void start()} />
          ))}
        </div>,
        document.body,
      )}
    </>
  );
}
