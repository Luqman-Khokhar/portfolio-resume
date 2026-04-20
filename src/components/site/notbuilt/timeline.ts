// When things happen, in screens of scrolling from the moment the section is pinned under the menu.
// The page is built by the scroll itself (raw to pictures). After that each platform starts when its point is passed and runs on a clock.
export const STAGE = {
  raw: 0.1,
  layout: 0.48,
  type: 0.72,
  colour: 1.02,
  pictures: 1.16,
  web: 1.5,
  mobile: 2.15,
  desktop: 2.8,
  open: 3.55,
  end: 3.9,
} as const;

/** Where a click on Web, Mobile or Desktop takes the page. */
export const STOPS = [1.8, 2.45, 3.15] as const;
/** The built page with its cards: the resting point before the platforms. */
export const BUILT = 1.3;
/** Seconds one platform takes to become the next, and the folder to open. */
export const CHANGE_SECONDS = 0.8;
export const FOLDER_SECONDS = 0.65;

/** 0 is the page itself, then web, mobile and desktop. */
export const platformAt = (s: number) => (s < STAGE.web ? 0 : s < STAGE.mobile ? 1 : s < STAGE.desktop ? 2 : 3);

/** With reduced motion there is no in-between: plain page, built page, then the platforms. */
export const steppedScroll = (s: number) => (s < 0.3 ? Math.min(s, 0) : s < STAGE.web ? BUILT : s < STAGE.open ? s : STAGE.end);
