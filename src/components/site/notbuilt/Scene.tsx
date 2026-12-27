import { useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type KeyboardEvent, type RefObject } from "react";
import { setBrief } from "@/lib/brief";
import { menuHeight } from "@/lib/scale";
import { goToAnchor } from "@/lib/smoothScroll";
import { SkylineCopy } from "../city/Skyline";
import { Cards, Headline, Text } from "./Cards";
import { Chat, type Talk } from "./Chat";
import { Computer, Stand } from "./Computer";
import { GROUPS, PROJECT_TYPES, topicOf, WORDS } from "./content";
import { Engine, type View } from "./engine";
import { dimsOf, makeLayouts, progressBar, type Size } from "./layouts";
import { Clips, Recorder, type Take } from "./Recorder";
import { createRuler } from "./ruler";
import { Store } from "./Store";
import { DISPLAY, SANS } from "./theme";
import { EMOJI, readVisitor } from "./visitor";
import "./notbuilt.css";

/** The visible page, its spare height for when a phone hides its address bar, and the menu above the scene. */
function useSize(small: RefObject<HTMLElement>, large: RefObject<HTMLElement>) {
  const [size, setSize] = useState<Size | null>(null);
  useLayoutEffect(() => {
    const measure = () => {
      if (!small.current || !large.current) return;
      const rw = document.documentElement.clientWidth;
      const rh = small.current.getBoundingClientRect().height;
      const extra = Math.max(0, large.current.getBoundingClientRect().height - rh);
      const menu = menuHeight();
      setSize((s) => (s && s.rw === rw && s.rh === rh && s.extra === extra && s.menu === menu ? s : { rw, rh, extra, menu }));
    };
    measure();
    // The two rulers are 100svh and 100lvh tall, so a phone's address bar going away changes neither of them.
    const seen = new ResizeObserver(measure);
    seen.observe(small.current!);
    seen.observe(large.current!);
    seen.observe(document.documentElement);
    return () => seen.disconnect();
  }, [small, large]);
  return size;
}

/** Text is measured before it is drawn, so the layouts are worked out again once the section's two fonts are there. */
function useRuler() {
  const [ruler, setRuler] = useState(() => createRuler());
  useEffect(() => {
    let gone = false;
    Promise.all([document.fonts.load(`800 100px ${DISPLAY}`), document.fonts.load(`600 100px ${SANS}`)])
      .catch(() => undefined)
      .then(() => !gone && setRuler(createRuler()));
    return () => {
      gone = true;
    };
  }, []);
  return ruler;
}

