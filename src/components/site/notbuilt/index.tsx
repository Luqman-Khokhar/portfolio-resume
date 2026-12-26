import { useEffect, useRef, useState, type ComponentType, type RefObject } from "react";
import { services, servicesIntro } from "@/data/portfolio";

type SceneType = ComponentType<{ track: RefObject<HTMLElement> }>;

/**
 * Services. The section arrives as an unstyled page and builds itself while the visitor scrolls.
 * Its length is fixed here and its text is always on the page; the scene itself loads once the page is up, or when it comes near.
 */
export function ServicesSection({ ready }: { ready: boolean }) {
  const track = useRef<HTMLElement>(null);
  const [Scene, setScene] = useState<SceneType | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let gone = false;
    let asked = false;
    const load = () => {
      if (asked) return;
      asked = true;
      import("./Scene").then(
        (m) => !gone && setScene(() => m.default),
        () => !gone && setFailed(true),
      );
    };
    const near = new IntersectionObserver((entries) => entries.some((e) => e.isIntersecting) && load(), { rootMargin: "100% 0px" });
    near.observe(track.current!);
    const timer = ready ? window.setTimeout(load, 1500) : 0;
    return () => {
      gone = true;
      near.disconnect();
      window.clearTimeout(timer);
    };
  }, [ready]);

  return (
    <section ref={track} id="services" aria-labelledby="services-title" data-nav-tone="light" className={`nb-track pointer-events-none relative z-[41] text-ink ${failed ? "is-text" : ""}`}>
      {/* Behind the menu, down to where Work starts underneath. */}
      <div aria-hidden="true" className="nb-back pointer-events-auto absolute inset-x-0 top-0 bg-paper" />
      <div className={failed ? "pointer-events-auto relative mx-auto max-w-[60rem] px-4 py-24 text-xl leading-relaxed sm:px-6" : "sr-only"}>
        <h2 id="services-title" className={failed ? "mb-6 font-display text-5xl font-bold leading-none" : undefined}>{servicesIntro.heading}</h2>
        <p>{servicesIntro.sub}</p>
        <ul>
          {services.map((s) => (
            <li key={s.title}>
              {s.title}: {s.line}
            </li>
          ))}
        </ul>
      </div>
      {Scene && <Scene track={track} />}
    </section>
  );
}
