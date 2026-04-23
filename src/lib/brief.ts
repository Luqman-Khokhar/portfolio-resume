import { useSyncExternalStore } from "react";

/** What a visitor already said in Services. The contact form starts from it. */
export type Brief = { name: string; projectType: string; message: string };

const EMPTY: Brief = { name: "", projectType: "", message: "" };
let brief = EMPTY;
const listeners = new Set<() => void>();

export function setBrief(next: Brief) {
  brief = next;
  listeners.forEach((tell) => tell());
}

export const clearBrief = () => setBrief(EMPTY);

const subscribe = (tell: () => void) => {
  listeners.add(tell);
  return () => listeners.delete(tell);
};

export const useBrief = () => useSyncExternalStore(subscribe, () => brief);
