// Every picture is a small SVG kept as an image, in two versions: one that stands still and one that comes alive for a moment once it has loaded.
import { BLUE, DEEP, EMBER, INK, PAPER } from "./theme";

export type Picture = { still: string; live: string };

const uri = (svg: string) => `data:image/svg+xml,${encodeURIComponent(svg)}`;

const picture = (viewBox: string, fit: string, body: string, motion: string): Picture => {
  const svg = (css: string) =>
    uri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox}" preserveAspectRatio="${fit}"><style>@media (prefers-reduced-motion:no-preference){${css}}</style>${body}</svg>`);
  return { still: svg(""), live: svg(motion) };
};

const icon = (background: string, body: string, motion: string) => picture("0 0 100 100", "xMidYMid meet", `<path fill="${background}" d="M0 0h100v100H0z"/>${body}`, motion);

/** Small icons that sit between the words of a platform's headline. */
export const ICONS = {
  bag: icon(
    EMBER,
    `<g class="b"><path fill="#f6f2ea" d="M24 40h52l5 42H19z"/><path fill="none" stroke="#f6f2ea" stroke-width="6" stroke-linecap="round" d="M37 47V32a13 13 0 0 1 26 0v15"/></g>`,
    `.b{transform-origin:50px 82px;animation:a 1.3s 3 ease-in-out}@keyframes a{0%,60%,100%{transform:none}20%{transform:rotate(-8deg)}40%{transform:rotate(8deg)}}`,
  ),
  chart: icon(
    PAPER,
    `<path stroke="#b9c9d6" stroke-width="3" d="M14 30h72M14 48h72M14 66h72"/><g class="g"><rect class="x" x="18" y="52" width="14" height="32" rx="3" fill="#08335e"/><rect class="x y" x="35.5" y="38" width="14" height="46" rx="3" fill="#2f7ab8"/><rect class="x z" x="53" y="45" width="14" height="39" rx="3" fill="#f7b836"/><rect class="x w" x="70.5" y="20" width="14" height="64" rx="3" fill="#ed3f1c"/></g><path stroke="#042039" stroke-width="4" stroke-linecap="round" d="M13 85h75"/>`,
    `.x{transform-origin:50px 84px;animation:a 2.2s 3 ease-in-out}.y{animation-delay:.12s}.z{animation-delay:.24s}.w{animation-delay:.36s}@keyframes a{0%,45%,100%{transform:none}22%{transform:scaleY(.55)}}`,
  ),
  calendar: icon(
    INK,
    `<rect x="17" y="22" width="66" height="62" rx="9" fill="#f6f2ea"/><path fill="#ed3f1c" d="M26 22h48a9 9 0 0 1 9 9v9H17v-9a9 9 0 0 1 9-9z"/><path stroke="#f6f2ea" stroke-width="6" stroke-linecap="round" d="M34 15v13M66 15v13"/><g fill="#b9c9d6"><rect x="25" y="47" width="12" height="11" rx="2.5"/><rect x="44" y="47" width="12" height="11" rx="2.5"/><rect x="63" y="47" width="12" height="11" rx="2.5"/><rect x="25" y="65" width="12" height="11" rx="2.5"/></g><g class="b"><rect x="43" y="61" width="34" height="19" rx="5" fill="#f7b836"/><path class="t" fill="none" stroke="#042039" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="24" d="M53 70.5l5 4.5 9-9.5"/></g>`,
    `.t{animation:a 2.4s 3}@keyframes a{0%,12%{stroke-dashoffset:24}32%,100%{stroke-dashoffset:0}}`,
  ),
  chat: icon(
    EMBER,
    `<path fill="#f7b836" d="M44 17h34a9 9 0 0 1 9 9v17a9 9 0 0 1-9 9v10L67 52H44a9 9 0 0 1-9-9V26a9 9 0 0 1 9-9z"/><path fill="#f6f2ea" d="M22 38h38a9 9 0 0 1 9 9v17a9 9 0 0 1-9 9H36L24 85V73h-2a9 9 0 0 1-9-9V47a9 9 0 0 1 9-9z"/><g fill="#042039"><circle class="d" cx="28" cy="55.5" r="4.6"/><circle class="d e" cx="41" cy="55.5" r="4.6"/><circle class="d f" cx="54" cy="55.5" r="4.6"/></g>`,
    `.d{animation:a 1.2s 3 ease-in-out}.e{animation-delay:.15s}.f{animation-delay:.3s}@keyframes a{0%,60%,100%{transform:none}30%{transform:translateY(-7px)}}`,
  ),
  map: icon(
    BLUE,
    `<path fill="#13497b" d="M0 0h32v26H0zM45 0h55v18L45 27zM0 40h32v36H0z"/><path fill="#8cc0a4" d="M45 41l55-9v33H45zM45 79h26v21H45z"/><path fill="#13497b" d="M0 89h32v11H0zM84 79h16v21H84z"/><ellipse class="s" cx="58" cy="76" rx="11" ry="4" fill="#042039" opacity=".45"/><g class="p"><path fill="#ed3f1c" d="M58 20c13 0 22 9 22 21 0 15-15 24-22 35-7-11-22-20-22-35 0-12 9-21 22-21z"/><circle cx="58" cy="42" r="8.5" fill="#f6f2ea"/></g>`,
    `.p{animation:a 1.3s 3 cubic-bezier(.3,0,.4,1)}.s{transform-origin:58px 76px;animation:b 1.3s 3 cubic-bezier(.3,0,.4,1)}@keyframes a{0%,55%,100%{transform:none}28%{transform:translateY(-12px)}}@keyframes b{0%,55%,100%{transform:none}28%{transform:scale(.6)}}`,
  ),
  record: icon(
    DEEP,
    `<circle cx="50" cy="50" r="31" fill="none" stroke="#f6f2ea" stroke-width="6"/><circle class="r" cx="50" cy="50" r="18" fill="#ed3f1c"/>`,
    `.r{animation:a 1.2s 4 ease-in-out}@keyframes a{50%{opacity:.35}}`,
  ),
} satisfies Record<string, Picture>;

