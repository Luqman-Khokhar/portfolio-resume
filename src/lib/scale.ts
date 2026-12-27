const root = () => getComputedStyle(document.documentElement);

/** One rem next to the usual 16px. Above 1 on large monitors, where index.css lets the whole page grow with the window. */
export const remScale = () => parseFloat(root().fontSize) / 16;

/** Height of the fixed menu in pixels. `--menu` is always written in rem. */
export const menuHeight = () => parseFloat(root().getPropertyValue("--menu")) * 16 * remScale();
