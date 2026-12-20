"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Building2,
  HeartHandshake,
  Home,
  MailCheck,
  ShieldCheck,
  Truck,
  Users,
  Utensils,
  BarChart3,
  CheckCircle2,
  Sparkles,
  HelpCircle,
  PenTool,
  X,
  LogIn,
  Heart,
  MapPin,
  Leaf,
  Globe2,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { DEMO_USERS } from "@/lib/mock-data";
import type { UserRole } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ImpactDashboardSection } from "@/components/impact/ImpactDashboardSection";

const PUBLIC_PORTAL_CARDS: {
  key: "mahal_manager" | "ngo_trust" | "individual";
  title: string;
  subtitle: string;
  badge: string;
  highlights: string[];
  icon: typeof Building2;
  accent: string;
  ctaLabel: string;
}[] = [
  {
    key: "mahal_manager",
    title: "Mahal / Marriage Hall",
    subtitle: "Organised Events & Client Digital Signature",
    badge: "Mahal Login",
    highlights: [
      "Sign Manager Platform Agreement PDF digitally",
      "Collect Client Digital Signature for Event Donate (creates Event ID)",
      "Send 30-min pre-food alert & verify Email OTP handover",
    ],
    icon: Building2,
    accent: "border-emerald-300 bg-gradient-to-b from-emerald-50/90 to-white",
    ctaLabel: "Mahal Login / Register",
  },
  {
    key: "ngo_trust",
    title: "NGO / Charitable Trust",
    subtitle: "Surplus Alerts, Volunteers & Distribution",
    badge: "NGO Login",
    highlights: [
      "Receive pre-food readiness alerts & accept actual surplus food",
      "Manage NGO volunteer roster, availability polls & assignments",
      "Record food inspection & distribution acknowledgements",
    ],
    icon: HeartHandshake,
    accent: "border-slate-300 bg-gradient-to-b from-slate-100/90 to-white",
    ctaLabel: "NGO Login / Register",
  },
  {
    key: "individual",
    title: "Individual Food Donations",
    subtitle: "Home & Family Functions (No Login Needed)",
    badge: "Direct Donate",
    highlights: [
      "Direct donation form for household & family function surplus",
      "Generates an Individual Donation Report ID (no Client Signature)",
      "Pin locality on OpenStreetMap & confirm via Email OTP",
    ],
    icon: Home,
    accent: "border-amber-300 bg-gradient-to-b from-amber-50/85 to-white",
    ctaLabel: "Donate Individual Food",
  },
];

const BENEFITS_OF_DONATIONS = [
  {
    title: "Reduce Avoidable Food Waste",
    description:
      "Surplus freshly cooked food from weddings and family events stays useful when reported promptly and collected within safe timing windows.",
    icon: Leaf,
  },
  {
    title: "Support People Facing Hunger",
    description:
      "Connects usable surplus meals directly with registered NGOs and charitable trusts serving shelters, elder care homes, and vulnerable communities.",
    icon: Heart,
  },
  {
    title: "Organised & Hygienic Collection",
    description:
      "Pre-event readiness alerts, storage declarations, and volunteer availability polls keep collection structured and time-aware.",
    icon: Truck,
  },
  {
    title: "Transparency & Traceability",
    description:
      "Separate Manager, NGO, and Client digital agreements paired with Email OTP handover acknowledgements ensure full accountability.",
    icon: ShieldCheck,
  },
  {
    title: "Location-Based Coordination",
    description:
      "OpenStreetMap location pinning helps nearby approved NGOs respond rapidly while keeping private home and client details protected.",
    icon: MapPin,
  },
  {
    title: "Community Participation",
    description:
      "Marriage Halls, families, NGOs, and trained volunteers collaborate as a responsible local food-sharing network across Tamil Nadu.",
    icon: Users,
  },
];

