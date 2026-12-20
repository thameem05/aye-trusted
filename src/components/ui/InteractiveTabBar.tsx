"use client";

import React, { useRef } from "react";
import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

export interface InteractiveTabItem<T extends string = string> {
  id: T;
  label: string;
  icon?: LucideIcon;
  count?: number;
  description?: string;
  pulse?: boolean;
}

interface InteractiveTabBarProps<T extends string = string> {
  items: InteractiveTabItem<T>[];
  activeId: T;
  onChange: (id: T) => void;
  ariaLabel?: string;
  className?: string;
}

export function InteractiveTabBar<T extends string = string>({
  items,
  activeId,
  onChange,
  ariaLabel = "Workspace sections",
  className,
}: InteractiveTabBarProps<T>) {
  const buttonRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const activeItem = items.find((item) => item.id === activeId) ?? items[0];

  const handleKeyDown = (e: React.KeyboardEvent, idx: number) => {
    let nextIdx: number | null = null;
    if (e.key === "ArrowRight") nextIdx = (idx + 1) % items.length;
    else if (e.key === "ArrowLeft") nextIdx = (idx - 1 + items.length) % items.length;
    else if (e.key === "Home") nextIdx = 0;
    else if (e.key === "End") nextIdx = items.length - 1;

    if (nextIdx !== null) {
      e.preventDefault();
      const target = items[nextIdx];
      onChange(target.id);
      buttonRefs.current[nextIdx]?.focus();
    }
  };

  return (
    <div
      className={cn(
        "rounded-2xl border border-slate-200/90 bg-white/95 p-2 shadow-xs backdrop-blur-xs",
        className
      )}
    >
      <div
        role="tablist"
        aria-label={ariaLabel}
        className="no-scrollbar flex flex-nowrap gap-1.5 overflow-x-auto pb-0.5 lg:flex-wrap lg:pb-0"
      >
        {items.map((item, idx) => {
          const active = activeId === item.id;
          const Icon = item.icon;
          const hasCount = typeof item.count === "number" && item.count > 0;

          return (
            <button
              key={item.id}
              ref={(el) => {
                buttonRefs.current[idx] = el;
              }}
              type="button"
              role="tab"
              aria-selected={active}
              tabIndex={active ? 0 : -1}
              onClick={() => onChange(item.id)}
              onKeyDown={(e) => handleKeyDown(e, idx)}
              className={cn(
                "group inline-flex min-h-10 shrink-0 items-center gap-2 whitespace-nowrap rounded-xl px-3.5 py-2 text-xs font-bold transition-all duration-150 cursor-pointer active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600",
                active
                  ? "bg-gradient-to-r from-emerald-700 to-teal-700 text-white shadow-sm shadow-emerald-900/20"
                  : "border border-transparent bg-slate-50/75 text-slate-600 hover:-translate-y-0.5 hover:border-emerald-200 hover:bg-emerald-50/80 hover:text-emerald-900"
              )}
            >
              {Icon && (
                <Icon
                  className={cn(
                    "h-3.5 w-3.5 shrink-0 transition-transform duration-150 group-hover:scale-110",
                    active ? "text-amber-300" : "text-emerald-700"
                  )}
                  aria-hidden="true"
                />
              )}
              <span>{item.label}</span>
              {hasCount && (
                <span
                  className={cn(
                    "inline-flex items-center gap-1 rounded-full px-1.5 py-0.5 font-mono text-[10px] font-extrabold tabular-nums transition-colors",
                    active
                      ? "bg-white/20 text-white"
                      : "bg-amber-100 text-amber-900 group-hover:bg-amber-200"
                  )}
                >
                  {item.pulse && !active && (
                    <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-amber-600" />
                  )}
                  {item.count}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {activeItem?.description && (
        <div className="mt-2 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 px-2 pt-2 text-[11px] text-slate-500">
          <span className="flex items-center gap-1.5 font-medium text-slate-600">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-600" />
            {activeItem.description}
          </span>
          <span className="hidden font-mono text-[10px] text-slate-400 sm:inline">
            Use ← / → keys or tap any tab
          </span>
        </div>
      )}
    </div>
  );
}
