// The services section starts as an unstyled page, and the site's menu loses its styling with it.
// The section says how far the page is built; the menu draws itself accordingly.
export type RawMenuState = { on: boolean; layout: number; type: number; colour: number };

const OFF: RawMenuState = { on: false, layout: 0, type: 0, colour: 0 };
let last = OFF;
let draw: ((state: RawMenuState) => void) | null = null;

export function setRawMenu(state: RawMenuState) {
  if (state.on === last.on && state.layout === last.layout && state.type === last.type && state.colour === last.colour) return;
  last = state;
  draw?.(state);
}

export function onRawMenu(listener: (state: RawMenuState) => void) {
  draw = listener;
  listener(last);
  return () => {
    if (draw === listener) draw = null;
  };
}
