// The same parts, placed five ways: plain page, built page with cards, online store, phone app, desktop app.
// Everything is worked out in numbers first, because the parts travel between these places while the visitor scrolls.
import { CARDS, GROUPS, HEADLINES, WORDS, type HeadlinePart } from "./content";
import type { Ruler } from "./ruler";
import { clamp } from "./theme";

/** A line of text: its top left corner and font size. */
export type Spot = { x: number; y: number; f: number };
export type Box = { x: number; y: number; w: number; h: number };
export type Round = Box & { r: number };
export type Label = Round & { f: number };
/** A window or a screen, with its border. */
export type Frame = Round & { b: number };
export type HeadlineSpot = Partial<Box> & Spot;

/** Parts that exist on every screen. */
export type Scene = {
  words: Spot[];
  field: Box;
  button: Label;
  sheet: Frame;
  honey: Round;
  logo: { x: number; y: number; s: number };
  title: Spot;
  bar: Round;
};
export type CardPlace = Frame & { chrome: number; picture: Box; torn: number; words: Spot[] };
export type GroupPlace = { pill: Box & { f: number }; runsOn: Spot };
export type Page = Scene & { log: Spot; cards: CardPlace[]; groups: GroupPlace[] };
export type PlainPage = Page & { dots: (Spot & { t: string })[] };
export type Store = Scene & { headline: HeadlineSpot[]; k: number; chrome: number; head: number; shelf: number; itemW: number; itemH: number; gapX: number; gapY: number; top: number; pad: number; cols: number };
export type Phone = Scene & { headline: HeadlineSpot[]; k: number; after: number };
export type Desktop = Scene & {
  headline: HeadlineSpot[];
  k: number;
  titlebar: number;
  pad: number;
  row: number;
  picture: Box;
  side: { x: number; w: number };
  rowY: number;
  taskbar: number;
  buttonH: number;
  computer: Frame;
  screen: Box;
  stand: { w: number; h: number };
  folder: { x: number; y: number; s: number };
};
export type Layouts = { wide: boolean; plain: PlainPage; built: Page; store: Store; phone: Phone; desktop: Desktop };

export type Size = { rw: number; rh: number; extra: number; menu: number };
export type Dims = { W: number; H: number; Z: number; wide: boolean; menu: number; extra: number };

/** The drawing's own size. Very short screens and tablets get a drawing that is scaled to fit, and large monitors one that is scaled up. */
export function dimsOf({ rw, rh, extra, menu }: Size): Dims {
  const short = rh < 560 ? rh / 560 : 1;
  const wide = rw / short >= 780 && rw / rh > 1.05;
  const large = Math.min(rw / 1900, rh / 1000);
  const Z = wide ? (large > 1 ? large : Math.min(short, rw / 900)) : rw > 560 ? Math.max(short, Math.min(rw / 560, rh / 700)) : short;
  return { W: rw / Z, H: rh / Z, Z, wide, menu: menu / Z, extra: extra / Z };
}

/** The section's progress bar, in real pixels under the menu. Upright in the empty right margin; on phones flat, below everything else. */
export function progressBar({ rw, rh, menu }: Size, { wide, Z }: Dims) {
  const room = rh - menu;
  const large = Math.max(1, Z);
  const long = wide ? clamp(room * 0.18, 72, 150 * large) : 96;
  return wide ? { x: rw * 0.9775 - 1.5 * large, y: (room - long) / 2, w: 3 * large, h: long } : { x: (rw - long) / 2, y: room - 6.5 * Z - 1.5, w: long, h: 3 };
}

const HEADLINE_GAP = 0.24;

