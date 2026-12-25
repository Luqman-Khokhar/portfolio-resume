import { services } from "@/data/portfolio";
import { GOODS, ICONS, SCENES, type Picture } from "./pictures";
import { BLUE, DEEP, EMBER, HONEY, INK, MIST, PAPER, SAGE, STEEL } from "./theme";

/** The question, word by word. The visitor's name (or "you") and the question mark follow. */
export const WORDS = ["What", "can", "I", "build", "for"];

/** What the contact form calls each platform; the first is for a visitor who has not reached one yet. */
export const PROJECT_TYPES = ["", "Web app", "Mobile app", "Desktop app"];

/** One heading per platform on the built page: its name and where it runs. */
export const GROUPS = services.map((s) => ({ name: s.title, runsOn: s.runsOn }));

export type Card = { platform: 0 | 1 | 2; words: string[]; background: string; ink: string; picture: Picture };

const LOOKS = [
  [
    { background: PAPER, ink: DEEP, picture: SCENES.websites },
    { background: EMBER, ink: "#ffffff", picture: SCENES.stores },
    { background: INK, ink: PAPER, picture: SCENES.panels },
    { background: SAGE, ink: DEEP, picture: SCENES.booking },
  ],
  [
    { background: BLUE, ink: "#ffffff", picture: SCENES.chat },
    { background: PAPER, ink: DEEP, picture: SCENES.maps },
  ],
  [
    { background: DEEP, ink: PAPER, picture: SCENES.recorders },
    { background: MIST, ink: DEEP, picture: SCENES.offline },
  ],
];

/** One card per kind of software. A web card is a browser window, a mobile card a phone, a desktop card an app window. */
export const CARDS: Card[] = services.flatMap((s, p) => s.builds.map((name, i) => ({ platform: p as Card["platform"], words: name.split(" "), ...LOOKS[p][i] })));

/** A platform's headline: its name, words and small pictures. `stop` marks a good place to break the line. */
export type HeadlinePart = { platform: string; stop?: boolean } | { text: string; stop?: boolean } | { icon: Picture; stop?: boolean };

export const HEADLINES: HeadlinePart[][] = [
  [{ platform: GROUPS[0].name }, { text: "Websites," }, { text: "online stores," }, { icon: ICONS.bag }, { text: "admin panels,", stop: true }, { icon: ICONS.chart }, { text: "booking systems" }, { icon: ICONS.calendar }],
  [{ platform: GROUPS[1].name }, { text: "Chat," }, { icon: ICONS.chat }, { text: "map" }, { icon: ICONS.map }, { text: "and booking apps" }, { text: "for iPhone", stop: true }, { text: "and Android" }],
  [{ platform: GROUPS[2].name }, { text: "Offline tools," }, { text: "screen recorders" }, { icon: ICONS.record }, { text: "for Windows,", stop: true }, { text: "macOS and Linux" }],
];

/** The store's shelf. `print` is where the visitor's initial goes: middle x, middle y and size, in percent of the picture. */
export const SHELF = [
  { name: "Mug", finds: "mug cup coffee tea", background: EMBER, ink: EMBER, print: [43, 54, 25], picture: GOODS.mug },
  { name: "Tote bag", finds: "tote bag shopper cotton", background: INK, ink: DEEP, print: [50, 63, 27], picture: GOODS.tote },
  { name: "T-shirt", finds: "t-shirt tshirt tee shirt cotton", background: SAGE, ink: HONEY, print: [50, 53, 25], picture: GOODS.shirt },
  { name: "Cap", finds: "cap hat", background: MIST, ink: PAPER, print: [47, 45, 23], picture: GOODS.cap },
];

export type Topic = "map" | "book" | "chat";
export const CHAT: Record<Topic, { ask: string; answer: string }> = {
  map: { ask: "A map app", answer: "Like Saleem, my mosque finder on both app stores." },
  book: { ask: "A booking app", answer: "Pick a time." },
  chat: { ask: "A chat app", answer: "You are using one. I have built live chat into Chirpbyte and Kroolo too." },
};
export const TIMES_ON_OFFER = ["10:00", "11:30", "14:00"];

/** Which answer fits a message the visitor typed. */
export const topicOf = (message: string): Topic | "other" =>
  /\b(map|maps|location|nearby)\b/i.test(message) ? "map" : /\b(book|booking|appointment|calendar)\b/i.test(message) ? "book" : /\b(chat|message|messages)\b/i.test(message) ? "chat" : "other";

/** The clips on the recorder's timeline: one per step of the build. */
export const CLIPS = [
  { name: "Plain", background: PAPER, ink: DEEP },
  { name: "Layout", background: STEEL, ink: DEEP },
  { name: "Type", background: SAGE, ink: DEEP },
  { name: "Colour", background: HONEY, ink: DEEP },
  { name: "Web", background: BLUE, ink: "#ffffff" },
  { name: "Mobile", background: EMBER, ink: "#ffffff" },
];
