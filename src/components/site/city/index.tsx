import { useEffect, useRef, useState, type ComponentType, type RefObject } from "react";
import { projectLinks, projects, projectsIntro } from "@/data/portfolio";
import { Skyline } from "./Skyline";

type CityType = ComponentType<{ section: RefObject<HTMLDivElement> }>;

/**
 * Work. Every project is a building in one city at night. The section stands there from the start with its lights off;
 * the city itself loads when the visitor comes near, and lights up once they have arrived. It stays on the screen for a short
 * stretch of scrolling, so nobody leaves while the lights are still coming on.
 */
export function WorkSection() {
  const city = useRef<HTMLDivElement>(null);
  const [City, setCity] = useState<CityType | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let gone = false;
    const near = new IntersectionObserver(
      (entries) => {
        if (!entries.some((e) => e.isIntersecting)) return;
        near.disconnect();
        import("./City").then(
          (m) => !gone && setCity(() => m.default),
          () => !gone && setFailed(true),
        );
      },
      { rootMargin: "200% 0px" },
    );
    near.observe(city.current!);
    return () => {
      gone = true;
      near.disconnect();
    };
  }, []);

  return (
    <section id="projects" aria-labelledby="projects-title" data-nav-tone="dark" className="ct-track nb-under">
      <div ref={city} data-failed={failed || undefined} className="ct">
        <p className="sr-only">{projectsIntro.sub}</p>
        <Skyline
          bar={
            <>
              <p className="ct-told"><strong /> <span /> <b /></p>
              <span aria-hidden="true" className="ct-invite">Click to go inside</span>
              <button type="button" className="ct-btn ct-enter">Go inside</button>
            </>
          }
        >
          {City && <City section={city} />}
        </Skyline>
        {!City && (
          <ul className={failed ? "ct-list" : "sr-only"}>
            {projects.map((p) => (
              <li key={p.title}>
                <strong>{p.title}</strong> {p.city.line} {p.city.role}.{" "}
                {projectLinks(p).map((l) => (
                  <a key={l.href} href={l.href} target="_blank" rel="noopener noreferrer" aria-label={`${p.title}: ${l.label}`}>{l.label}</a>
                ))}
              </li>
            ))}
          </ul>
        )}
      </div>
      {!failed && <div aria-hidden="true" className="ct-stay" />}
    </section>
  );
}
