import React from "react";
import { cn } from "@/lib/utils";

interface PageHeroBannerProps {
  imageSrc: string;
  badge?: string;
  secondaryBadge?: string;
  title: string;
  subtitle?: string;
  rightSlot?: React.ReactNode;
  className?: string;
}

export function PageHeroBanner({
  imageSrc,
  badge,
  secondaryBadge,
  title,
  subtitle,
  rightSlot,
  className,
}: PageHeroBannerProps) {
  return (
    <section
      className={cn(
        "relative overflow-hidden rounded-2xl sm:rounded-3xl border border-emerald-950/15 text-white shadow-lg",
        className
      )}
    >
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-cover bg-center"
        style={{ backgroundImage: `url('${imageSrc}')` }}
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-r from-emerald-950/94 via-emerald-900/86 to-slate-950/75"
      />
      <div className="relative flex flex-col gap-5 p-5 sm:p-8 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-3xl space-y-2.5">
          {(badge || secondaryBadge) && (
            <div className="flex flex-wrap items-center gap-2">
              {badge && (
                <span className="inline-flex items-center rounded-full border border-emerald-300/35 bg-emerald-950/70 px-3 py-0.5 text-xs font-bold text-emerald-100 backdrop-blur-xs">
                  {badge}
                </span>
              )}
              {secondaryBadge && (
                <span className="inline-flex items-center rounded-full border border-amber-300/40 bg-amber-500/20 px-3 py-0.5 text-xs font-bold text-amber-200 backdrop-blur-xs">
                  {secondaryBadge}
                </span>
              )}
            </div>
          )}
          <h1 className="text-2xl font-extrabold tracking-tight text-white sm:text-3xl lg:text-4xl">
            {title}
          </h1>
          {subtitle && (
            <p className="text-xs leading-relaxed text-emerald-50/90 sm:text-sm lg:text-base">
              {subtitle}
            </p>
          )}
        </div>
        {rightSlot && <div className="shrink-0">{rightSlot}</div>}
      </div>
    </section>
  );
}
