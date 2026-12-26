// When things happen, in screens of scrolling from the moment the section is pinned under the menu.
// The page is built by the scroll itself (raw to pictures). After that each platform starts when its point is passed and runs on a clock.
export const STAGE = {
  raw: 0.2,
  layout: 0.95,
  type: 1.4,
  colour: 1.95,
  pictures: 2.2,
  web: 3,
  mobile: 4.2,
  desktop: 5.4,
  open: 6.65,
  end: 7,
} as const;

/** Where a click on Web, Mobile or Desktop takes the page. */
export const STOPS = [3.45, 4.65, 5.85] as const;
/** The built page with its cards: the resting point before the platforms. */
export const BUILT = 2.5;
/** Seconds one platform takes to become the next, and the folder to open. */
export const CHANGE_SECONDS = 1;
export const FOLDER_SECONDS = 0.8;

/**
 * The pace, in screens per second. A normal swipe on a touchpad is worth more than a screen, too much for a scene that has to be read.
 * So inside the section the wheel moves the page no faster than WHEEL, and what is left of a hard swipe beyond AHEAD is dropped.
 * PLAY is the same limit for the drawing itself, for scrolling that a page cannot slow down, such as a finger on a phone.
 */
export const WHEEL = { down: 0.65, up: 1.6, ahead: 0.3 } as const;
export const PLAY = { down: 0.95, up: 2.4 } as const;

/** 0 is the page itself, then web, mobile and desktop. */
export const platformAt = (s: number) => (s < STAGE.web ? 0 : s < STAGE.mobile ? 1 : s < STAGE.desktop ? 2 : 3);

/** With reduced motion there is no in-between: plain page, built page, then the platforms. */
export const steppedScroll = (s: number) => (s < 0.6 ? Math.min(s, 0) : s < STAGE.web ? BUILT : s < STAGE.open ? s : STAGE.end);