/** The services section: a plain web page that the visitor's scrolling builds, then an online store, a phone app and a desktop app. */
export default function Scene({ track }: { track: RefObject<HTMLElement> }) {
  const pin = useRef<HTMLDivElement>(null);
  const small = useRef<HTMLDivElement>(null);
  const large = useRef<HTMLDivElement>(null);
  const size = useSize(small, large);
  const ruler = useRuler();

  const [typed, setTyped] = useState("");
  const [query, setQuery] = useState("");
  const [bag, setBag] = useState<Record<number, boolean>>({});
  const [message, setMessage] = useState("");
  const [talk, setTalk] = useState<Talk>({ topic: "map", turn: 0 });
  const [time, setTime] = useState<string | null>(null);
  const [note, setNote] = useState("");
  const [take, setTake] = useState<Take>({ seconds: 0, lengths: [0, 0, 0, 0, 0, 0] });
  const [engine] = useState(() => new Engine((seconds, lengths) => setTake({ seconds, lengths: [...lengths] })));

  const visitor = useMemo(() => readVisitor(typed), [typed]);
  const view = useMemo<View | null>(() => {
    if (!size) return null;
    const dims = dimsOf(size);
    return { size, dims, ruler, visitor, layouts: makeLayouts(ruler, dims, visitor.name, visitor.mark) };
  }, [size, ruler, visitor]);

  const drawn = !!view;
  useLayoutEffect(() => (drawn ? engine.start(track.current!, pin.current!) : undefined), [engine, track, drawn]);
  useLayoutEffect(() => {
    if (view) engine.show(view);
  }, [engine, view]);

  const reply = (topic: Talk["topic"], text?: string) => {
    setTalk((t) => ({ topic, text, turn: t.turn + 1 }));
    setTime(null);
    setMessage("");
    if (text) setNote(text);
  };
  const send = () => {
    const text = message.replace(/\s+/g, " ").trim();
    if (text) reply(topicOf(text), text);
  };
  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key !== "Enter" || e.nativeEvent.isComposing) return;
    e.preventDefault();
    send();
  };
  const ask = () => {
    setBrief({ name: visitor.plain, projectType: PROJECT_TYPES[engine.platform()], message: note });
    // On a phone the form comes after the contact details, so go to the form itself. Its keyboard focus goes along.
    goToAnchor({ preventDefault: () => undefined }, window.matchMedia("(min-width: 768px)").matches ? "#contact" : "#enquiry");
    document.getElementById("enquiry")?.focus({ preventScroll: true });
  };

  const name = visitor.foreign ? "d foreign" : "d";
  return (
    <>
      <div ref={small} aria-hidden="true" className="nb-size h-[100vh] supports-[height:1svh]:h-[100svh]" />
      <div ref={large} aria-hidden="true" className="nb-size h-[100vh] supports-[height:1lvh]:h-[100lvh]" />
      <div ref={pin} tabIndex={-1} className="nb-pin">
        {view && scene(view)}
      </div>
    </>
  );

  function scene({ size, dims, layouts }: View) {
    const { W, H, Z, wide, extra } = dims;
    const { plain, store, phone, desktop } = layouts;
    // On a phone, fields under 16px make iOS zoom the page.
    const small = wide && !window.matchMedia("(pointer: coarse)").matches ? 12 : 16;
    const progress = progressBar(size, dims);
    const messageF = Math.max(small, 16 * phone.k);
    const column = wide ? [W * 0.045, W * 0.0585, W * 0.0773] : [18, W * 0.2, W * 0.235];
    const guides = `repeating-linear-gradient(90deg, rgba(237, 63, 28, 0.22) 0px, rgba(237, 63, 28, 0.22) ${column[1]}px, transparent ${column[1]}px, transparent ${column[2]}px) ${column[0]}px 0`;

    return (
      <>
        <div ref={engine.part("stage")} className="nb">
          <div ref={engine.part("scene")} className="nb-scene" style={{ width: W, height: H + extra, transform: `translateY(${-size.menu}px) scale(${Z})` }}>
            <div ref={engine.part("paper")} className="nb-fill" style={{ background: "#f6f2ea" }} />
            <Stand engine={engine} place={desktop} />
            <Computer engine={engine} place={desktop} wide={wide} initial={visitor.initial} />

            <div ref={engine.part("window")} className="nb-layer">
              <div ref={engine.part("sheet")} className="nb-layer nb-sheet">
                <div ref={engine.part("night")} className="nb-fill" style={{ background: "#042039" }} />
                <div ref={engine.part("honey")} className="nb-layer nb-honey" />
                <div ref={engine.part("guides")} className="nb-fill" style={{ background: guides }} />
                <Store engine={engine} place={store} wide={wide} visitor={visitor} query={query} bag={bag} onBag={(i) => setBag((b) => ({ ...b, [i]: !b[i] }))} />
                <Chat engine={engine} place={phone} ruler={ruler} talk={talk} time={time} onAsk={reply} onTime={setTime} />
                <Recorder engine={engine} place={desktop} wide={wide} ruler={ruler} take={take} />
                <div ref={engine.part("island")} className="nb-dot absolute" style={{ left: "50%", top: 12 * phone.k, width: 108 * phone.k, height: 28 * phone.k, marginLeft: -54 * phone.k, background: "#042039" }} />
              </div>

              <div ref={engine.part("bar")} className="nb-layer nb-bar">
                <div ref={engine.part("search")} className="nb-fill">
                  <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" stroke="#4d6377" strokeWidth="2.2" strokeLinecap="round" className="absolute top-1/2 -translate-y-1/2" style={{ left: 15 * store.k, width: 17 * store.k, height: 17 * store.k }}>
                    <circle cx="8.5" cy="8.5" r="6" />
                    <path d="M13 13l5 5" />
                  </svg>
                  <input type="text" aria-label="Search this shelf" placeholder="Search: mug, cap, bag" maxLength={24} autoComplete="off" spellCheck={false} value={query} onChange={(e) => setQuery(e.target.value)} className="nb-input" style={{ padding: `0 ${14 * store.k}px 0 ${42 * store.k}px`, fontSize: Math.max(small, 16 * store.k) }} />
                </div>
                <div ref={engine.part("message")} className="nb-fill">
                  <input type="text" aria-label="Message" placeholder={ruler.sans("Type what you need") * messageF < phone.bar.w - 78 * phone.k ? "Type what you need" : "Type here"} maxLength={80} autoComplete="off" value={message} onChange={(e) => setMessage(e.target.value)} onKeyDown={onKeyDown} className="nb-input" style={{ padding: `0 ${56 * phone.k}px 0 ${20 * phone.k}px`, fontSize: messageF }} />
                  <button type="button" aria-label="Send" onClick={send} className="absolute" style={{ right: 6 * phone.k, top: 6 * phone.k, width: 38 * phone.k, height: 38 * phone.k, borderRadius: 99, background: "#ed3f1c" }}>
                    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" style={{ width: "56%", height: "56%", margin: "22%" }}>
                      <path d="M12 19V5M5.5 11.5L12 5l6.5 6.5" />
                    </svg>
                  </button>
                </div>
                <Clips engine={engine} place={desktop} wide={wide} ruler={ruler} take={take} />
              </div>

              <div ref={engine.part("logo")} aria-hidden="true" className="nb-layer nb-display nb-logo">{visitor.initial}</div>
              <div ref={engine.part("button")} className="nb-layer nb-button" />
              <div ref={engine.part("field")} className="nb-layer nb-field" />
              {WORDS.map((word, i) => <Text key={word} engine={engine} name={`word${i}`} fresh="d" old="times bold" />)}
              <Text engine={engine} name="word5" fresh={name} old="arial" />
              <Text engine={engine} name="word6" fresh="d" old="times bold" />
              <Text engine={engine} name="label" fresh="s" old="arial" />
              <Text engine={engine} name="title" fresh={name} old="times" />
              <div ref={engine.part("caret")} aria-hidden="true" className="nb-layer nb-caret pointer-events-none" />
              <input ref={engine.part("name")} type="text" aria-label="Type your business name" maxLength={22} autoComplete="off" spellCheck={false} value={typed} onChange={(e) => setTyped(e.target.value.replace(EMOJI, ""))} className="nb-layer nb-name" />
              <button ref={engine.part("press")} type="button" aria-label="Get it built" onClick={ask} className="nb-layer" />
            </div>

            <Cards engine={engine} dots={plain.dots} />
            {[store, phone, desktop].map((place, i) => <Headline key={i} engine={engine} index={i} spots={place.headline} />)}
            <div ref={engine.part("shortcutsToPlatforms")} className="nb-layer">
              {GROUPS.map((group, i) => <button key={group.name} ref={engine.part(`show${i}`)} type="button" aria-label={`Show me ${group.name.toLowerCase()}`} onClick={() => engine.goTo(i)} className="nb-layer" />)}
            </div>
          </div>
          <div ref={engine.part("progress")} aria-hidden="true" className="nb-progress" style={{ left: progress.x, top: progress.y, width: progress.w, height: progress.h }}>
            <div ref={engine.part("progresstrack")} className="nb-fill" style={{ opacity: 0.28 }} />
            <div ref={engine.part("progressfill")} className="nb-fill" style={{ transformOrigin: "0 0" }} />
          </div>
        </div>

        {/* What comes out of the Projects folder is the top of the next section. It lands exactly on the real one, which then takes over. */}
        <div ref={engine.part("leaf")} aria-hidden="true" {...{ inert: "" }} className="nb-leaf">
          <div ref={engine.part("copy")} className="nb-copy" style={{ width: size.rw }}><SkylineCopy /></div>
          <div className="grain nb-grain" />
        </div>
        <svg ref={engine.part("flap")} aria-hidden="true" viewBox="0 0 48 48" className="nb-flap">
          <path d="M4 18h40v20c0 2-1 3-3 3H7c-2 0-3-1-3-3z" fill="#f7b836" />
        </svg>
      </>
    );
  }
}
