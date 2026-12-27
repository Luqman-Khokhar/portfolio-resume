import type { ReactNode } from "react";
import { projectsIntro } from "@/data/portfolio";
import { HUE } from "./draw";
import { farShape, isBack, LAYER, LOWS, MIDS, PLOTS, slabs, STARS } from "./plan";
import "./skyline.css";

const row = (back: boolean) =>
  Object.values(PLOTS)
    .filter((p) => isBack(p) === back)
    .sort((a, b) => a.z - b.z);
const mids = slabs(MIDS, 7);
const lows = slabs(LOWS, 8);

/** The city before its lights come on: a handful of flat shapes, so it costs nothing to load, to show or to scale. */
const PowerOff = () => (
  <svg className="ct-layer ct-off" viewBox={LAYER} preserveAspectRatio="none" aria-hidden="true">
    <circle cx="1066" cy="86" r="30" fill={HUE.shade} />
    {STARS.map(([x, y, r]) => (
      <circle key={x} cx={x} cy={y} r={r} fill={HUE.paper} />
    ))}
    <path d={farShape} fill="#06294a" />
    <path d={mids} fill="#08335a" />
    <path d={lows} fill="#0a3a66" />
    {row(true).map((p) => (
      <path key={p.z} d={p.shape} fill={p.z % 2 ? "#0c4273" : "#0e4a80"} />
    ))}
    {row(false).map((p) => (
      <path key={p.z} d={p.shape} fill={p.z % 2 ? "#125793" : "#15619f"} />
    ))}
  </svg>
);

/** One word on each line. */
const [first, second] = projectsIntro.title.split(" ");

/**
 * The frame of the Work section: title, city and the bar under it. Services shows a copy of it coming out of its Projects folder,
 * and the section itself starts with exactly the same picture. So nothing in here may move or arrive by itself.
 */
export function Skyline({ copy = false, children, bar }: { copy?: boolean; children?: ReactNode; bar?: ReactNode }) {
  return (
    <>
      <div className="ct-head">
        <h2 id={copy ? undefined : "projects-title"}>
          <span>{first}</span> <span>{second}</span>
        </h2>
      </div>
      <div className="ct-view">
        <div className="ct-cam">
          <div className="ct-scene">
            <PowerOff />
            <div className="ct-street">
              <div className="ct-dash" />
            </div>
            {children}
          </div>
        </div>
      </div>
      <div className="ct-bar">
        <div aria-hidden="true" className="ct-progress"><div /></div>
        <p className="ct-hint">
          Every building is something I helped build. <span className="ct-mouse">Point at one to light it up. Click to go inside.</span>
          <span className="ct-touch"><span className="ct-swipe">Swipe through the city. </span>Tap a building to go inside.</span>
        </p>
        {bar}
      </div>
    </>
  );
}

export const SkylineCopy = () => (
  <div className="ct ct-copy">
    <Skyline copy />
  </div>
);
