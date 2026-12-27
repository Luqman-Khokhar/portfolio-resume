import { menuHeight } from "./scale";

export type Page = { menu: number; sections: { el: Element; top: number; height: number }[] };

let page: Page | null = null;
let main: Element | null = null;
let watch: ResizeObserver | null = null;

const forget = () => {
  page = null;
};

/**
 * Where every section stands on the page, from the top of the document. Measured once, and again only after the page got another size:
 * the scroll handlers ask for this on every event, and measuring there makes the browser lay the page out an extra time per frame.
 */
export function pageNow(): Page {
  if (page && main?.isConnected) return page;
  const found = document.querySelector("main");
  if (found !== main || !watch) {
    watch?.disconnect();
    if (!watch) window.addEventListener("resize", forget);
    watch = new ResizeObserver(forget);
    main = found;
    if (main) watch.observe(main);
  }
  const y = window.scrollY;
  page = {
    menu: menuHeight(),
    sections: [...(main?.children ?? [])].map((el) => {
      const box = el.getBoundingClientRect();
      return { el, top: box.top + y, height: box.height };
    }),
  };
  return page;
}
