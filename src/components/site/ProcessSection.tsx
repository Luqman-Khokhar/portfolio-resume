import { process, processIntro } from "@/data/portfolio";
import { buildings } from "./processBuildings";
import "./process.css";

const STEPS = ["ps-plan", "ps-build", "ps-launch"];

const Building = ({ stage, className }: { stage: number; className: string }) => (
  <div aria-hidden="true" className={`ps-building ${className}`} dangerouslySetInnerHTML={{ __html: buildings[stage] }} />
);

/**
 * Three stairs, one per stage. The plot kept for the visitor in the city above grows on them: a plan, half built, open.
 * Large screens write each stage on its step; small ones show the stairs first, then the stages in the same colours. Nothing animates.
 */
export function ProcessSection() {
  return (
    <section id="process" data-nav-tone="dark" aria-labelledby="process-title" className="sheet-edge relative -mt-10 overflow-hidden bg-ink-deep text-paper md:-mt-16 [--edge:1rem] sm:[--edge:max(1.5rem,calc((100vw-100rem)/2+1.5rem))]">
      <div className="lg:grid">
        <div className="px-[--edge] pt-28 md:pt-32 lg:col-start-1 lg:row-start-1">
          <h2 id="process-title" className="font-display text-[clamp(2.5rem,6.4vw,7rem)] font-medium leading-[1] tracking-tight lg:max-w-[6.2em] lg:[text-wrap:balance]">
            {processIntro.heading}
          </h2>
          <p className="mt-4 text-xl leading-snug lg:mt-7">{processIntro.sub}</p>
        </div>

        <div aria-hidden="true" className="ps ps-small mt-44 grid grid-cols-3 items-end sm:mt-64 lg:hidden">
          {STEPS.map((step, i) => (
            <div key={step} className={`ps-step ${step}`}>
              <Building stage={i} className="left-[2%] w-[88%]" />
            </div>
          ))}
        </div>

        <ol className="ps lg:col-start-1 lg:row-start-1 lg:grid lg:items-end lg:pt-[26rem] lg:[grid-template-columns:calc((100%-2*var(--edge))/3+var(--edge))_1fr_calc((100%-2*var(--edge))/3+var(--edge))]">
          {process.map((step, i) => (
            <li key={step.title} className={`ps-step ${STEPS[i]} flex flex-col justify-between gap-8 px-[--edge] py-9 md:max-lg:grid md:max-lg:grid-cols-2 md:max-lg:items-end md:max-lg:gap-10 max-lg:!min-h-0 max-lg:before:hidden max-lg:after:hidden max-lg:last:pb-24 lg:pb-28 lg:pt-7 ${i > 0 ? "lg:pl-9" : ""} ${i < 2 ? "lg:pr-14" : ""}`}>
              <Building stage={i} className={`hidden w-[15rem] xl:w-[17.5rem] lg:block ${i < 2 ? "lg:right-[4.25rem]" : "lg:right-[calc(var(--edge)+2.75rem)]"}`} />
              <div>
                <h3 className="font-display text-6xl font-medium leading-[0.95] tracking-tight xl:text-7xl">{step.title}</h3>
                <p className="mt-3 max-w-md text-lg leading-relaxed [text-wrap:pretty]">{step.text}</p>
              </div>
              <p className="max-w-sm text-xl font-semibold leading-snug [text-wrap:pretty] xl:text-[1.375rem]">
                <span className="block font-normal">You get</span> {step.result}
              </p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