/** Sets a platform's headline at size f. It breaks at the marked places, or with `wrap` wherever it must. */
export function setHeadline(ruler: Ruler, parts: HeadlinePart[], x: number, y: number, f: number, max: number, lineHeight: number, wrap: boolean) {
  const gap = HEADLINE_GAP * f;
  const widthOf = (p: HeadlinePart) => ("platform" in p ? ruler.sans(p.platform) * f * 0.46 + f * 0.56 : "text" in p ? ruler.display(p.text) * f : f * 0.84);
  const spots: HeadlineSpot[] = [];
  let cx = 0;
  let row = 0;
  let far = 0;
  parts.forEach((p, i) => {
    const w = widthOf(p);
    const next = parts[i + 1];
    // A picture never starts a line: it stays with the word before it.
    const need = w + (next && "icon" in next ? gap + widthOf(next) : 0);
    if (cx > 0 && !("icon" in p) && (wrap ? cx + need > max : p.stop)) {
      cx = 0;
      row++;
    }
    const top = y + row * f * lineHeight;
    spots.push(
      "platform" in p ? { x: x + cx, y: top + f * 0.15, w, h: f * 0.78, f: f * 0.46 }
      : "text" in p ? { x: x + cx, y: top, f }
      : { x: x + cx, y: top + f * 0.11, f: f * 0.84 },
    );
    cx += w;
    far = Math.max(far, cx);
    cx += gap;
  });
  return { spots, w: far, h: (row + 1) * f * lineHeight };
}

/** The largest size, from f down, at which a headline fits. */
function fitHeadline(ruler: Ruler, parts: HeadlinePart[], max: number, tall: number, f: number, lineHeight: number, wrap: boolean) {
  for (; f > 10; f *= 0.97) {
    const r = setHeadline(ruler, parts, 0, 0, f, max, lineHeight, wrap);
    if (r.w <= max && r.h <= tall) break;
  }
  return f;
}