const CORNER = "xMaxYMax meet";

/** The pictures on the cards. */
export const SCENES = {
  websites: picture(
    "0 0 200 150",
    CORNER,
    `<clipPath id="k"><path d="M30 10h170v140H14V26a16 16 0 0 1 16-16z"/></clipPath><g clip-path="url(#k)"><path fill="#2f7ab8" d="M14 10h186v140H14z"/><circle class="s" cx="156" cy="50" r="21" fill="#f7b836"/><path fill="#8cc0a4" d="M14 116c32-32 64-32 98-6s58 8 88-16v56H14z"/><path fill="#08335e" d="M14 140c44-24 96-22 186-4v14H14z"/></g><rect x="32" y="30" width="72" height="11" rx="5.5" fill="#f6f2ea"/><rect x="32" y="48" width="48" height="11" rx="5.5" fill="#f6f2ea"/><rect x="32" y="70" width="58" height="22" rx="11" fill="#ed3f1c"/><path class="c" fill="#ffffff" stroke="#042039" stroke-width="4" stroke-linejoin="round" d="M76 80v38l10-9 7 16 10-4-7-16 13-1z"/>`,
    `.s{animation:a 1.6s 1 cubic-bezier(.2,.9,.3,1)}@keyframes a{0%{transform:translateY(60px)}}.c{animation:b 1.2s .4s 1 both cubic-bezier(.3,0,.2,1)}@keyframes b{0%{transform:translate(70px,30px)}70%{transform:none}82%{transform:scale(.94)}}`,
  ),
  stores: picture(
    "0 0 200 150",
    CORNER,
    `<path fill="none" stroke="#f7b836" stroke-width="7" d="M30 92V80a16 16 0 0 1 32 0v12"/><path fill="#f7b836" d="M14 86h64l7 64H7z"/><g class="b"><path fill="none" stroke="#f6f2ea" stroke-width="9" d="M106 58V40a27 27 0 0 1 54 0v18"/><path fill="#f6f2ea" d="M84 50h98l13 100H71z"/><path fill="#ed3f1c" d="M133 122l-20-20c-11-12 7-29 20-13 13-16 31 1 20 13z"/></g>`,
    `.b{transform-origin:133px 150px;animation:a 1.3s 2 ease-in-out}@keyframes a{0%,60%,100%{transform:none}20%{transform:rotate(-5deg)}40%{transform:rotate(5deg)}}`,
  ),
  panels: picture(
    "0 0 200 150",
    CORNER,
    `<circle cx="42" cy="66" r="25" fill="none" stroke="#2f7ab8" stroke-width="14"/><circle cx="42" cy="66" r="25" fill="none" stroke="#f7b836" stroke-width="14" stroke-dasharray="98 160" transform="rotate(-90 42 66)"/><g fill="#2f7ab8"><rect x="12" y="112" width="60" height="9" rx="4.5"/><rect x="12" y="130" width="40" height="9" rx="4.5"/></g><g><rect class="x" x="90" y="96" width="17" height="60" rx="5" fill="#2f7ab8"/><rect class="x y" x="113" y="64" width="17" height="92" rx="5" fill="#f6f2ea"/><rect class="x z" x="136" y="82" width="17" height="74" rx="5" fill="#2f7ab8"/><rect class="x w" x="159" y="42" width="17" height="114" rx="5" fill="#f7b836"/><rect class="x v" x="182" y="16" width="17" height="140" rx="5" fill="#ed3f1c"/></g>`,
    `.x{transform-origin:100px 150px;animation:a 1s 1 both cubic-bezier(.2,1.2,.4,1)}.y{animation-delay:.08s}.z{animation-delay:.16s}.w{animation-delay:.24s}.v{animation-delay:.32s}@keyframes a{0%{transform:scaleY(.1)}}`,
  ),
  booking: picture(
    "0 0 200 150",
    CORNER,
    `<path fill="#f6f2ea" d="M46 24h154v126H30V40a16 16 0 0 1 16-16z"/><path fill="#ed3f1c" d="M46 24h154v30H30V40a16 16 0 0 1 16-16z"/><path stroke="#042039" stroke-width="8" stroke-linecap="round" d="M66 14v20M116 14v20M166 14v20"/><g fill="#b9c9d6"><rect x="44" y="66" width="26" height="20" rx="5"/><rect x="80" y="66" width="26" height="20" rx="5"/><rect x="116" y="66" width="26" height="20" rx="5"/><rect x="152" y="66" width="26" height="20" rx="5"/><rect x="44" y="96" width="26" height="20" rx="5"/><rect x="152" y="96" width="26" height="20" rx="5"/><rect x="44" y="126" width="26" height="20" rx="5"/><rect x="152" y="126" width="26" height="20" rx="5"/></g><rect x="78" y="93" width="66" height="50" rx="10" fill="#f7b836"/><path class="t" fill="none" stroke="#042039" stroke-width="8" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="54" d="M96 118l11 11 20-22"/>`,
    `.t{animation:a 1.1s .3s 1 both}@keyframes a{0%{stroke-dashoffset:54}60%,100%{stroke-dashoffset:0}}`,
  ),
  chat: picture(
    "0 0 200 270",
    "xMidYMax meet",
    `<path fill="#f6f2ea" d="M36 8h84a22 22 0 0 1 0 50H14V30A22 22 0 0 1 36 8z"/><g stroke-width="7" stroke-linecap="round"><path stroke="#8ea1b1" d="M34 26h76M34 41h48"/><path class="q" fill="#f7b836" stroke="none" d="M80 72h84a22 22 0 0 1 22 22v28H80a25 25 0 0 1 0-50z"/><path class="q" stroke="#042039" d="M82 90h82M82 105h54"/></g><g class="r"><path fill="#f6f2ea" d="M36 136h62a22 22 0 0 1 0 48H14v-26a22 22 0 0 1 22-22z"/><g fill="#042039"><circle class="d" cx="44" cy="160" r="6"/><circle class="d e" cx="66" cy="160" r="6"/><circle class="d f" cx="88" cy="160" r="6"/></g></g><rect x="14" y="208" width="172" height="44" rx="22" fill="#13497b"/><path stroke="#6fa6d3" stroke-width="7" stroke-linecap="round" d="M36 230h62"/><circle cx="164" cy="230" r="17" fill="#ed3f1c"/><path fill="none" stroke="#ffffff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" d="M164 238v-16M157 228l7-7 7 7"/>`,
    `.d{animation:a 1.2s 3 ease-in-out}.e{animation-delay:.15s}.f{animation-delay:.3s}@keyframes a{0%,60%,100%{transform:none}30%{transform:translateY(-8px)}}`,
  ),
  maps: picture(
    "0 0 200 270",
    "xMidYMid slice",
    `<path fill="#2f7ab8" d="M-60 0h320v270H-60z"/><path fill="#13497b" d="M-60 0h100v52H-60zM56 0h88v38L56 50zM160 0h100v30l-100 7zM-60 68h100v74H-60zM56 66l88-13v89H56zM-60 158h100v112H-60zM160 158h100v52H160z"/><path fill="#8cc0a4" d="M160 52l100-8v98H160zM56 158h88v52H56z"/><path fill="#13497b" d="M56 226h88v44H56zM160 226h100v44H160z"/><path fill="none" stroke="#f7b836" stroke-width="8" stroke-linecap="round" stroke-dasharray="1 15" d="M48 236V150h104V92"/><circle cx="48" cy="238" r="12" fill="#f6f2ea" stroke="#042039" stroke-width="6"/><g class="p"><path fill="#ed3f1c" d="M152 22c21 0 35 15 35 34 0 24-23 36-35 56-12-20-35-32-35-56 0-19 14-34 35-34z"/><circle cx="152" cy="56" r="13" fill="#f6f2ea"/></g>`,
    `.p{animation:a 1.3s 3 cubic-bezier(.3,0,.4,1)}@keyframes a{0%,55%,100%{transform:none}28%{transform:translateY(-16px)}}`,
  ),
  recorders: picture(
    "0 0 200 150",
    CORNER,
    `<circle cx="134" cy="56" r="42" fill="none" stroke="#f6f2ea" stroke-width="9"/><circle class="r" cx="134" cy="56" r="25" fill="#ed3f1c"/><rect x="8" y="116" width="46" height="24" rx="6" fill="#f7b836"/><rect x="58" y="116" width="34" height="24" rx="6" fill="#8cc0a4"/><rect x="96" y="116" width="58" height="24" rx="6" fill="#2f7ab8"/><rect x="158" y="116" width="34" height="24" rx="6" fill="#ed3f1c"/><path class="h" stroke="#f6f2ea" stroke-width="5" stroke-linecap="round" d="M112 110v36"/>`,
    `.r{animation:a 1.2s 4 ease-in-out}@keyframes a{50%{opacity:.35}}.h{animation:b 2.6s 1 linear}@keyframes b{0%{transform:translateX(-100px)}}`,
  ),
  offline: picture(
    "0 0 200 150",
    CORNER,
    `<path fill="#08335e" d="M80 50h40l13 15h67v85H70V60a10 10 0 0 1 10-10z"/><path fill="#ffffff" d="M92 34h84a6 6 0 0 1 6 6v60H86V40a6 6 0 0 1 6-6z"/><path stroke="#b9c9d6" stroke-width="7" stroke-linecap="round" d="M102 52h62M102 68h40"/><path fill="#f7b836" d="M80 82h120v68H70V92a10 10 0 0 1 10-10z"/><path class="t" fill="none" stroke="#042039" stroke-width="9" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="62" d="M114 116l14 14 25-28"/><g fill="none" stroke="#08335e" stroke-width="8" stroke-linecap="round"><path d="M6 98a42 42 0 0 1 56 0M18 113a24 24 0 0 1 32 0"/></g><circle cx="34" cy="129" r="6" fill="#08335e"/><path stroke="#d5e2ec" stroke-width="18" d="M4 84l58 54"/><path stroke="#ed3f1c" stroke-width="8" stroke-linecap="round" d="M6 86l54 50"/>`,
    `.t{animation:a 1.1s .3s 1 both}@keyframes a{0%{stroke-dashoffset:62}60%,100%{stroke-dashoffset:0}}`,
  ),
} satisfies Record<string, Picture>;

