import { nextProject, projectLinks, projects } from "@/data/portfolio";

/** Every building in the order of the portfolio, the empty plot last. "Next" walks through them in this order. */
export const PLACES = [
  ...projects.map((p) => ({ ...p.city, title: p.title, tech: p.tech, links: projectLinks(p) })),
  { ...nextProject.city, title: nextProject.title, tech: [] as string[], links: [] as ReturnType<typeof projectLinks> },
];
export type Place = (typeof PLACES)[number];
export const placeOf = (id: string) => PLACES.find((p) => p.id === id)!;
export const after = (id: string) => PLACES[(PLACES.findIndex((p) => p.id === id) + 1) % PLACES.length];
