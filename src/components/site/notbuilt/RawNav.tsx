import { useEffect, useRef, type RefObject } from "react";
import { identity, navCta, navItems } from "@/data/portfolio";
import { onRawMenu, type RawMenuState } from "@/lib/rawMenu";
import { remScale } from "@/lib/scale";
import { Crest } from "../Crest";
import { clamp, ease, INK, lerp, LINK, tint } from "./theme";

type Bit = { key: string; label: string; href?: string };
/** The same things the real menu holds, in reading order. Each finds its real twin by `data-raw`. */
const BITS: Bit[] = [
  ...navItems.map((item) => ({ key: item.href, label: item.name, href: item.href })),
  { key: "cv", label: "CV", href: identity.cv },
  { key: "cta", label: navCta.label, href: navCta.href },
  { key: "menu", label: "Menu" },
];

type Place = { raw: number; x: number; y: number; f: number; box?: { x: number; y: number; w: number; h: number } };
type Props = { bar: RefObject<HTMLElement>; hidden: boolean; onGo: (e: React.MouseEvent, href: string) => void; onMenu: () => void };

/** The menu without its styling: a logo and a row of blue links that find their places again while the page is built. */
export function RawNav({ bar, hidden, onGo, onMenu }: Props) {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const layer = root.current!;
    const real = (key: string) => bar.current?.querySelector<HTMLElement>(`[data-raw="${key}"]`) ?? null;
    const bit = (key: string) => layer.querySelector<HTMLElement>(`[data-bit="${key}"]`)!;
    const pen = document.createElement("canvas").getContext("2d")!;
    const widthOf = (font: string, text: string) => {
      pen.font = font;
      return pen.measureText(text).width;
    };

    let places = new Map<string, Place>();
    // The unstyled menu grows with the page on large monitors, and its links stand at the foot of the logo.
    let scale = 1;
    let foot = 60;
    const measure = () => {
      places = new Map();
      scale = remScale();
      const crest = real("logo")?.getBoundingClientRect();
      if (crest) places.set("logo", { raw: 8, x: crest.left, y: crest.top, f: 0 });
      foot = (crest?.height ?? 64) - 4 * scale;
      let raw = 8 + (crest?.width ?? 58) + 10 * scale;
      for (const { key, label } of BITS) {
        const el = real(key);
        const r = el?.getBoundingClientRect();
        bit(key).hidden = !r?.width;
        if (!el || !r?.width) continue;
        const text = document.createTreeWalker(el, NodeFilter.SHOW_TEXT).nextNode();
        const f = 14 * scale;
        let x = r.right - widthOf("600 14px 'Funnel Sans'", label) * scale;
        if (text) {
          const range = document.createRange();
          range.selectNodeContents(text);
          x = range.getBoundingClientRect().left;
        }
        places.set(key, { raw, x, y: r.top + r.height / 2 - 7.5 * scale, f, box: key === "cv" || key === "cta" ? { x: r.left, y: r.top, w: r.width, h: r.height } : undefined });
        raw += (widthOf("16px 'Times New Roman', Times, serif", label) + 5) * scale;
      }
    };

    let now: RawMenuState | null = null;
    const paint = ({ on, layout, type, colour }: RawMenuState) => {
      layer.dataset.on = String(on);
      if (!on) return;
      const a = ease(layout);
      layer.style.opacity = colour > 0.5 ? "0" : "1";
      layer.style.pointerEvents = colour > 0.5 ? "none" : "auto";
      const logo = places.get("logo");
      if (logo) bit("logo").style.transform = `translate(${lerp(8, logo.x, a)}px, ${lerp(8, logo.y, a)}px)`;
      BITS.forEach(({ key }, i) => {
        const p = places.get(key);
        if (!p) return;
        const el = bit(key);
        const styled = type > i / 12 + 0.2;
        el.style.transform = `translate(${lerp(p.raw, p.x, a).toFixed(2)}px, ${lerp(foot, p.y, a).toFixed(2)}px) scale(${(lerp(16 * scale, p.f, a) / 100).toFixed(5)})`;
        el.style.color = tint(LINK, INK, colour);
        el.classList.toggle("is-styled", styled);
        const outline = el.nextElementSibling as HTMLElement;
        outline.hidden = !p.box;
        if (p.box) Object.assign(outline.style, { transform: `translate(${p.box.x}px, ${p.box.y}px)`, width: `${p.box.w}px`, height: `${p.box.h}px`, opacity: String(clamp(a * 2 - 1)) });
      });
    };
    const stop = onRawMenu((state) => {
      if (state.on && !now?.on) measure();
      now = state;
      paint(state);
    });
    const onResize = () => {
      if (!now?.on) return;
      measure();
      paint(now);
    };

    // The keyboard stays on the real menu underneath; its place is shown here.
    const mark = (e: FocusEvent) => {
      const key = (e.target as HTMLElement).closest<HTMLElement>("[data-raw]")?.dataset.raw;
      layer.querySelectorAll("[data-focus]").forEach((el) => el.removeAttribute("data-focus"));
      if (e.type === "focusin" && key && (e.target as HTMLElement).matches(":focus-visible")) bit(key).setAttribute("data-focus", "");
    };
    const host = bar.current;
    host?.addEventListener("focusin", mark);
    host?.addEventListener("focusout", mark);
    window.addEventListener("resize", onResize);
    return () => {
      stop();
      host?.removeEventListener("focusin", mark);
      host?.removeEventListener("focusout", mark);
      window.removeEventListener("resize", onResize);
    };
  }, [bar]);

  return (
    <div ref={root} aria-hidden="true" data-on="false" className={`raw-menu text-ink ${hidden ? "invisible" : ""}`}>
      <a data-bit="logo" href="#home" tabIndex={-1} onClick={(e) => onGo(e, "#home")}>
        <Crest className="h-[--crest] w-auto" />
      </a>
      {BITS.map(({ key, label, href }) => (
        <span key={key} className="contents">
          {href ? (
            <a data-bit={key} href={href} tabIndex={-1} {...(key === "cv" ? { download: "Muhammad_Luqman_Khokhar_CV.pdf" } : { onClick: (e: React.MouseEvent) => onGo(e, href) })}>
              {label}
            </a>
          ) : (
            <button data-bit={key} type="button" tabIndex={-1} onClick={onMenu}>
              {label}
            </button>
          )}
          <i />
        </span>
      ))}
    </div>
  );
}
