"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Home,
  UtensilsCrossed,
  MapPin,
  LayoutDashboard,
  LogIn,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { cn } from "@/lib/utils";

export function MobileBottomNav() {
  const pathname = usePathname();
  const { hydrated, session, signedAgreement } = useAuth();

  const portalHref =
    hydrated && session
      ? session.role === "mahal_manager" && !signedAgreement
        ? "/agreement"
        : "/dashboard"
      : "/login";

  const portalLabel = hydrated && session ? "Workspace" : "Portal";
  const PortalIcon = hydrated && session ? LayoutDashboard : LogIn;

  const items = [
    { href: "/", label: "Home", icon: Home, match: (p: string) => p === "/" },
    {
      href: "/donate-food",
      label: "Donate",
      icon: UtensilsCrossed,
      match: (p: string) => p === "/donate-food",
    },
    {
      href: "/ngo-directory",
      label: "NGOs",
      icon: MapPin,
      match: (p: string) => p === "/ngo-directory",
    },
    {
      href: portalHref,
      label: portalLabel,
      icon: PortalIcon,
      match: (p: string) =>
        p === "/dashboard" || p === "/login" || p === "/agreement",
    },
  ];

  return (
    <nav
      aria-label="Mobile Quick Navigation"
      className="no-print fixed inset-x-0 bottom-0 z-40 border-t border-slate-200/90 bg-white/95 px-2 py-1.5 backdrop-blur-md shadow-[0_-6px_24px_-8px_rgba(15,23,42,0.12)] md:hidden"
    >
      <div className="mx-auto grid max-w-md grid-cols-4 gap-1">
        {items.map((item) => {
          const Icon = item.icon;
          const active = item.match(pathname);
          return (
            <Link
              key={item.label}
              href={item.href}
              className={cn(
                "flex min-h-12 flex-col items-center justify-center gap-0.5 rounded-xl px-2 py-1 text-[11px] font-bold transition-all active:scale-95",
                active
                  ? "bg-emerald-50 text-emerald-800 ring-1 ring-emerald-200/80"
                  : "text-slate-500 hover:bg-slate-50 hover:text-slate-800"
              )}
            >
              <Icon
                className={cn(
                  "h-4.5 w-4.5 transition-transform",
                  active && "scale-110 text-emerald-700"
                )}
              />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