const item = (body: string) => uri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">${body}</svg>`);

/** What the store sells. The visitor's initial is printed on each thing. */
export const GOODS = {
  mug: item(`<path fill="none" stroke="#f6f2ea" stroke-width="8" d="M64 38h9a10 10 0 0 1 10 10v8a10 10 0 0 1-10 10h-9"/><path fill="#f6f2ea" d="M19 26h48v46a10 10 0 0 1-10 10H29a10 10 0 0 1-10-10z"/>`),
  tote: item(`<path fill="none" stroke="#f7b836" stroke-width="6" d="M36 46V30a14 14 0 0 1 28 0v16"/><path fill="#f7b836" d="M22 40h56l6 48H16z"/>`),
  shirt: item(`<path fill="#042039" d="M36 16L18 24 6 45l16 9 6-7v41h44V47l6 7 16-9-12-21-18-8c-5 9-23 9-28 0z"/>`),
  cap: item(`<circle cx="47" cy="21" r="4" fill="#042039"/><path fill="#ed3f1c" d="M14 62c0-24 13-39 33-39s33 15 33 39z"/><path fill="#042039" d="M14 60h66c10 0 16 5 16 11 0 3-3 4-8 3-20-5-48-5-68-3-5 .600-6-3-6-11z"/>`),
};
