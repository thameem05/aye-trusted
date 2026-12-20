import React from "react";
import { cn } from "@/lib/utils";

interface BrandLogoProps {
  variant?: "light" | "dark";
  size?: "sm" | "md";
  showSubtitle?: boolean;
  className?: string;
}

export function BrandLogo({
  variant = "light",
  size = "md",
  showSubtitle = true,
  className,
}: BrandLogoProps) {
  const isDark = variant === "dark";
  const boxSize = size === "sm" ? "h-9 w-9 rounded-xl" : "h-10 w-10 rounded-xl";

  return (
    <span className={cn("group inline-flex items-center gap-2.5", className)}>
      {/* Interactive Custom Emblem: Warm Serving Cloche + Rescue Leaf + Trust Check */}
      <span
        className={cn(
          "relative flex shrink-0 items-center justify-center bg-gradient-to-br from-emerald-600 via-emerald-700 to-teal-900 text-white shadow-md shadow-emerald-900/20 ring-1 ring-emerald-400/30 transition-all duration-300 group-hover:-translate-y-0.5 group-hover:scale-105 group-hover:shadow-lg group-hover:shadow-emerald-700/30",
          boxSize
        )}
      >
        <svg
          viewBox="0 0 40 40"
          fill="none"
          aria-hidden="true"
          className="h-7 w-7 transition-transform duration-300 group-hover:scale-105"
        >
          {/* Warm Amber Halo / Hospitality Arc */}
          <path
            d="M11 16.5C12.8 11.8 17.3 9 22 9.5C26 10 29.3 12.6 30.6 16.5"
            stroke="#FBBF24"
            strokeWidth="2.4"
            strokeLinecap="round"
            className="transition-all duration-300 group-hover:stroke-amber-300"
          />
          {/* Fresh Leaf Crown Spark */}
          <path
            d="M20 6V9.2"
            stroke="#FCD34D"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
          {/* Serving Cloche / Nourishment Dome */}
          <path
            d="M9 24.5C9 18.7 13.9 14 20 14C26.1 14 31 18.7 31 24.5H9Z"
            fill="white"
            fillOpacity="0.18"
            stroke="white"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          {/* Serving Platter Base */}
          <path
            d="M7.5 27.5H32.5"
            stroke="white"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
          {/* Trust Check + Caring Leaf Center */}
          <path
            d="M15.8 20.5L18.7 23.2L24.8 17.6"
            stroke="#FDE68A"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {/* Cupped Hands / Support Arc */}
          <path
            d="M11.5 31.2C14.3 33 17.1 33.8 20 33.8C22.9 33.8 25.7 33 28.5 31.2"
            stroke="#6EE7B7"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </svg>

        {/* Live Pulse Beacon */}
        <span
          aria-hidden="true"
          className="absolute -right-0.5 -top-0.5 flex h-3 w-3 items-center justify-center"
        >
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-amber-300 opacity-75" />
          <span className="relative inline-flex h-2 w-2 rounded-full border border-emerald-900 bg-amber-400" />
        </span>
      </span>

      <span className="leading-tight">
        <span
          className={cn(
            "flex items-center gap-1.5 text-base font-extrabold tracking-tight transition-colors",
            isDark
              ? "text-white group-hover:text-emerald-200"
              : "text-emerald-950 group-hover:text-emerald-700"
          )}
        >
          <span>AYE TRUSTED</span>
        </span>
        {showSubtitle && (
          <span
            className={cn(
              "hidden text-[11px] font-semibold tracking-tight sm:block",
              isDark ? "text-emerald-300/90" : "text-slate-500"
            )}
          >
            Tamil Nadu Surplus Rescue
          </span>
        )}
      </span>
    </span>
  );
}
