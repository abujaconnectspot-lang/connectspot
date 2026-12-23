"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Plus } from "lucide-react";
import { useId, useState, type ReactNode } from "react";
import { cn } from "@/lib/utils";

export interface AccordionItem {
  value: string;
  title: string;
  content: ReactNode;
}

export function Accordion({
  items,
  defaultOpen,
  className,
}: {
  items: AccordionItem[];
  defaultOpen?: string;
  className?: string;
}) {
  const [open, setOpen] = useState<string | null>(defaultOpen ?? null);
  const reduceMotion = useReducedMotion();
  const baseId = useId();

  return (
    <div className={cn("divide-y divide-border overflow-hidden rounded-card border border-border bg-surface/70", className)}>
      {items.map((item) => {
        const isOpen = open === item.value;
        const buttonId = `${baseId}-${item.value}-button`;
        const panelId = `${baseId}-${item.value}-panel`;
        return (
          <div key={item.value}>
            <h3>
              <button
                id={buttonId}
                type="button"
                aria-expanded={isOpen}
                aria-controls={panelId}
                onClick={() => setOpen(isOpen ? null : item.value)}
                className="flex w-full items-center justify-between gap-4 px-5 py-4.5 text-left transition hover:bg-surface-2/60 sm:px-6"
              >
                <span className="text-[15px] font-semibold text-foreground">{item.title}</span>
                <span
                  className={cn(
                    "grid size-7 shrink-0 place-items-center rounded-full border border-border bg-surface-2/60 text-muted transition-transform duration-300",
                    isOpen && "rotate-45 border-primary/40 text-primary",
                  )}
                >
                  <Plus className="size-4" aria-hidden="true" />
                </span>
              </button>
            </h3>
            <AnimatePresence initial={false}>
              {isOpen ? (
                <motion.div
                  id={panelId}
                  role="region"
                  aria-labelledby={buttonId}
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: reduceMotion ? 0 : 0.25, ease: [0.22, 1, 0.36, 1] }}
                  className="overflow-hidden"
                >
                  <div className="px-5 pb-5 text-sm leading-relaxed text-muted sm:px-6">{item.content}</div>
                </motion.div>
              ) : null}
            </AnimatePresence>
          </div>
        );
      })}
    </div>
  );
}
