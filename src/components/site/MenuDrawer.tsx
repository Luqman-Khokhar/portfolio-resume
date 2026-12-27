import { useState, type MouseEvent, type RefObject } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { motion, useIsPresent, useReducedMotion, type Variants } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { identity, navItems } from "@/data/portfolio";
import { EASE_OUT, HOVER_FINE, MENU_ID } from "./primitives";

const DRAWER = [0.32, 0.72, 0, 1] as const;
/** Where a release velocity (px/s) would coast to: exponential decay, the way scroll deceleration projects. */
const project = (v: number, d = 0.998) => ((v / 1000) * d) / (1 - d);

interface MenuDrawerProps {
  active: string;
  /** The button that opened it: it gets the focus back. */
  toggle: RefObject<HTMLButtonElement>;
  onGo: (e: MouseEvent, href: string) => void;
  onClose: () => void;
}

/** The menu on phones and tablets. In a file of its own, because dragging and the dialog are a fair amount of code that nothing else on the page needs. */
export default function MenuDrawer({ active, toggle, onGo, onClose }: MenuDrawerProps) {
  const [hovered, setHovered] = useState<number | null>(null);
  const reduce = useReducedMotion();
  // False while it slides out: the page behind is free again from that moment.
  const open = useIsPresent();

  const panelV: Variants = reduce
    ? { hidden: { opacity: 0, transition: { duration: 0.15 } }, show: { opacity: 1, transition: { duration: 0.2 } } }
    : { hidden: { x: "100%", transition: { duration: 0.3, ease: DRAWER } }, show: { x: 0, transition: { type: "spring", bounce: 0, duration: 0.55 } } };
  const listV: Variants = { hidden: {}, show: { transition: { staggerChildren: 0.03, delayChildren: 0.15 } } };
  const rowV: Variants = reduce
    ? { hidden: { opacity: 0 }, show: { opacity: 1 } }
    : { hidden: { y: "110%", transition: { duration: 0.2, ease: DRAWER } }, show: { y: 0, transition: { duration: 0.6, ease: EASE_OUT } } };
  const lineV: Variants = reduce
    ? { hidden: { opacity: 0 }, show: { opacity: 1 } }
    : { hidden: { scaleX: 0, transition: { duration: 0.2 } }, show: { scaleX: 1, transition: { duration: 0.8, ease: EASE_OUT } } };
  const footV: Variants = {
    hidden: { opacity: 0, y: reduce ? 0 : 12, transition: { duration: 0.15 } },
    show: { opacity: 1, y: 0, transition: { delay: 0.5, duration: 0.5, ease: EASE_OUT } },
  };

  return (
    <Dialog.Root open={open} onOpenChange={(next) => { if (!next) onClose(); }}>
      <Dialog.Portal forceMount>
        <Dialog.Overlay asChild forceMount>
          <motion.div
            className="fixed inset-0 z-[70] bg-ink/60"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
          />
        </Dialog.Overlay>
        <Dialog.Content
          asChild
          forceMount
          id={MENU_ID}
          aria-describedby={undefined}
          onCloseAutoFocus={(e) => { e.preventDefault(); toggle.current?.focus(); }}
          onOpenAutoFocus={(e) => { e.preventDefault(); (e.currentTarget as HTMLElement).focus(); }}
          // The toggle sits above the sheet; a press on it must close once, not dismiss then re-open.
          onInteractOutside={(e) => { if ((e.target as Element | null)?.closest("[data-nav-toggle]")) e.preventDefault(); }}
        >
          <motion.div
            tabIndex={-1}
            className="fixed inset-y-0 right-0 z-[80] flex w-[min(34rem,92vw)] flex-col overflow-hidden rounded-l-[2rem] border-l border-paper/10 bg-ink px-4 pb-4 pt-[--menu-top] text-paper outline-none sm:px-6 md:px-12"
            variants={panelV}
            initial="hidden"
            animate="show"
            exit="hidden"
            drag={reduce ? false : "x"}
            dragConstraints={{ left: 0, right: 0 }}
            dragElastic={{ left: 0.12, right: 1 }}
            onDragEnd={(_, info) => { if (info.offset.x + project(info.velocity.x) > 140) onClose(); }}
          >
            <Dialog.Title className="sr-only">Menu</Dialog.Title>
            <div className="relative flex h-12 items-center">
              <span className="eyebrow text-paper/50">Menu</span>
            </div>
            <motion.nav aria-label="Main" variants={listV} onPointerLeave={() => setHovered(null)} className="relative flex min-h-0 flex-1 flex-col overflow-y-auto [justify-content:safe_center] [scrollbar-width:none] [@media(max-height:540px)_and_(min-width:480px)]:grid [@media(max-height:540px)_and_(min-width:480px)]:grid-cols-2 [@media(max-height:540px)_and_(min-width:480px)]:gap-x-8">
              {navItems.map((item, i) => {
                const isActive = active === item.href;
                const roll = `transition-transform duration-500 [transition-timing-function:cubic-bezier(0.23,1,0.32,1)] ${HOVER_FINE}:group-hover:-translate-y-full group-focus-visible:-translate-y-full`;
                return (
                  <div key={item.href} className="relative">
                    <motion.span aria-hidden="true" variants={lineV} className="absolute inset-x-0 bottom-0 h-px origin-left bg-paper/20" />
                    <a
                      href={item.href}
                      onClick={(e) => onGo(e, item.href)}
                      onPointerEnter={(e) => { if (e.pointerType === "mouse") setHovered(i); }}
                      onFocus={() => setHovered(i)}
                      onBlur={() => setHovered(null)}
                      aria-current={isActive ? "true" : undefined}
                      className={`group flex items-center gap-4 py-2 font-display text-[clamp(1.75rem,11.4vw,2.25rem)] font-medium leading-[1.1] tracking-tight outline-none transition-opacity duration-300 focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-honey sm:py-3 sm:text-5xl [@media(max-height:620px)]:py-1.5 [@media(max-height:540px)]:text-[clamp(1.5rem,5vw,1.875rem)] ${hovered !== null && hovered !== i ? "opacity-40" : ""}`}
                    >
                      <span className={`eyebrow w-8 shrink-0 transition-colors duration-300 ${isActive ? "text-honey" : "text-paper/40"}`}>{String(i + 1).padStart(2, "0")}</span>
                      <span className="block overflow-hidden pb-[0.1em]">
                        <motion.span variants={rowV} className="block">
                          <span className="relative block overflow-hidden">
                            <span className={`block ${roll} ${isActive ? "text-honey" : ""}`}>{item.name}</span>
                            <span aria-hidden="true" className={`absolute inset-x-0 top-full block text-honey ${roll}`}>{item.name}</span>
                          </span>
                        </motion.span>
                      </span>
                      <span className="ml-auto flex items-center gap-3 text-honey">
                        {isActive && <span aria-hidden="true" className="h-2 w-2 rounded-full bg-honey" />}
                        <ArrowUpRight aria-hidden="true" className={`hidden h-7 w-7 -translate-x-3 [@media(min-width:640px)_and_(min-height:541px)]:block opacity-0 transition-[transform,opacity] duration-300 [transition-timing-function:cubic-bezier(0.23,1,0.32,1)] ${HOVER_FINE}:group-hover:translate-x-0 ${HOVER_FINE}:group-hover:opacity-100 group-focus-visible:translate-x-0 group-focus-visible:opacity-100`} />
                      </span>
                    </a>
                  </div>
                );
              })}
            </motion.nav>
            <motion.div variants={footV} className="relative flex flex-wrap items-center gap-x-6 gap-y-1 pt-6 [@media(max-height:620px)]:pt-1">
              {[
                { label: "Resume", href: identity.cv, external: true },
                { label: "Email", href: `mailto:${identity.email}`, external: false },
                { label: "GitHub", href: identity.github, external: true },
                { label: "LinkedIn", href: identity.linkedin, external: true },
              ].map((link) => (
                <a
                  key={link.label}
                  href={link.href}
                  {...(link.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                  className={`eyebrow py-2 [@media(pointer:coarse)]:py-3 text-paper/70 underline underline-offset-4 transition-colors ${HOVER_FINE}:hover:text-honey focus-visible:text-honey focus-visible:outline-none`}
                >
                  {link.label}
                </a>
              ))}
            </motion.div>
          </motion.div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
