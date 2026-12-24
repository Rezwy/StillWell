"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Check, ChevronDown } from "@/components/icons";

export interface SelectOption<T extends string> {
  value: T;
  label: string;
}

/**
 * Custom accessible dropdown select matching StillWell's warm stone design system.
 * Avoids double native/custom chevrons across Chromium, WebViews, and mobile OS browsers.
 */
export function Select<T extends string>({
  id,
  value,
  onChange,
  options,
  ariaLabel,
  className = "",
}: {
  id?: string;
  value: T;
  onChange: (value: T) => void;
  options: SelectOption<T>[];
  ariaLabel?: string;
  className?: string;
}) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement | null>(null);
  const selected = options.find((opt) => opt.value === value) ?? options[0];

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  return (
    <div ref={rootRef} className={`relative ${className}`}>
      <button
        id={id}
        type="button"
        role="combobox"
        aria-expanded={open}
        aria-haspopup="listbox"
        aria-controls={id ? `${id}-listbox` : undefined}
        aria-label={ariaLabel}
        onClick={() => setOpen((v) => !v)}
        className={`flex w-full items-center justify-between gap-2 rounded-lg border bg-white px-3 py-2 text-left text-[15px] font-medium text-stone-900 shadow-2xs transition-colors focus:outline-none focus:ring-2 focus:ring-orange-700/15 ${
          open ? "border-[#c2410c]" : "border-stone-200 hover:border-stone-300"
        }`}
      >
        <span className="min-w-0 truncate">{selected?.label}</span>
        <ChevronDown
          className={`h-4 w-4 shrink-0 text-stone-400 transition-transform duration-150 ${
            open ? "rotate-180 text-stone-700" : ""
          }`}
        />
      </button>

      <AnimatePresence>
        {open && (
          <motion.ul
            id={id ? `${id}-listbox` : undefined}
            role="listbox"
            initial={{ opacity: 0, y: 4, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 3, scale: 0.98 }}
            transition={{ duration: 0.12, ease: "easeOut" }}
            className="absolute left-0 right-0 z-30 mt-1.5 overflow-hidden rounded-xl bg-white p-1 ring-1 ring-stone-950/10 shadow-[0_10px_28px_rgba(28,25,23,0.12)]"
          >
            {options.map((opt) => {
              const active = opt.value === value;
              return (
                <li key={opt.value} role="option" aria-selected={active}>
                  <button
                    type="button"
                    onClick={() => {
                      onChange(opt.value);
                      setOpen(false);
                    }}
                    className={`flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-left text-[15px] transition-colors ${
                      active
                        ? "bg-[#f7f6f4] font-semibold text-stone-950"
                        : "text-stone-700 hover:bg-stone-50"
                    }`}
                  >
                    <span className="min-w-0 truncate">{opt.label}</span>
                    {active && (
                      <Check className="h-4 w-4 shrink-0 text-[#c2410c]" />
                    )}
                  </button>
                </li>
              );
            })}
          </motion.ul>
        )}
      </AnimatePresence>
    </div>
  );
}
