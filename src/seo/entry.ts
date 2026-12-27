import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { LoaderSeal } from "../components/site/LoaderSeal.tsx";
import { ENTRY_ID, ENTRY_TEMPLATE_ID } from "../lib/entryScreen.ts";
import { SEEN_KEY } from "../lib/symbolsWarm.ts";

const FEATHER_VH = 20;

const screen = () =>
  h(
    "div",
    { id: ENTRY_ID, role: "status", "aria-label": "Loading portfolio", className: "screen-deepen fixed inset-0 z-[100] grid place-items-center bg-ink-deep text-honey" },
    h("div", null, h(LoaderSeal, { className: "seal-breathe h-56 w-auto sm:h-64" })),
    h("div", { "aria-hidden": true, className: "absolute inset-x-0 top-full bg-gradient-to-b from-ink-deep to-transparent", style: { height: `${FEATHER_VH}vh` } })
  );

/** The entry screen as HTML, so it is on the screen before any script has arrived. It stays a template, which shows nothing, wherever the intro does not play. */
export function renderEntry() {
  const show = `(function(t,s){try{s=sessionStorage.getItem("${SEEN_KEY}")}catch(e){}if(location.pathname==="/"&&s!=="1")t.after(t.content.cloneNode(true))})(document.getElementById("${ENTRY_TEMPLATE_ID}"))`;
  return `<template id="${ENTRY_TEMPLATE_ID}">${renderToStaticMarkup(screen())}</template><script>${show}</script>`;
}
