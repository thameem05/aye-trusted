"use client";

import React, { useState } from "react";
import {
  Info,
  Clock,
  AlertTriangle,
  Sparkles,
  CheckCircle2,
  Building2,
  Users,
  CalendarCheck,
  UtensilsCrossed,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import {
  DEMO_AS_OF_ISO,
  DEMO_FORMATTED_IST,
  getDemoImpactMetrics,
} from "@/lib/mock-data";
import type { ImpactMetric, MetricPreviewState } from "@/lib/types";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";

const PREVIEW_OPTIONS: { value: MetricPreviewState; label: string }[] = [
  { value: "live", label: "Live Demo Figures" },
  { value: "zero_events", label: "No Food Donations / Zero (0)" },
  { value: "loading", label: "Loading Skeletons" },
  { value: "unavailable", label: "Temporarily Unavailable" },
];

function MetricIcon({ metricKey }: { metricKey: string }) {
  switch (metricKey) {
    case "registered_mahals":
      return <Building2 className="h-5 w-5 text-emerald-700" />;
    case "total_donations":
      return <UtensilsCrossed className="h-5 w-5 text-emerald-700" />;
    case "registered_ngos_trusts":
      return <Building2 className="h-5 w-5 text-emerald-700" />;
    case "active_volunteers":
      return <Users className="h-5 w-5 text-emerald-700" />;
    case "successful_donations":
      return <CheckCircle2 className="h-5 w-5 text-emerald-700" />;
    case "events_completed":
    case "mahal_events_completed":
      return <CalendarCheck className="h-5 w-5 text-amber-600" />;
    default:
      return <Sparkles className="h-5 w-5 text-emerald-700" />;
  }
}

export function ImpactDashboardSection({
  includeExtended = false,
  title = "Live Impact Dashboard",
  subtitle = "Transparent, definition-backed mock demo metrics in India Standard Time (Asia/Kolkata).",
}: {
  includeExtended?: boolean;
  title?: string;
  subtitle?: string;
}) {
  const { metricPreviewState, setMetricPreviewState } = useAuth();
  const [openDefinitionKey, setOpenDefinitionKey] = useState<string | null>(null);

  const allMetrics = getDemoImpactMetrics(metricPreviewState);
  const metricsToRender: ImpactMetric[] = includeExtended
    ? allMetrics
    : allMetrics.filter((m) => m.category === "primary");

  return (
    <section aria-labelledby="impact-dashboard-heading" className="space-y-5">
      {/* Header + IST Badge + Preview Controls */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="amber">Demo / Mock Data</Badge>
            <Badge variant="slate" className="font-mono text-[11px]">
              <Clock className="h-3 w-3 text-emerald-700" />
              {DEMO_FORMATTED_IST} • Asia/Kolkata
            </Badge>
          </div>
          <h2
            id="impact-dashboard-heading"
            className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl"
          >
            {title}
          </h2>
          <p className="max-w-2xl text-sm text-slate-600">{subtitle}</p>
        </div>

        {/* Preview State Toggle for testing 0 events, skeletons, and unavailable */}
        <div className="rounded-2xl border border-slate-200/90 bg-white/95 p-2.5 shadow-xs">
          <div className="mb-1.5 px-1 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
            Preview Counter State
          </div>
          <div className="grid grid-cols-2 gap-1.5 sm:flex sm:flex-wrap">
            {PREVIEW_OPTIONS.map((opt) => {
              const active = metricPreviewState === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setMetricPreviewState(opt.value)}
                  className={cn(
                    "rounded-xl px-2.5 py-2 text-xs font-semibold transition-all cursor-pointer active:scale-[0.98]",
                    active
                      ? "bg-emerald-700 text-white shadow-xs"
                      : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                  )}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* State 4: Temporarily Unavailable */}
      {metricPreviewState === "unavailable" ? (
        <Card className="border-amber-200 bg-amber-50/70">
          <CardContent className="flex flex-col items-start gap-3 p-6 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-100 text-amber-800">
                <AlertTriangle className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-amber-950">
                  Live figures temporarily unavailable
                </h3>
                <p className="mt-0.5 text-sm text-amber-900/90">
                  The metric feed could not refresh for{" "}
                  <code className="rounded bg-amber-100 px-1 py-0.5 font-mono text-xs">
                    Asia/Kolkata
                  </code>{" "}
                  (snapshot reference: {DEMO_AS_OF_ISO}). Surplus food donation forms
                  and NGO coordination remain fully operational.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setMetricPreviewState("live")}
              className="shrink-0 rounded-lg bg-amber-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-amber-700 cursor-pointer"
            >
              Restore Demo Figures
            </button>
          </CardContent>
        </Card>
      ) : metricPreviewState === "loading" ? (
        /* State 3: Loading Skeletons */
        <div
          aria-label="Loading impact metrics"
          className={cn(
            "grid grid-cols-1 gap-4 sm:grid-cols-2",
            includeExtended ? "lg:grid-cols-3" : "lg:grid-cols-3 xl:grid-cols-6"
          )}
        >
          {metricsToRender.map((m) => (
            <Card key={m.metric_key} className="animate-pulse">
              <CardContent className="space-y-3 p-5">
                <div className="flex items-center justify-between">
                  <div className="h-9 w-9 rounded-xl bg-slate-200" />
                  <div className="h-5 w-14 rounded-full bg-slate-200" />
                </div>
                <div className="h-8 w-24 rounded-md bg-slate-200" />
                <div className="h-4 w-36 rounded bg-slate-200" />
                <div className="h-3 w-28 rounded bg-slate-100" />
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        /* State 1 & 2: Live Demo or Zero Completed Events */
        <div
          className={cn(
            "grid grid-cols-1 gap-4 sm:grid-cols-2",
            includeExtended ? "lg:grid-cols-3" : "lg:grid-cols-3 xl:grid-cols-6"
          )}
        >
          {metricsToRender.map((metric) => {
            const isZeroHighlight =
              metric.metric_value === 0 &&
              (metric.metric_key === "events_completed" ||
                metric.metric_key === "total_donations" ||
                metric.metric_key === "successful_donations" ||
                metric.metric_key === "mahal_events_completed");
            const isOpen = openDefinitionKey === metric.metric_key;

            return (
              <Card
                key={metric.metric_key}
                className={cn(
                  "relative transition-all duration-200 hover:-translate-y-0.5 hover:border-emerald-300 hover:shadow-md",
                  isZeroHighlight && "border-amber-300 bg-amber-50/40",
                  isOpen && "ring-2 ring-emerald-500/35 border-emerald-400"
                )}
              >
                <CardContent className="flex h-full flex-col justify-between p-5">
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 border border-emerald-100">
                        <MetricIcon metricKey={metric.metric_key} />
                      </span>

                      <div className="relative">
                        <button
                          type="button"
                          onClick={() =>
                            setOpenDefinitionKey(isOpen ? null : metric.metric_key)
                          }
                          aria-label={`View definition for ${metric.label}`}
                          aria-expanded={isOpen}
                          className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-slate-50 px-2 py-1 text-[11px] font-medium text-slate-600 hover:bg-emerald-50 hover:text-emerald-800 cursor-pointer"
                        >
                          <Info className="h-3.5 w-3.5" />
                          Def
                        </button>
                      </div>
                    </div>

                    <div className="mt-4 flex items-baseline gap-2">
                      <span className="tabular-nums text-3xl font-extrabold tracking-tight text-slate-900">
                        {metric.metric_value.toLocaleString("en-IN")}
                      </span>
                      {metric.unit && (
                        <span className="text-xs font-semibold text-slate-500">
                          {metric.unit}
                        </span>
                      )}
                      {isZeroHighlight && (
                        <Badge variant="amber" className="ml-auto">
                          Zero state
                        </Badge>
                      )}
                    </div>

                    <p className="mt-1 text-sm font-bold text-slate-800">
                      {metric.label}
                    </p>
                    {metric.subtext && (
                      <p className="mt-0.5 text-xs text-slate-500">{metric.subtext}</p>
                    )}
                  </div>

                  <div className="mt-4 space-y-2 border-t border-slate-100 pt-3">
                    <div className="flex items-center justify-between text-[11px] text-slate-500">
                      <span className="font-mono truncate" title={metric.metric_key}>
                        {metric.metric_key}
                      </span>
                      <span className="shrink-0 font-medium text-emerald-700">
                        IST
                      </span>
                    </div>

                    {isOpen && (
                      <div className="rounded-lg border border-emerald-200 bg-emerald-50/80 p-2.5 text-xs leading-relaxed text-slate-700">
                        <p className="font-semibold text-emerald-950">Definition</p>
                        <p className="mt-0.5">{metric.definition}</p>
                        <p className="mt-1.5 font-mono text-[10px] text-slate-500">
                          as_of: {metric.as_of_timestamp} ({metric.timezone})
                        </p>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </section>
  );
}
