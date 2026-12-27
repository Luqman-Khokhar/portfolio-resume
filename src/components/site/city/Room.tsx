import { useState, type CSSProperties } from "react";
import { nextProject } from "@/data/portfolio";
import { photo, phones, plotSign } from "./draw";
import { after, type Place } from "./places";
import { ROOMS } from "./rooms";

const raw = (html: string) => ({ dangerouslySetInnerHTML: { __html: html } });

/** The picture that flies in from the window, and what stands beside it. */
function Pictures({ place }: { place: Place }) {
  const { show } = ROOMS[place.id];
  const [shown, setShown] = useState(0);
  if (show.kind === "sign")
    return (
      <div className="ct-pics">
        <div className="ct-main ct-shape" style={{ "--ratio": 176 / 150 } as CSSProperties} role="img" aria-label="A sign: your project goes here">
          <svg viewBox="0 0 176 150" aria-hidden="true" {...raw(plotSign(place.title, place.sign))} />
        </div>
      </div>
    );
  if (show.kind === "phone") {
    const { box, w, art } = phones(place.id, false);
    const pair = w > 200;
    return (
      <div className={`ct-pics ${show.more ? "ct-duo" : ""}`}>
        <div className="ct-main ct-tall" style={{ "--ratio": w / 276 } as CSSProperties} role="img" aria-label={`${pair ? "Two screens" : "A screen"} of the ${place.title} app`}>
          <svg viewBox={box} aria-hidden="true" {...raw(art)} />
        </div>
        {show.more && <img className={`ct-extra ${show.wide ? "ct-wide" : "ct-high"}`} src={photo(show.more)} alt={`More screens of the ${place.title} app`} decoding="async" draggable={false} />}
      </div>
    );
  }
  return (
    <div className="ct-pics">
      <div className={`ct-main ct-frame ${show.ratio ? "ct-shape" : ""}`} style={{ "--ratio": show.ratio ?? 1.6, backgroundImage: `url(${photo(show.files[0], true)})` } as CSSProperties}>
        {show.files.map((file, i) => (
          <img key={file} src={photo(file)} alt={`${place.title}, ${i ? "another page" : "first screen"}`} aria-hidden={i !== shown || undefined} data-shown={i === shown} decoding="async" draggable={false} />
        ))}
      </div>
      {show.files.length > 1 && (
        <div className="ct-choice">
          {show.files.map((file, i) => (
            <button key={file} type="button" aria-pressed={i === shown} aria-label={`Show picture ${i + 1} of ${place.title}`} onClick={() => setShown(i)}>
              <img src={photo(file)} alt="" decoding="async" draggable={false} />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

/** The room behind a building's window: the product on the wall, its story beside it. */
export function Room({ place, onBack, onNext, onStart }: { place: Place; onBack: () => void; onNext: () => void; onStart: () => void }) {
  const look = ROOMS[place.id];
  const colours = {
    "--wall": look.wall, "--skirting": look.skirting, "--floor": look.floor, "--text": look.text, "--accent": look.accent, "--button": look.button, "--button-text": look.buttonText,
    ...(look.frame && { "--frame": look.frame }), ...(look.rug && { "--rug": `url("${look.rug}")` }),
  } as CSSProperties;
  return (
    <article className="ct-room" data-room={place.id} style={colours}>
      <div className="ct-inside">
        <div className="ct-wall" />
        <div className="ct-floor" />
        <div className="contents" {...raw(look.hanging + look.things)} />
        <div className="ct-top">
          <button type="button" className="ct-btn ct-leave" onClick={onBack}>Back to city</button>
        </div>
        <div className="ct-plan">
          <Pictures place={place} />
          <div className="ct-story">
            <h2>{place.title}</h2>
            <p>{place.about}</p>
            <p className="ct-part">{place.part}</p>
            <ul>{place.does.map((d) => <li key={d}>{d}</li>)}</ul>
            {place.tech.length > 0 && <p>{place.tech.join(", ")}</p>}
            {place.note && <p>{place.note}</p>}
            {place.id === nextProject.city.id ? (
              <div className="ct-links"><button type="button" className="ct-btn" onClick={onStart}>Start a project</button></div>
            ) : (
              place.links.length > 0 && <div className="ct-links">{place.links.map((l) => <a key={l.href} className="ct-btn" href={l.href} target="_blank" rel="noopener noreferrer">{l.label}</a>)}</div>
            )}
          </div>
        </div>
        <button type="button" className="ct-btn ct-next" onClick={onNext}>Next: {after(place.id).title}</button>
      </div>
    </article>
  );
}