export function makeLayouts(ruler: Ruler, dims: Dims, name: string, mark: string): Layouts {
  const { W, H, menu, wide, extra } = dims;
  const A = H - menu;
  const space = 0.25;
  const words = [...WORDS, name, mark];
  const m = wide ? W * 0.045 : 18;

  const lineWidth = (ids: number[]) => ids.reduce((sum, i) => sum + ruler.display(words[i]) + (i >= 5 ? 0 : space), 0);
  /** Puts words on one line and says where the line ends. */
  const line = (out: Spot[], ids: number[], x: number, y: number, f: number) => {
    for (const i of ids) {
      out[i] = { x, y, f };
      x += ruler.display(words[i]) * f + (i === 5 ? 0 : space * f);
    }
    return x;
  };
  // A long name gets a line of its own.
  const own = lineWidth([5, 6]) > 3.4;
  const fieldAround = (w: Spot[], fn: number): Box => ({ x: w[5].x - fn * 0.13, y: w[5].y - fn * 0.07, w: lineWidth([5, 6]) * fn + fn * 0.4, h: fn * 1.2 });

  /** The question on two lines (three with a long name). The breaks are the same everywhere, so it moves as one block. */
  const heading = (x: number, y: number, f: number, max: number) => {
    const w: Spot[] = [];
    const lh = 0.99;
    const fits = max / (own ? Math.max(lineWidth([0, 1, 2]), lineWidth([3, 4])) : lineWidth([3, 4]) + 0.1 + lineWidth([5, 6]) + 0.3);
    const z = Math.min(own ? f * 0.68 : f, fits);
    const top = y + (own ? 0 : f - z);
    line(w, [0, 1, 2], x, top, z);
    const after = line(w, [3, 4], x, top + z * lh, z) + z * 0.1;
    const fn = own ? Math.min(z, max / (lineWidth([5, 6]) + 0.4)) : z;
    line(w, [5, 6], own ? x + fn * 0.13 : after, own ? top + z * lh * 2 + z * 0.1 : top + z * lh, fn);
    return {
      words: w,
      field: fieldAround(w, fn),
      h: own ? z * lh * 2 + fn * 1.2 : z * 2,
      right: Math.max(...w.map((q, i) => q.x + ruler.display(words[i]) * q.f)) - x,
    };
  };

  const built = makeBuilt();
  const plain = makePlain();
  const store = makeStore();
  const phone = makePhone();
  const desktop = makeDesktop();
  // Parts that only appear later wait where they will first be seen.
  for (const page of [plain, built]) Object.assign(page, { logo: store.logo, title: store.title, bar: store.bar, sheet: built.sheet, honey: built.honey });
  return { wide, plain, built, store, phone, desktop };

  /** The question across the whole page, then a card for everything I build. */
  function makeBuilt(): Page {
    const y1 = menu + (wide ? A * 0.042 : 14);
    const inner = W - m * 2;
    const logY = H - (wide ? A * 0.034 + 16 : 28);
    let w: Spot[] = [];
    let field: Box;
    if (wide) {
      const five = lineWidth([0, 1, 2, 3, 4]);
      const tail = lineWidth([5, 6]);
      const z = own ? Math.min(inner / five, A * 0.125) : Math.min(inner / (five + 0.1 + tail + 0.27), A * 0.185);
      const fn = own ? Math.min(z, inner / (tail + 0.4)) : z;
      const after = line(w, [0, 1, 2, 3, 4], m, y1, z) + z * 0.1;
      const nameY = own ? y1 + z * 1.08 : y1;
      line(w, [5, 6], own ? m + fn * 0.13 : after, nameY, fn);
      field = fieldAround(w, fn);
    } else {
      const largest = heading(m, y1, 64, inner).words[0].f;
      ({ words: w, field } = heading(m, y1, largest, inner));
    }

    const g = wide ? clamp(inner * 0.0115, 10, 22) : 8;
    const top = field.y + field.h;
    const phoneW = wide ? Math.min((H - top) * 0.32, inner * 0.155) : 0;
    const gx = inner * 0.026;
    const cw = (inner - gx * 2 - phoneW * 2 - clamp(inner * 0.0115, 10, 22) * 2) / 3.12;
    const longest = Math.max(...GROUPS.map((q) => ruler.sans(q.name) + 1.9 + ruler.sans(q.runsOn)));
    const lf = wide ? Math.min(clamp(A * 0.026, 15, 32), (cw * 1.12) / longest) : 14;
    const ph = lf * 1.7;
    const boxes: Box[] = [];
    const groups: GroupPlace[] = [];
    const group = (i: number, x: number, y: number, below = false) => {
      const pw = ruler.sans(GROUPS[i].name) * lf + lf * 1.3;
      groups[i] = {
        pill: { x, y, w: pw, h: ph, f: lf },
        runsOn: below ? { x, y: y + ph + 5, f: Math.min(13, (inner - g) / 2 / ruler.sans(GROUPS[2].runsOn)) } : { x: x + pw + lf * 0.6, y: y + (ph - lf) / 2, f: lf },
      };
    };
    let button: Label;
    if (wide) {
      const ty = top + A * 0.04;
      const ct = ty + ph + A * 0.018;
      const cb = logY - A * 0.026;
      const hb = cb - ct;
      const phoneH = Math.min(hb * 0.88, phoneW * 2.1);
      const dw = cw * 1.12;
      const ch = (hb - g) / 2;
      const bh = clamp(A * 0.1, 48, 130);
      const dh = (hb - bh - g * 2) / 2;
      const px = m + cw * 2 + g + gx;
      const dx = W - m - dw;
      const lean = cw * 0.12;
      group(0, m, ty);
      group(1, px, ty);
      group(2, dx, ty);
      boxes.push(
        { x: m, y: ct, w: cw - lean, h: ch },
        { x: m + cw - lean + g, y: ct, w: cw + lean, h: ch },
        { x: m, y: ct + ch + g, w: cw + lean, h: ch },
        { x: m + cw + lean + g, y: ct + ch + g, w: cw - lean, h: ch },
        { x: px, y: ct, w: phoneW, h: phoneH },
        { x: px + phoneW + g, y: cb - phoneH, w: phoneW, h: phoneH },
        { x: dx, y: ct, w: dw, h: dh },
        { x: dx, y: ct + dh + g, w: dw, h: dh },
      );
      button = { x: dx, y: cb - bh, w: dw, h: bh, r: 18, f: clamp(bh * 0.36, 18, 44) };
    } else {
      const bh = H < 700 ? 46 : 52;
      const by = logY - 12 - bh;
      const ty = top + 11;
      const row = (by - 12 - ty - (ph + 7) - (ph + 25) - 14 - g * 2) / 4;
      const half = (inner - g) / 2;
      const t1 = ty + ph + 7;
      const t2 = t1 + row * 2 + g + 14;
      const t3 = t2 + ph + 25;
      const hw = Math.min((half - g) / 2, (row * 2 + g) / 1.7);
      const dx = m + hw * 2 + g * 2;
      const dw = W - m - dx;
      group(0, m, ty);
      group(1, m, t2, true);
      group(2, dx, t2, true);
      boxes.push(
        { x: m, y: t1, w: half, h: row },
        { x: m + half + g, y: t1, w: half, h: row },
        { x: m, y: t1 + row + g, w: half, h: row },
        { x: m + half + g, y: t1 + row + g, w: half, h: row },
        { x: m, y: t3, w: hw, h: row * 2 + g },
        { x: m + hw + g, y: t3, w: hw, h: row * 2 + g },
        { x: dx, y: t3, w: dw, h: row },
        { x: dx, y: t3 + row + g, w: dw, h: row },
      );
      button = { x: m, y: by, w: inner, h: bh, r: 18, f: 20 };
    }

    // Names are set at one size per platform: the largest that suits all of its cards.
    const shells = boxes.map((c, i) => {
      const isPhone = CARDS[i].platform === 1;
      const longestWord = Math.max(...CARDS[i].words.map(ruler.display));
      const b = isPhone ? clamp(c.w * 0.04, 4, 11) : 0;
      const chrome = isPhone ? c.w * 0.2 + b : clamp(c.h * 0.11, 9, 30);
      const pad = isPhone ? b + c.w * 0.07 : clamp(c.w * 0.06, 9, 24);
      const body = c.h - chrome;
      const beside = !isPhone && c.w / body > 1.4;
      const size =
        isPhone ? (c.w - pad * 2) / Math.max(longestWord, 2.6)
        : beside ? Math.min(body * 0.28, (c.w * 0.56 - pad) / longestWord)
        : Math.min(body * 0.17, (c.w - pad * 2) / longestWord);
      return { ...c, b, r: isPhone ? c.w * 0.17 : wide ? 20 : 13, chrome, pad, body, longestWord, size, isPhone };
    });
    const sizes = [0, 1, 2].map((p) => Math.min(99, ...shells.filter((_, i) => CARDS[i].platform === p).map((c) => c.size)));
    const cards = shells.map((c, i): CardPlace => {
      const f = sizes[CARDS[i].platform];
      const nameY = c.chrome + (c.isPhone ? 0 : clamp(c.body * 0.09, 6, 22));
      const after = nameY + f * CARDS[i].words.length + f * 0.35;
      let picture: Box;
      if (c.isPhone) picture = { x: c.b, y: after, w: c.w - c.b * 2, h: c.h - c.b - after };
      else {
        // The biggest picture that fits, either under the name or beside it.
        const x0 = c.pad + c.longestWord * f + (wide ? 14 : 7);
        const under = c.h - after;
        const beside = Math.min(c.body * 0.92, (c.w - x0) * 0.75);
        const h = Math.min(Math.max(under, beside), c.w * 0.7);
        const pw = h / 0.75;
        picture = { x: under > beside ? c.w - pw : Math.max(x0, c.w - pw), y: c.h - h, w: pw, h };
      }
      return { x: c.x, y: c.y, w: c.w, h: c.h, r: c.r, b: c.b, chrome: c.chrome, picture, torn: wide ? 30 : 18, words: CARDS[i].words.map((_, j) => ({ x: c.pad, y: nameY + j * f, f })) };
    });
    // The page runs past the visible height by `extra`: that part shows when a phone hides its address bar.
    return { words: w, field, log: { x: m, y: logY, f: 16 }, cards, groups, button, sheet: { x: 0, y: 0, w: W, h: H + extra, r: 0, b: 0 }, honey: { x: 0, y: 0, w: W, h: H + extra, r: 0 } } as Page;
  }

  /** The same words the way a browser shows them without any styling. Lines break where the built page breaks them, so nothing crosses. */
  function makePlain(): PlainPage {
    const w: Spot[] = [];
    let x = 8;
    let y = menu + 21;
    const put = (i: number, ww: number) => {
      if ((i === 3 && !wide) || (i === 5 && own) || x + ww > W - 8) {
        x = 8;
        y += 37;
      }
      w[i] = { x, y, f: 32 };
      x += ww + 8;
    };
    WORDS.forEach((t, i) => put(i, ruler.times(t, true) * 32));
    const fw = Math.max(150, ruler.arial(name) * 13.33 + 14);
    put(5, fw);
    const field = { x: w[5].x, y: w[5].y + 8, w: fw, h: 22 };
    w[5] = { x: field.x + 5, y: field.y + 4, f: 13.33 };
    w[6] = { x: field.x + fw + 3, y: field.y - 8, f: 32 };

    const logY = field.y - 8 + 37 + 21;
    const dots: PlainPage["dots"] = [];
    const cards: CardPlace[] = [];
    const groups: GroupPlace[] = [];
    let row = logY + 34;
    GROUPS.forEach((q, i) => {
      const gw = ruler.times(q.name) * 16;
      dots.push({ x: 28, y: row, f: 16, t: "•" });
      groups[i] = { pill: { x: 48, y: row - 1, w: gw, h: 18, f: 16 }, runsOn: { x: 48 + gw + 8, y: row, f: 16 } };
      row += 19;
      CARDS.forEach((c, j) => {
        if (c.platform !== i) return;
        dots.push({ x: 68, y: row, f: 16, t: "◦" });
        const first = ruler.times(`${c.words[0]} `) * 16;
        cards[j] = {
          x: 88, y: row - 1, w: 26 + ruler.times(c.words.join(" ")) * 16, h: 20, r: 0, b: 0, chrome: 0, torn: 16,
          picture: { x: 0, y: 1, w: 16, h: 16 },
          words: c.words.map((_, k) => ({ x: 20 + k * first, y: 1, f: 16 })),
        };
        row += 19;
      });
      row += 3;
    });
    return { words: w, field, log: { x: 8, y: logY, f: 16 }, cards, groups, dots, button: { x: 8, y: row + 14, w: 86, h: 22, r: 3, f: 13.33 } } as PlainPage;
  }

  /** A headline above the scene, on narrow screens. */
  function captionOf(i: number, tall: number, f: number) {
    const size = fitHeadline(ruler, HEADLINES[i], W - 36, tall, f, 1.1, true);
    return setHeadline(ruler, HEADLINES[i], 18, menu + 14, size, W - 36, 1.1, true);
  }

  /** Web: an online store in a browser. */
  function makeStore(): Store {
    let headline: HeadlineSpot[];
    let wy: number;
    if (wide) {
      const parts = HEADLINES[0].map((q) => ({ ...q, stop: false }));
      const y = menu + A * 0.032;
      const f = fitHeadline(ruler, parts, W - m * 2, 99, A * 0.075, 1, false);
      headline = setHeadline(ruler, parts, m, y, f, W, 1, false).spots;
      wy = y + f + A * 0.036;
    } else {
      const say = captionOf(0, 96, 31);
      headline = say.spots;
      wy = menu + 14 + say.h + 12;
    }
    const wx = wide ? m : 10;
    const ww = W - wx * 2;
    const wh = H - wy - (wide ? A * 0.042 : 14);
    const k = wide ? Math.min(ww / 1310, wh / 652) : Math.min(ww / 370, wh / 590);
    const chrome = (wide ? 78 : 40) * k;
    const head = (wide ? 62 : 92) * k;
    const pad = (wide ? 34 : 14) * k;
    const cx = wx + pad;
    const inner = ww - pad * 2;
    const y0 = wy + chrome + head;
    const banner = (wide ? 178 : 156) * k;
    const h = wide ? heading(cx, y0 + 22 * k, 68 * k, inner - 260 * k) : heading(cx, y0 + 12 * k, 39 * k, inner);
    const shelf = wy + wh - y0 - banner;
    const logo = (wide ? 34 : 30) * k;
    const nameRow = wide ? head : 46 * k;
    const nf = Math.min((wide ? 23 : 19) * k, ((wide ? 190 : 210) * k) / ruler.display(name === "you" ? "Your store" : name));
    const cols = wide ? 4 : 2;
    const gapX = (wide ? 20 : 12) * k;
    const gapY = 10 * k;
    const top = (wide ? 24 : 13) * k;
    return {
      words: h.words,
      field: h.field,
      headline,
      button: { x: wide ? cx + inner - 200 * k : cx, y: wide ? y0 + (banner - 60 * k) / 2 : y0 + banner - 54 * k, w: (wide ? 200 : 150) * k, h: (wide ? 60 : 42) * k, r: 13 * k, f: (wide ? 21 : 17) * k },
      sheet: { x: wx, y: wy, w: ww, h: wh, r: 16 * k, b: 0 },
      honey: { x: wx, y: y0, w: ww, h: banner, r: 0 },
      logo: { x: cx, y: wy + chrome + (nameRow - logo) / 2, s: logo },
      title: { x: cx + logo + 11 * k, y: wy + chrome + (nameRow - nf) / 2, f: nf },
      bar: wide ? { x: cx + 262 * k, y: wy + chrome + 10 * k, w: inner - 380 * k, h: 42 * k, r: 21 * k } : { x: cx, y: wy + chrome + 47 * k, w: inner, h: 36 * k, r: 18 * k },
      k, chrome, head, shelf, gapX, gapY, top, pad, cols,
      itemW: (inner - gapX * (cols - 1)) / cols,
      itemH: (shelf - top - gapY * (cols === 2 ? 1 : 0) - (wide ? 20 : 11) * k) / (4 / cols),
    };
  }

  /** Mobile: one app with chat, a map and booking. */
  function makePhone(): Phone {
    let headline: HeadlineSpot[] = [];
    let sy = 0;
    if (!wide) {
      const say = captionOf(1, 70, 31);
      headline = say.spots;
      sy = menu + 14 + say.h + 12;
    }
    const room = wide ? Math.min(A * 0.94, 820) : H - sy - 14;
    const k = Math.min(room / 756, wide ? 9 : (W - 24) / 372);
    const sw = 372 * k;
    const sh = 756 * k;
    const sx = wide ? Math.min(W * 0.62, W * 0.955 - sw) : (W - sw) / 2;
    if (wide) {
      sy = menu + (A - sh) / 2;
      const max = sx - m - W * 0.04;
      const parts = HEADLINES[1].map((q, i) => ({ ...q, stop: i > 4 }));
      const f = fitHeadline(ruler, parts, max, A * 0.8, Math.min(W * 0.088, A * 0.16), 1.07, false);
      const h = setHeadline(ruler, parts, 0, 0, f, max, 1.07, false).h;
      headline = setHeadline(ruler, parts, m, menu + (A - h) / 2, f, max, 1.07, false).spots;
    } else sy += (room - sh) / 2;
    const b = 10 * k;
    const bx = sx + 24 * k;
    const by = sy + 122 * k;
    const h = heading(bx + 17 * k, by + 13 * k, 36 * k, 262 * k);
    const bubbleH = 13 * k + h.h + 13 * k + 44 * k + 14 * k;
    const bubbleW = Math.max(h.right + 38 * k, 214 * k);
    const nf = Math.min(19 * k, (210 * k) / ruler.display(name === "you" ? "Your app" : name));
    return {
      words: h.words,
      field: h.field,
      headline,
      button: { x: bx + 14 * k, y: by + bubbleH - 58 * k, w: bubbleW - 28 * k, h: 44 * k, r: 12 * k, f: 17 * k },
      sheet: { x: sx, y: sy, w: sw, h: sh, r: 54 * k, b },
      honey: { x: bx, y: by, w: bubbleW, h: bubbleH, r: 20 * k },
      logo: { x: sx + 26 * k, y: sy + 54 * k, s: 40 * k },
      title: { x: sx + 77 * k, y: sy + 57 * k, f: nf },
      bar: { x: sx + 22 * k, y: sy + sh - 72 * k, w: sw - 44 * k, h: 50 * k, r: 25 * k },
      k,
      after: by + bubbleH - sy - b,
    };
  }

  /** Desktop: a screen recorder on a computer. */
  function makeDesktop(): Desktop {
    const zone = wide ? clamp(A * 0.18, 92, 210) : 0;
    const say = wide ? null : captionOf(2, 96, 31);
    const cm = wide ? m : 10;
    const y0 = say ? menu + 14 + say.h + 12 : menu + Math.max(12, A * 0.03);
    const y1 = wide ? H - zone : H - 14;
    const mw = wide ? Math.min(W - cm * 2, (y1 - y0) * 1.74) : Math.min(W - cm * 2, (y1 - y0) / 1.17);
    const k = mw / (wide ? 1120 : 370);
    const foot = wide ? 0 : 76 * k;
    const mh = wide ? Math.min(y1 - y0, mw / 1.6) : clamp(y1 - y0 - 76 * k, mw * 0.9, mw * 1.1);
    const mx = (W - mw) / 2;
    const my = y0 + (y1 - y0 - mh - foot) * (wide ? 0.6 : 0.4);
    const bezel = (wide ? 13 : 9) * k;
    const taskbar = (wide ? 52 : 40) * k;
    const sx = mx + bezel;
    const sy = my + bezel;
    const sw = mw - bezel * 2;
    const sh = mh - bezel * 2;
    const wx = sx + (wide ? 116 : 8) * k;
    const wy = sy + (wide ? 26 : 8) * k;
    const ww = sw - (wide ? 146 : 16) * k;
    const wh = sh - taskbar - (wide ? 50 : 16) * k;
    const titlebar = (wide ? 40 : 28) * k;
    const pad = (wide ? 18 : 10) * k;
    const row = (wide ? 48 : 30) * k;
    const ph = wide ? wh - titlebar - pad * 3 - row : wh - titlebar - pad * 5 - row - 40 * k - 21 * k;
    const pw = wide ? Math.min(ph * 1.62, ww - pad * 3 - 270 * k) : ww - pad * 2;
    const px = wx + pad;
    const py = wy + titlebar + pad;
    const inset = (wide ? 26 : 12) * k;
    const hf = wide ? Math.min(ph * 0.24, pw * 0.145) : Math.min(ph * 0.36, 38 * k);
    const tall = heading(px + inset, 0, hf, pw - inset * 2).h;
    const h = heading(px + inset, py + ph - tall - (wide ? 24 : 9) * k, hf, pw - inset * 2);
    const sideX = px + pw + pad * 1.2;
    const sideW = wx + ww - pad - sideX;
    const nf = Math.min((wide ? 16 : 13) * k, (220 * k) / ruler.display(name === "you" ? "Screen recorder" : name));
    let headline = say?.spots ?? [];
    if (wide) {
      // The headline stands on both sides of the computer's foot.
      const left = HEADLINES[2].slice(0, 4).map((q, i) => ({ ...q, stop: i === 2 }));
      const right = HEADLINES[2].slice(4).map((q, i) => ({ ...q, stop: i === 1 }));
      const max = mw / 2 - 150 * k - 24;
      const f = Math.min(fitHeadline(ruler, left, max, zone, zone * 0.34, 1.06, false), fitHeadline(ruler, right, max, zone, zone * 0.34, 1.06, false));
      const ty = my + mh + (H - my - mh - f * 2.12) * 0.5;
      const rw = setHeadline(ruler, right, 0, 0, f, max, 1.06, false).w;
      headline = [...setHeadline(ruler, left, mx, ty, f, max, 1.06, false).spots, ...setHeadline(ruler, right, mx + mw - rw, ty, f, max, 1.06, false).spots];
    }
    const rowY = wide ? wy + wh - pad - row : py + ph + pad + 21 * k + pad;
    const buttonH = (wide ? 58 : 40) * k;
    return {
      words: h.words,
      field: h.field,
      headline,
      button: wide ? { x: sideX, y: py + ph - buttonH, w: sideW, h: buttonH, r: 13 * k, f: 21 * k } : { x: px, y: wy + wh - pad - buttonH, w: pw * 0.56, h: buttonH, r: 11 * k, f: 17 * k },
      sheet: { x: wx, y: wy, w: ww, h: wh, r: 12 * k, b: 0 },
      honey: { x: px, y: py, w: pw, h: ph, r: 10 * k },
      logo: { x: wx + (wide ? 10 : 7) * k, y: wy + titlebar * 0.2, s: titlebar * 0.6 },
      title: { x: wx + (wide ? 10 : 7) * k + titlebar * 0.6 + 9 * k, y: wy + (titlebar - nf) / 2, f: nf },
      bar: { x: px + (wide ? 62 : 0) * k, y: rowY, w: wide ? ww - pad * 2 - 62 * k - 84 * k : ww - pad * 2 - 52 * k, h: row, r: (wide ? 12 : 8) * k },
      k, titlebar, pad, row, rowY, taskbar, buttonH,
      picture: { x: px, y: py, w: pw, h: ph },
      side: { x: sideX, w: sideW },
      computer: { x: mx, y: my, w: mw, h: mh, r: (wide ? 24 : 18) * k, b: bezel },
      screen: { x: sx, y: sy, w: sw, h: sh - taskbar },
      stand: { w: (wide ? 300 : 170) * k, h: wide ? H - my - mh - Math.max(10, zone * 0.1) : foot },
      folder: wide ? { x: sx + 32 * k, y: sy + 126 * k, s: 52 * k } : { x: sx + 12 * k, y: sy + sh - taskbar + 6 * k, s: 28 * k },
    };
  }
}