const SIX_STEPS = [
  {
    step: "01",
    title: "Donor Alerts Surplus",
    roleOwner: "Mahal Manager or Individual Donor",
    actionLabel: "Try Individual Donation Form",
    actionHref: "/donate-food",
    description:
      "A Marriage Hall Manager (via client-signed Event ID or manual surplus route) or an individual/family donor submits available food.",
    icon: Utensils,
  },
  {
    step: "02",
    title: "AYE TRUSTED Triage",
    roleOwner: "Platform Safety & Proximity Engine",
    actionLabel: "Inspect Workflow Rules",
    actionHref: "/how-it-works",
    description:
      "Platform checks freshness timing, vessel storage declaration, and identifies eligible approved NGOs nearby.",
    icon: ShieldCheck,
  },
  {
    step: "03",
    title: "NGO Response",
    roleOwner: "Approved NGO / Charitable Trust",
    actionLabel: "Browse Approved NGOs",
    actionHref: "/ngo-directory",
    description:
      "Verified NGOs receive the alert, confirm capacity, and accept the rescue request.",
    icon: HeartHandshake,
  },
  {
    step: "04",
    title: "Collection Arrangement",
    roleOwner: "NGO Coordinator & Volunteer Roster",
    actionLabel: "Explore NGO / Volunteer Login",
    actionHref: "/login?role=ngo_trust",
    description:
      "The NGO polls and assigns its own volunteers and insulated transport to the collection location.",
    icon: Truck,
  },
  {
    step: "05",
    title: "Verified Handover via Email OTP",
    roleOwner: "Mahal Manager & Volunteer Leader",
    actionLabel: "Open Partner Login",
    actionHref: "/login?role=volunteer",
    description:
      "Physical handover is verified using an Email OTP acknowledgement — no SMS OTP or QR.",
    icon: MailCheck,
  },
  {
    step: "06",
    title: "Impact Updated",
    roleOwner: "Transparent Asia/Kolkata Audit Feed",
    actionLabel: "View Full Impact Breakdown",
    actionHref: "/our-impact",
    description:
      "Confirmed meal counts and completed event totals update with Asia/Kolkata timestamps.",
    icon: BarChart3,
  },
];

const JOIN_ROLES = [
  {
    title: "Mahal / Hall Manager",
    badge: "Venues & Mandapams",
    description:
      "Sign the Manager Platform Agreement digitally, gather Client Digital Signature for Event Donate, and alert NGOs.",
    href: "/join-mahal",
    cta: "Join as Mahal",
    icon: Building2,
  },
  {
    title: "NGO / Trust",
    badge: "Verified Charities",
    description:
      "Receive district surplus alerts, manage your own volunteers, and verify pickups via Email OTP.",
    href: "/join-ngo",
    cta: "Join as NGO",
    icon: HeartHandshake,
  },
  {
    title: "NGO Volunteer",
    badge: "Managed by NGOs",
    description:
      "Contact an approved NGO in your Tamil Nadu district to be registered, polled, and assigned to collections.",
    href: "/ngo-directory",
    cta: "Find an NGO",
    icon: Users,
  },
  {
    title: "Individual / Family Donor",
    badge: "Home Functions",
    description:
      "Home or family surplus? Submit an Individual Donation Report ID directly—no login or client signature needed.",
    href: "/donate-food",
    cta: "Donate Surplus Food",
    icon: Home,
  },
];

