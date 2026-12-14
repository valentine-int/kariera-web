"use client";

import * as React from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";

interface SheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  side?: "left" | "right" | "bottom";
  title?: string;
  description?: string;
  children: React.ReactNode;
  className?: string;
}

function Sheet({
  open,
  onOpenChange,
  side = "right",
  title,
  description,
  children,
  className,
}: SheetProps) {
  const prefersReducedMotion = useReducedMotion();

  React.useEffect(() => {
    if (!open) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onOpenChange(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open, onOpenChange]);

  const initialPos =
    side === "left"
      ? { x: "-100%" }
      : side === "right"
        ? { x: "100%" }
        : { y: "100%" };

  const panelClasses =
    side === "left"
      ? "inset-y-0 left-0 h-full w-[86vw] max-w-sm rounded-r-2xl"
      : side === "right"
        ? "inset-y-0 right-0 h-full w-full max-w-md sm:rounded-l-2xl"
        : "inset-x-0 bottom-0 max-h-[88vh] w-full rounded-t-2xl";

  return (
    <AnimatePresence>
      {open ? (
        <div className="fixed inset-0 z-50" role="dialog" aria-modal="true">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: prefersReducedMotion ? 0 : 0.16 }}
            onClick={() => onOpenChange(false)}
            className="fixed inset-0 bg-foreground/45 backdrop-blur-[2px]"
          />
          <motion.aside
            initial={prefersReducedMotion ? { opacity: 0 } : initialPos}
            animate={{ x: 0, y: 0, opacity: 1 }}
            exit={prefersReducedMotion ? { opacity: 0 } : initialPos}
            transition={{
              duration: prefersReducedMotion ? 0 : 0.22,
              ease: "easeOut",
            }}
            className={cn(
              "fixed z-10 flex flex-col border border-border bg-surface text-foreground shadow-xl",
              panelClasses,
              className
            )}
          >
            {side === "bottom" ? (
              <div className="mx-auto mt-2.5 h-1.5 w-12 rounded-full bg-border" />
            ) : null}
            <div className="flex items-start justify-between gap-3 border-b border-border px-5 py-4">
              <div className="min-w-0">
                {title ? (
                  <h2 className="font-heading text-base font-bold text-foreground">
                    {title}
                  </h2>
                ) : null}
                {description ? (
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    {description}
                  </p>
                ) : null}
              </div>
              <button
                type="button"
                onClick={() => onOpenChange(false)}
                aria-label="Tutup panel"
                className="inline-flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-xl text-muted-foreground transition-colors hover:bg-primary-soft hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-5">{children}</div>
          </motion.aside>
        </div>
      ) : null}
    </AnimatePresence>
  );
}

export { Sheet };
