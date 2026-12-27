// When things happen, in screens of scrolling from the moment the section is pinned under the menu.
// The page is built by the scroll itself (raw to pictures). After that each platform starts when its point is passed and runs on a clock.
export const STAGE = {
  raw: 0.14,
  layout: 0.65,
  type: 0.96,
  colour: 1.33,
  pictures: 1.5,
  web: 2.12,
  mobile: 3.16,
  desktop: 4.2,
  open: 5.3,
  end: 5.6,
} as const;

/** Where a click on Web, Mobile or Desktop takes the page. */
export const STOPS = [2.54, 3.58, 4.64] as const;
/** The built page with its cards: the resting point before the platforms. */
export const BUILT = 1.75;
/** Seconds one platform takes to become the next, and the folder to open. */
export const CHANGE_SECONDS = 0.85;
export const FOLDER_SECONDS = 0.8;

/** After this section Work stands still for so many screens: the height of .ct-stay in city/skyline.css. The wheel keeps the same pace there. */
export const WORK_STAY = 0.7;

/**
 * The pace, in screens per second. A normal swipe on a touchpad is worth more than a screen, too much for a scene that has to be read.
 * So inside the section the wheel moves the page no faster than WHEEL, and what is left of a hard swipe beyond AHEAD is dropped.
 * LIGHTS is slower: while the lights of Work come on, which takes two seconds, even the hardest swipe does not reach the end of its stay.
 * PLAY is the same limit for the drawing itself, for scrolling that a page cannot slow down, such as a finger on a phone.
 */
export const WHEEL = { down: 0.7, up: 1.6, ahead: 0.42 } as const;
export const LIGHTS = 0.25;
export const PLAY = { down: 1.05, up: 2.4 } as const;

/** 0 is the page itself, then web, mobile and desktop. */
export const platformAt = (s: number) => (s < STAGE.web ? 0 : s < STAGE.mobile ? 1 : s < STAGE.desktop ? 2 : 3);

/** With reduced motion there is no in-between: plain page, built page, then the platforms. */
export const steppedScroll = (s: number) => (s < 0.5 ? Math.min(s, 0) : s < STAGE.web ? BUILT : s < STAGE.open ? s : STAGE.end);