export default function HomePage() {
  const router = useRouter();
  const { login, signedAgreement } = useAuth();
  const [whoModalOpen, setWhoModalOpen] = useState(false);
  const [activeFlowStep, setActiveFlowStep] = useState("01");

  useEffect(() => {
    if (!whoModalOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setWhoModalOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [whoModalOpen]);

  const currentFlowStep =
    SIX_STEPS.find((s) => s.step === activeFlowStep) ?? SIX_STEPS[0];

  const handleDirectDemo = (role: Exclude<UserRole, "admin">) => {
    login({
      ...DEMO_USERS[role],
      loggedInAt: new Date().toISOString(),
    });
    setWhoModalOpen(false);
    if (role === "mahal_manager") {
      router.push(signedAgreement ? "/dashboard" : "/agreement");
    } else {
      router.push("/dashboard");
    }
  };

  return (
    <div className="space-y-16 pb-20">
      {/* 1. Interactive Hero Section with Background Image */}
      <section className="relative overflow-hidden border-b border-emerald-950/20 text-white">
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-cover bg-center scale-105 transition-transform duration-1000"
          style={{
            backgroundImage: "url('/images/hero-food-rescue.jpg')",
          }}
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-emerald-950/95 via-emerald-900/85 to-emerald-950/65"
        />

        <div className="relative mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-20 lg:py-24">
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
            <div className="space-y-6 lg:col-span-7">
              <div className="inline-flex flex-wrap items-center gap-2 rounded-full border border-emerald-300/35 bg-emerald-950/75 px-3.5 py-1.5 text-xs font-semibold text-emerald-100 backdrop-blur-sm">
                <Sparkles className="h-3.5 w-3.5 text-amber-300" />
                Tamil Nadu Surplus-Food Rescue Network
              </div>

              <h1 className="text-3xl font-extrabold tracking-tight text-white drop-shadow-sm sm:text-5xl lg:leading-[1.12]">
                Food that is left over can still make a difference.
              </h1>

              <p className="max-w-2xl text-base leading-relaxed text-emerald-50/95 sm:text-lg">
                AYE TRUSTED connects Marriage Halls (Mahals), verified NGOs, and
                individual/family donors across Tamil Nadu—turning hygienic surplus
                meals into dignified nourishment verified through Email OTP.
              </p>

              <div className="flex flex-col gap-3 pt-1 sm:flex-row sm:flex-wrap sm:items-center">
                <Link href="/donate-food" className="w-full sm:w-auto">
                  <Button
                    size="lg"
                    variant="amber"
                    className="w-full font-bold text-slate-950 shadow-lg hover:scale-[1.02] transition-transform"
                  >
                    Individual Food Donations
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </Link>
                <Button
                  size="lg"
                  variant="outline"
                  className="w-full sm:w-auto border-emerald-200/50 bg-emerald-950/55 text-white hover:bg-emerald-800/80 hover:text-white backdrop-blur-sm"
                  onClick={() => setWhoModalOpen(true)}
                >
                  <HelpCircle className="h-4 w-4" />
                  Mahal &amp; NGO Login
                </Button>
              </div>

              <div className="grid grid-cols-2 gap-3 pt-2 text-xs text-emerald-100/95 sm:flex sm:flex-wrap sm:gap-6">
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-amber-300" />
                  Mahal &amp; NGO Portals
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-amber-300" />
                  Individual Food Donations
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-amber-300" />
                  Email OTP Handover
                </span>
              </div>
            </div>

            {/* Hero Right Panel: Quick Access for Mahal, NGO, and Individual Food Donations */}
            <div className="lg:col-span-5">
              <div className="rounded-2xl border border-white/20 bg-slate-950/60 p-5 backdrop-blur-md shadow-2xl sm:p-6 space-y-4">
                <div className="flex items-center justify-between border-b border-white/15 pb-3">
                  <span className="text-xs font-bold uppercase tracking-wider text-amber-300">
                    Login &amp; Donation Entry
                  </span>
                  <span className="rounded-full bg-emerald-800/80 px-2.5 py-0.5 text-[11px] font-medium text-emerald-100">
                    Tamil Nadu
                  </span>
                </div>
                <div className="space-y-2.5">
                  <Link
                    href="/login?role=mahal_manager"
                    className="group flex w-full items-center justify-between rounded-xl border border-white/10 bg-white/10 px-4 py-3 text-left text-sm font-semibold text-white hover:bg-white/20 hover:border-amber-300/40 transition-all"
                  >
                    <span className="flex items-center gap-2.5">
                      <Building2 className="h-4 w-4 text-amber-300" />
                      Mahal (Marriage Hall) Login
                    </span>
                    <ArrowRight className="h-4 w-4 text-emerald-200 group-hover:translate-x-1 transition-transform" />
                  </Link>
                  <Link
                    href="/login?role=ngo_trust"
                    className="group flex w-full items-center justify-between rounded-xl border border-white/10 bg-white/10 px-4 py-3 text-left text-sm font-semibold text-white hover:bg-white/20 hover:border-amber-300/40 transition-all"
                  >
                    <span className="flex items-center gap-2.5">
                      <HeartHandshake className="h-4 w-4 text-amber-300" />
                      NGO / Charitable Trust Login
                    </span>
                    <ArrowRight className="h-4 w-4 text-emerald-200 group-hover:translate-x-1 transition-transform" />
                  </Link>
                  <Link
                    href="/donate-food"
                    className="group flex w-full items-center justify-between rounded-xl border border-amber-300/35 bg-amber-500/20 px-4 py-3 text-left text-sm font-semibold text-amber-100 hover:bg-amber-500/30 transition-all"
                  >
                    <span className="flex items-center gap-2.5">
                      <Home className="h-4 w-4 text-amber-300" />
                      Individual Food Donations (No Login)
                    </span>
                    <ArrowRight className="h-4 w-4 text-amber-200 group-hover:translate-x-1 transition-transform" />
                  </Link>
                  <Link
                    href="/login?role=volunteer"
                    className="group flex w-full items-center justify-between rounded-xl border border-white/10 bg-white/10 px-4 py-2.5 text-left text-xs font-semibold text-emerald-100 hover:bg-white/20 transition-all"
                  >
                    <span className="flex items-center gap-2.5">
                      <Users className="h-4 w-4 text-emerald-300" />
                      NGO-Registered Volunteer Login
                    </span>
                    <ArrowRight className="h-4 w-4 text-emerald-200 group-hover:translate-x-1 transition-transform" />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Live Counters: Mahal Count, NGO Count, Volunteer Count, No. of Food Donations, Successful Donations & Events */}
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <ImpactDashboardSection
          title="Live Network Counts & Food Donations"
          subtitle="Displays Registered Mahals, Registered NGOs/Trusts, Active Volunteers, No. of Food Donations, Successful Donations, and Completed Events (with 0-donation preview toggle)."
        />
      </div>

      {/* 3. Public Awareness Banner with Background Image: Why Food Rescue Matters */}
      <section
        aria-labelledby="hunger-awareness-heading"
        className="mx-auto max-w-7xl px-4 sm:px-6"
      >
        <div className="relative overflow-hidden rounded-3xl border border-emerald-900/20 text-white shadow-xl">
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-cover bg-center"
            style={{
              backgroundImage: "url('/images/benefits-community-sharing.jpg')",
            }}
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-r from-slate-950/92 via-emerald-950/85 to-emerald-950/55"
          />

          <div className="relative grid grid-cols-1 gap-8 p-7 sm:p-10 lg:grid-cols-12 lg:items-center">
            <div className="space-y-4 lg:col-span-7">
              <div className="inline-flex items-center gap-2 rounded-full border border-amber-300/40 bg-amber-500/20 px-3 py-1 text-xs font-bold text-amber-200">
                <Globe2 className="h-3.5 w-3.5" />
                Global &amp; National Hunger Awareness Context
              </div>
              <h2
                id="hunger-awareness-heading"
                className="text-2xl font-extrabold tracking-tight text-white sm:text-3xl"
              >
                Why Every Saved Plate Matters
              </h2>
              <p className="text-sm leading-relaxed text-emerald-50/90 sm:text-base">
                Usable surplus food is often discarded after large gatherings while
                millions face daily food insecurity. Connecting venues and families with
                registered NGOs ensures timely, dignified redistribution instead of
                avoidable waste.
              </p>
              <div className="flex flex-wrap gap-3 pt-1">
                <Link href="/donate-food">
                  <Button variant="amber" className="font-bold text-slate-950">
                    Donate Surplus Food Now
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </Link>
                <Link href="/ngo-directory">
                  <Button
                    variant="outline"
                    className="border-white/35 bg-white/10 text-white hover:bg-white/20 hover:text-white"
                  >
                    Explore Approved NGOs
                  </Button>
                </Link>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:col-span-5">
              <div className="rounded-2xl border border-white/15 bg-white/10 p-5 backdrop-blur-md">
                <p className="text-xs font-bold uppercase tracking-wider text-amber-300">
                  Global Daily Hunger Estimate
                </p>
                <p className="mt-2 text-3xl font-extrabold text-white">~733 Million</p>
                <p className="mt-1.5 text-xs leading-relaxed text-emerald-100/90">
                  Approx. people worldwide experiencing hunger / sleeping without
                  sufficient food each day (FAO / UN SOFI public awareness reference).
                </p>
              </div>
              <div className="rounded-2xl border border-white/15 bg-white/10 p-5 backdrop-blur-md">
                <p className="text-xs font-bold uppercase tracking-wider text-amber-300">
                  India Food-Insecurity Context
                </p>
                <p className="mt-2 text-3xl font-extrabold text-white">~190+ Million</p>
                <p className="mt-1.5 text-xs leading-relaxed text-emerald-100/90">
                  Approx. people across India affected by undernourishment daily—making
                  timely local surplus rescue vital (public awareness reference).
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4. Three Public Pathways: Mahal | NGO | Individual Food Donations */}
      <section
        id="pathways"
        aria-labelledby="pathways-heading"
        className="mx-auto max-w-7xl px-4 sm:px-6"
      >
        <div className="mb-7 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div className="space-y-2">
            <Badge variant="emerald">Public Entry Points</Badge>
            <h2
              id="pathways-heading"
              className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl"
            >
              Mahal, NGO &amp; Individual Food Donations
            </h2>
            <p className="max-w-2xl text-sm text-slate-600">
              Choose your portal or donate directly from a family function.
            </p>
          </div>
          <Button variant="outline" onClick={() => setWhoModalOpen(true)}>
            <HelpCircle className="h-4 w-4" />
            Quick Demo Login (Mahal / NGO)
          </Button>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          {PUBLIC_PORTAL_CARDS.map((card) => {
            const Icon = card.icon;
            return (
              <Card
                key={card.key}
                className={`flex flex-col justify-between transition-all duration-200 hover:-translate-y-1 hover:shadow-lg ${card.accent}`}
              >
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-700 text-white shadow-xs">
                      <Icon className="h-5 w-5" />
                    </span>
                    <Badge variant={card.key === "individual" ? "amber" : "slate"}>
                      {card.badge}
                    </Badge>
                  </div>
                  <CardTitle className="pt-3 text-xl">{card.title}</CardTitle>
                  <CardDescription className="font-medium text-slate-700">
                    {card.subtitle}
                  </CardDescription>
                </CardHeader>
                <CardContent className="flex flex-1 flex-col justify-between space-y-5">
                  <ul className="space-y-2 text-xs leading-relaxed text-slate-700 sm:text-sm">
                    {card.highlights.map((h) => (
                      <li key={h} className="flex items-start gap-2">
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" />
                        <span>{h}</span>
                      </li>
                    ))}
                  </ul>
                  <div className="pt-1">
                    {card.key === "individual" ? (
                      <Link href="/donate-food" className="block">
                        <Button variant="amber" className="w-full font-bold">
                          {card.ctaLabel}
                          <ArrowRight className="h-4 w-4" />
                        </Button>
                      </Link>
                    ) : (
                      <Link href={`/login?role=${card.key}`} className="block">
                        <Button className="w-full">
                          {card.ctaLabel}
                          <ArrowRight className="h-4 w-4" />
                        </Button>
                      </Link>
                    )}
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </section>

      {/* 5. Benefits of Food Donations */}
      <section
        aria-labelledby="benefits-heading"
        className="mx-auto max-w-7xl px-4 sm:px-6"
      >
        <div className="mb-7 max-w-2xl space-y-2">
          <Badge variant="amber">Benefits of Food Donations</Badge>
          <h2
            id="benefits-heading"
            className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl"
          >
            Benefits of Responsible Surplus Food Sharing
          </h2>
          <p className="text-sm text-slate-600">
            How structured surplus-food rescue benefits communities, halls, and local
            NGOs across Tamil Nadu.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {BENEFITS_OF_DONATIONS.map((benefit) => {
            const Icon = benefit.icon;
            return (
              <Card
                key={benefit.title}
                className="transition-all hover:-translate-y-0.5 hover:border-emerald-300 hover:shadow-md bg-white/95"
              >
                <CardContent className="p-5 space-y-3">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-100">
                    <Icon className="h-5 w-5" />
                  </span>
                  <h3 className="text-base font-bold text-slate-900">
                    {benefit.title}
                  </h3>
                  <p className="text-xs leading-relaxed text-slate-600 sm:text-sm">
                    {benefit.description}
                  </p>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </section>

      {/* 6. How Our System Works — 6-Step Visual Flow with Mandapam Background Image */}
      <section
        className="relative overflow-hidden border-y border-emerald-950/15 py-16 text-white"
        aria-labelledby="how-it-works-heading"
      >
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-cover bg-center"
          style={{
            backgroundImage: "url('/images/mandapam-dining-bg.jpg')",
          }}
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-b from-emerald-950/92 via-slate-950/88 to-emerald-950/92"
        />

        <div className="relative mx-auto max-w-7xl px-4 sm:px-6">
          <div className="mb-8 max-w-2xl space-y-2">
            <Badge variant="amber">6-Step Verified Rescue Flow</Badge>
            <h2
              id="how-it-works-heading"
              className="text-2xl font-extrabold tracking-tight text-white sm:text-3xl"
            >
              How Our System Works
            </h2>
            <p className="text-sm text-emerald-100/90">
              From event registration or family food reporting to NGO dispatch and
              Email OTP handover confirmation.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {SIX_STEPS.map((item) => {
              const Icon = item.icon;
              const isSelected = activeFlowStep === item.step;
              return (
                <button
                  key={item.step}
                  type="button"
                  onClick={() => setActiveFlowStep(item.step)}
                  aria-pressed={isSelected}
                  className={`group relative flex flex-col justify-between rounded-2xl border p-5 text-left backdrop-blur-md transition-all cursor-pointer active:scale-[0.99] ${
                    isSelected
                      ? "border-amber-300 bg-white/20 ring-2 ring-amber-300/40 shadow-lg"
                      : "border-white/15 bg-white/10 hover:-translate-y-0.5 hover:bg-white/15 hover:border-amber-300/40"
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <span
                        className={`flex h-10 w-10 items-center justify-center rounded-xl transition-transform group-hover:scale-105 ${
                          isSelected
                            ? "bg-amber-300 text-slate-950 shadow-sm"
                            : "bg-amber-400 text-slate-950"
                        }`}
                      >
                        <Icon className="h-5 w-5" />
                      </span>
                      <span className="font-mono text-xs font-bold text-amber-300">
                        STEP {item.step}
                      </span>
                    </div>
                    <h3 className="mt-4 text-base font-bold text-white">
                      {item.title}
                    </h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-emerald-100/90">
                      {item.description}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Interactive Step Spotlight */}
          <div className="mt-6 flex flex-col justify-between gap-4 rounded-2xl border border-amber-300/35 bg-emerald-950/75 p-5 backdrop-blur-md sm:flex-row sm:items-center">
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-amber-400 px-2.5 py-0.5 font-mono text-[11px] font-extrabold text-slate-950">
                  ACTIVE STEP {currentFlowStep.step}
                </span>
                <span className="text-xs font-semibold text-emerald-200">
                  Owner: {currentFlowStep.roleOwner}
                </span>
              </div>
              <p className="text-base font-bold text-white">
                {currentFlowStep.title}
              </p>
              <p className="text-xs text-emerald-100/90 sm:text-sm">
                {currentFlowStep.description}
              </p>
            </div>
            <Link href={currentFlowStep.actionHref} className="shrink-0">
              <Button variant="amber" size="sm" className="w-full font-bold text-slate-950 sm:w-auto">
                {currentFlowStep.actionLabel}
                <ArrowRight className="h-3.5 w-3.5" />
              </Button>
            </Link>
          </div>

          <div className="mt-8 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-white/15 bg-white/10 px-5 py-4 backdrop-blur-md">
            <p className="text-sm font-medium text-emerald-50">
              Want to inspect the dual Mahal workflow (Client Signs vs. Client Declines)
              or try the Client Digital Signature Pad?
            </p>
            <div className="flex flex-wrap gap-2">
              <Link href="/client-agreement">
                <Button size="sm" variant="amber" className="font-bold text-slate-950">
                  <PenTool className="h-3.5 w-3.5" />
                  Client Signature Flow
                </Button>
              </Link>
              <Link href="/how-it-works">
                <Button
                  size="sm"
                  variant="outline"
                  className="border-white/30 bg-transparent text-white hover:bg-white/15 hover:text-white"
                >
                  Workflow Guide
                  <ArrowRight className="h-3.5 w-3.5" />
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 7. How to Join Grid (4 Cards) */}
      <section
        id="join-network"
        className="mx-auto max-w-7xl px-4 sm:px-6"
        aria-labelledby="join-heading"
      >
        <div className="mb-8 max-w-2xl space-y-2">
          <Badge variant="amber">Join the Network</Badge>
          <h2
            id="join-heading"
            className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl"
          >
            Everyone Has a Role in Zero Food Waste
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {JOIN_ROLES.map((role) => {
            const Icon = role.icon;
            return (
              <Card
                key={role.title}
                className="flex flex-col justify-between transition-all hover:-translate-y-0.5 hover:shadow-md"
              >
                <CardHeader>
                  <div className="flex items-center justify-between gap-2">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-100">
                      <Icon className="h-5 w-5" />
                    </span>
                    <Badge variant="slate" className="text-[10px]">
                      {role.badge}
                    </Badge>
                  </div>
                  <CardTitle className="pt-3">{role.title}</CardTitle>
                  <CardDescription className="leading-relaxed">
                    {role.description}
                  </CardDescription>
                </CardHeader>
                <div className="p-5 pt-0 sm:p-6 sm:pt-0">
                  <Link href={role.href} className="block">
                    <Button variant="outline" className="w-full justify-between">
                      <span>{role.cta}</span>
                      <ArrowRight className="h-4 w-4" />
                    </Button>
                  </Link>
                </div>
              </Card>
            );
          })}
        </div>
      </section>

      {/* Interactive "Who Are You?" Modal (Mahal, NGO, Volunteer, Individual — NO public Admin) */}
      {whoModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="who-modal-title"
          onClick={() => setWhoModalOpen(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/65 p-3 sm:p-4 backdrop-blur-xs"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="animate-fade-up max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl border border-slate-200 bg-white shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
              <div className="flex items-center gap-2.5">
                <HelpCircle className="h-5 w-5 text-emerald-700" />
                <div>
                  <h2 id="who-modal-title" className="text-lg font-extrabold text-slate-900">
                    Who are you? Choose your portal or donation flow
                  </h2>
                  <p className="text-xs text-slate-500">
                    Sign in as Mahal Manager, NGO / Trust, or NGO Volunteer—or donate
                    individually.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setWhoModalOpen(false)}
                aria-label="Close selector"
                className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 gap-3 p-6 sm:grid-cols-3">
              {(
                [
                  {
                    role: "mahal_manager" as const,
                    title: "Mahal Manager",
                    subtitle: "Marriage Hall events, Client Signature & Email OTP",
                    icon: Building2,
                  },
                  {
                    role: "ngo_trust" as const,
                    title: "NGO / Trust",
                    subtitle: "Surplus alerts, volunteer polling & distribution",
                    icon: HeartHandshake,
                  },
                  {
                    role: "volunteer" as const,
                    title: "NGO Volunteer",
                    subtitle: "NGO-registered volunteer polls & pickup OTP",
                    icon: Users,
                  },
                ]
              ).map((mod) => {
                const Icon = mod.icon;
                return (
                  <div
                    key={mod.role}
                    className="flex flex-col justify-between rounded-xl border border-slate-200 bg-slate-50/70 p-4 hover:border-emerald-300 transition-all"
                  >
                    <div className="space-y-2">
                      <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-700 text-white">
                        <Icon className="h-5 w-5" />
                      </span>
                      <p className="text-sm font-extrabold text-slate-900">
                        {mod.title}
                      </p>
                      <p className="text-xs text-slate-600 leading-relaxed">
                        {mod.subtitle}
                      </p>
                    </div>
                    <div className="mt-4 space-y-2">
                      <Button
                        size="sm"
                        className="w-full"
                        onClick={() => handleDirectDemo(mod.role)}
                      >
                        Instant Demo Login
                      </Button>
                      <Link
                        href={`/login?role=${mod.role}`}
                        onClick={() => setWhoModalOpen(false)}
                        className="block"
                      >
                        <Button size="sm" variant="outline" className="w-full">
                          <LogIn className="h-3.5 w-3.5" />
                          Login Form
                        </Button>
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="flex flex-col items-start justify-between gap-2 border-t border-slate-200 bg-slate-50 px-6 py-4 rounded-b-2xl sm:flex-row sm:items-center">
              <p className="text-xs text-slate-600">
                Submitting an Individual / Family Food Donation (no login needed)?
              </p>
              <Link href="/donate-food" onClick={() => setWhoModalOpen(false)}>
                <Button size="sm" variant="amber" className="font-bold">
                  Donate Individual Food
                </Button>
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
