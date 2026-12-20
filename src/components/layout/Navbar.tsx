"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Menu,
  X,
  Leaf,
  LogIn,
  LogOut,
  FileCheck2,
  LayoutDashboard,
  AlertCircle,
  ShieldCheck,
  Settings,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { NotificationBell } from "@/components/notifications/NotificationBell";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

const EXPLORE_LINKS = [
  { href: "/", label: "Home" },
  { href: "/how-it-works", label: "How It Works" },
  { href: "/donate-food", label: "Donate Food" },
  { href: "/ngo-directory", label: "NGO Directory" },
  { href: "/our-impact", label: "Our Impact" },
];

const PARTNER_LINKS = [
  { href: "/join-mahal", label: "Join as Mahal" },
  { href: "/join-ngo", label: "Join as NGO" },
  { href: "/agreement", label: "Manager Agreement" },
  { href: "/client-agreement", label: "Client Signature" },
];

const NAV_LINKS = [...EXPLORE_LINKS, ...PARTNER_LINKS];

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { hydrated, session, signedAgreement, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [mobileOpen]);

  const handleLogout = () => {
    logout();
    setMobileOpen(false);
    router.push("/logout");
  };

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/90 bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/85">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 px-4 py-3 sm:px-6">
        {/* Brand */}
        <Link
          href="/"
          className="flex shrink-0 items-center gap-2 text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 rounded-lg"
          onClick={() => setMobileOpen(false)}
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-700 text-white shadow-sm">
            <Leaf className="h-5 w-5" aria-hidden="true" />
          </span>
          <div className="leading-tight">
            <span className="block text-base font-extrabold tracking-tight text-emerald-950">
              AYE TRUSTED
            </span>
            <span className="hidden text-[11px] font-medium text-slate-500 sm:block">
              Tamil Nadu Surplus Rescue
            </span>
          </div>
        </Link>

        {/* Desktop Navigation */}
        <nav
          aria-label="Primary Navigation"
          className="hidden xl:flex items-center gap-0.5"
        >
          {NAV_LINKS.map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-all whitespace-nowrap",
                  active
                    ? "bg-emerald-50 text-emerald-800 ring-1 ring-emerald-200/80 shadow-2xs"
                    : "text-slate-600 hover:bg-slate-100/80 hover:text-slate-900"
                )}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Auth Controls + Notification Bell + Settings + Mobile Menu Trigger */}
        <div className="flex items-center gap-2">
          {hydrated && session && <NotificationBell />}

          <Link
            href="/settings"
            aria-label="Settings"
            title="Settings"
            className={cn(
              "inline-flex h-9 w-9 items-center justify-center rounded-lg border transition-colors",
              pathname === "/settings"
                ? "border-emerald-300 bg-emerald-50 text-emerald-800"
                : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50 hover:text-slate-900"
            )}
          >
            <Settings className="h-4 w-4" />
          </Link>

          {hydrated && session ? (
            <div className="hidden sm:flex items-center gap-2">
              <Badge
                variant={session.role === "admin" ? "solidEmerald" : "emerald"}
                className="py-1"
              >
                {session.roleLabel}
              </Badge>

              {session.role === "mahal_manager" ? (
                <Link
                  href={signedAgreement ? "/dashboard" : "/agreement"}
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap",
                    signedAgreement
                      ? "border-emerald-200 bg-emerald-50 text-emerald-800 hover:bg-emerald-100"
                      : "border-amber-300 bg-amber-50 text-amber-900 hover:bg-amber-100"
                  )}
                >
                  {signedAgreement ? (
                    <>
                      <FileCheck2 className="h-3.5 w-3.5" />
                      Hall Workspace
                    </>
                  ) : (
                    <>
                      <AlertCircle className="h-3.5 w-3.5" />
                      Sign Agreement
                    </>
                  )}
                </Link>
              ) : session.role === "admin" ? (
                <Link
                  href="/dashboard"
                  className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-1.5 text-xs font-semibold text-emerald-800 hover:bg-emerald-100 whitespace-nowrap"
                >
                  <ShieldCheck className="h-3.5 w-3.5" />
                  Admin Portal
                </Link>
              ) : (
                <Link
                  href="/dashboard"
                  className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-1.5 text-xs font-semibold text-emerald-800 hover:bg-emerald-100 whitespace-nowrap"
                >
                  <LayoutDashboard className="h-3.5 w-3.5" />
                  NGO Workspace
                </Link>
              )}

              <Button
                variant="secondary"
                size="sm"
                onClick={handleLogout}
                className="text-slate-700"
              >
                <LogOut className="h-3.5 w-3.5" />
                Logout
              </Button>
            </div>
          ) : (
            <div className="hidden sm:flex items-center">
              <Link href="/login">
                <Button size="sm">
                  <LogIn className="h-3.5 w-3.5" />
                  Login
                </Button>
              </Link>
            </div>
          )}

          {/* Mobile Menu Button */}
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            className="inline-flex xl:hidden h-10 w-10 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile / Tablet Drawer */}
      {mobileOpen && (
        <div className="animate-fade-up max-h-[82vh] overflow-y-auto border-t border-slate-200 bg-white/98 px-4 pb-6 pt-3 backdrop-blur-md xl:hidden shadow-lg">
          <div className="space-y-4">
            <div>
              <p className="mb-1.5 px-2 text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
                Explore &amp; Donate
              </p>
              <nav
                aria-label="Mobile Explore Navigation"
                className="grid grid-cols-1 gap-1 sm:grid-cols-2"
              >
                {EXPLORE_LINKS.map((item) => {
                  const active = pathname === item.href;
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setMobileOpen(false)}
                      className={cn(
                        "flex min-h-11 items-center rounded-xl px-3 py-2 text-sm font-semibold transition-all",
                        active
                          ? "bg-emerald-50 text-emerald-800 ring-1 ring-emerald-200"
                          : "text-slate-700 hover:bg-slate-100"
                      )}
                    >
                      {item.label}
                    </Link>
                  );
                })}
              </nav>
            </div>

            <div>
              <p className="mb-1.5 px-2 text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
                Partner Onboarding &amp; Agreements
              </p>
              <nav
                aria-label="Mobile Partner Navigation"
                className="grid grid-cols-1 gap-1 sm:grid-cols-2"
              >
                {PARTNER_LINKS.map((item) => {
                  const active = pathname === item.href;
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setMobileOpen(false)}
                      className={cn(
                        "flex min-h-11 items-center rounded-xl px-3 py-2 text-sm font-semibold transition-all",
                        active
                          ? "bg-emerald-50 text-emerald-800 ring-1 ring-emerald-200"
                          : "text-slate-700 hover:bg-slate-100"
                      )}
                    >
                      {item.label}
                    </Link>
                  );
                })}
              </nav>
            </div>
          </div>

          <div className="mt-4 border-t border-slate-200 pt-4">
            {hydrated && session ? (
              <div className="flex flex-col gap-2.5">
                <div className="flex items-center gap-2">
                  <Badge variant="emerald">{session.roleLabel}</Badge>
                  <span className="text-xs font-medium text-slate-600">
                    {session.organizationName}
                  </span>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Link
                    href={
                      session.role === "mahal_manager" && !signedAgreement
                        ? "/agreement"
                        : "/dashboard"
                    }
                    onClick={() => setMobileOpen(false)}
                    className="flex-1"
                  >
                    <Button variant="outline" className="w-full">
                      <LayoutDashboard className="h-4 w-4" />
                      Open Workspace
                    </Button>
                  </Link>
                  <Button
                    variant="secondary"
                    onClick={handleLogout}
                    className="flex-1"
                  >
                    <LogOut className="h-4 w-4" />
                    Logout
                  </Button>
                </div>
              </div>
            ) : (
              <Link href="/login" onClick={() => setMobileOpen(false)}>
                <Button className="w-full">
                  <LogIn className="h-4 w-4" />
                  Login (Mahal / NGO / Volunteer)
                </Button>
              </Link>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
