"use client";

import React from "react";
import Link from "next/link";
import { Clock, ArrowRight, Scale, ShieldCheck, Info } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import {
  DEMO_AS_OF_ISO,
  DEMO_FORMATTED_IST,
  getDemoImpactMetrics,
} from "@/lib/mock-data";
import { ImpactDashboardSection } from "@/components/impact/ImpactDashboardSection";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";

const DISTRICT_SNAPSHOT = [
  { district: "Chennai", ngos: 8, mealsConfirmed: 9240, mahalEvents: 41 },
  { district: "Madurai", ngos: 6, mealsConfirmed: 6180, mahalEvents: 29 },
  { district: "Coimbatore", ngos: 5, mealsConfirmed: 5410, mahalEvents: 24 },
  { district: "Tiruchirappalli", ngos: 4, mealsConfirmed: 2980, mahalEvents: 15 },
  { district: "Salem & Thanjavur", ngos: 5, mealsConfirmed: 3080, mahalEvents: 15 },
];

export default function OurImpactPage() {
  const { metricPreviewState } = useAuth();
  const allMetrics = getDemoImpactMetrics(metricPreviewState);

  const estimatedMeals =
    allMetrics.find((m) => m.metric_key === "meals_redistributed_estimated")?.metric_value ?? 0;
  const confirmedMeals =
    allMetrics.find((m) => m.metric_key === "meals_redistributed_confirmed")?.metric_value ?? 0;

  return (
    <div className="mx-auto max-w-7xl space-y-12 px-4 py-10 sm:px-6 sm:py-14">
      {/* Header */}
      <div className="flex flex-col gap-4 border-b border-slate-200 pb-8 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-3xl space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="emerald">Public Impact Ledger</Badge>
            <Badge variant="amber">Mock / Demo Figures</Badge>
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
            Our Impact Across Tamil Nadu
          </h1>
          <p className="text-base text-slate-600">
            Every metric displayed on AYE TRUSTED carries an explicit{" "}
            <code className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-xs">
              metric_key
            </code>
            , plain-language definition, and{" "}
            <code className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-xs">
              Asia/Kolkata
            </code>{" "}
            timestamp—distinguishing donor estimates from NGO-confirmed meal counts.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-xs text-slate-600 shadow-xs">
          <Clock className="h-4 w-4 text-emerald-700" />
          <div>
            <p className="font-bold text-slate-900">{DEMO_FORMATTED_IST}</p>
            <p className="font-mono text-[11px] text-slate-500">
              {DEMO_AS_OF_ISO} (Asia/Kolkata)
            </p>
          </div>
        </div>
      </div>

      {/* Expanded Impact Cards with Preview Controls */}
      <ImpactDashboardSection
        includeExtended
        title="Expanded Impact Metrics"
        subtitle="Includes primary counters plus Estimated vs. Confirmed meals, Mahal events completed, and Individual/family donations completed."
      />

      {/* Estimated vs Confirmed Callout */}
      <Card className="border-emerald-200 bg-emerald-50/50">
        <CardHeader>
          <div className="flex items-center gap-2">
            <Scale className="h-5 w-5 text-emerald-700" />
            <CardTitle>Estimated vs. Confirmed Meals Methodology</CardTitle>
          </div>
          <CardDescription>
            Why AYE TRUSTED separates pre-pickup estimates from post-distribution
            confirmations.
          </CardDescription>
        </CardHeader>
        <CardContent className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="rounded-xl border border-slate-200 bg-white p-4">
            <p className="text-xs font-bold uppercase tracking-wider text-amber-700">
              Estimated Meals (At Alert)
            </p>
            <p className="mt-1 text-2xl font-extrabold text-slate-900">
              {metricPreviewState === "unavailable"
                ? "Unavailable"
                : estimatedMeals.toLocaleString("en-IN")}{" "}
              <span className="text-sm font-medium text-slate-500">meals</span>
            </p>
            <p className="mt-2 text-xs leading-relaxed text-slate-600">
              Provided by the donor or Mahal Manager when submitting a surplus alert so
              NGOs can dispatch appropriate insulated vessels and vehicle capacity.
            </p>
          </div>

          <div className="rounded-xl border border-emerald-200 bg-white p-4">
            <p className="text-xs font-bold uppercase tracking-wider text-emerald-700">
              Confirmed Meals (After Email OTP Handover)
            </p>
            <p className="mt-1 text-2xl font-extrabold text-slate-900">
              {metricPreviewState === "unavailable"
                ? "Unavailable"
                : confirmedMeals.toLocaleString("en-IN")}{" "}
              <span className="text-sm font-medium text-slate-500">meals</span>
            </p>
            <p className="mt-2 text-xs leading-relaxed text-slate-600">
              Verified by the receiving NGO after collection and Email (SMTP) OTP
              handover closure, excluding any portions found unsuitable upon inspection.
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Metric Definitions Table */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between flex-wrap gap-2">
            <div className="flex items-center gap-2">
              <Info className="h-5 w-5 text-emerald-700" />
              <CardTitle>Metric Schema &amp; Definitions Table</CardTitle>
            </div>
            <Badge variant="slate" className="font-mono">
              timezone: Asia/Kolkata
            </Badge>
          </div>
          <CardDescription>
            Exact field structure returned by the impact feed (`metric_key`,
            `metric_value`, `as_of_timestamp`, `timezone`, `definition`).
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto rounded-xl border border-slate-200">
            <table className="w-full min-w-[680px] text-left text-sm">
              <thead className="bg-slate-50 text-xs font-bold uppercase tracking-wider text-slate-600">
                <tr>
                  <th className="px-4 py-3">Metric Label</th>
                  <th className="px-4 py-3">metric_key</th>
                  <th className="px-4 py-3 text-right">metric_value</th>
                  <th className="px-4 py-3">Definition</th>
                  <th className="px-4 py-3">Timestamp (IST)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 bg-white">
                {allMetrics.map((m) => (
                  <tr key={m.metric_key} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3 font-semibold text-slate-900">
                      {m.label}
                    </td>
                    <td className="px-4 py-3 font-mono text-xs text-emerald-800">
                      {m.metric_key}
                    </td>
                    <td className="px-4 py-3 text-right font-bold text-slate-900">
                      {metricPreviewState === "unavailable"
                        ? "—"
                        : m.metric_value.toLocaleString("en-IN")}
                    </td>
                    <td className="px-4 py-3 text-xs leading-relaxed text-slate-600 max-w-md">
                      {m.definition}
                    </td>
                    <td className="px-4 py-3 font-mono text-[11px] text-slate-500 whitespace-nowrap">
                      {m.formatted_ist}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* District Snapshot */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-5 w-5 text-emerald-700" />
            <CardTitle>Tamil Nadu District Activity Snapshot (Mock Demo)</CardTitle>
          </div>
          <CardDescription>
            Regional distribution across participating NGOs and completed Mahal events.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
            {DISTRICT_SNAPSHOT.map((row) => (
              <div
                key={row.district}
                className="rounded-xl border border-slate-200 bg-slate-50 p-4"
              >
                <p className="text-sm font-bold text-slate-900">{row.district}</p>
                <p className="mt-2 text-2xl font-extrabold text-emerald-700">
                  {metricPreviewState === "zero_events"
                    ? "0"
                    : row.mahalEvents.toLocaleString("en-IN")}
                </p>
                <p className="text-xs text-slate-500">Mahal events completed</p>
                <div className="mt-3 border-t border-slate-200 pt-2 text-xs text-slate-600 space-y-0.5">
                  <p>{row.ngos} active NGOs</p>
                  <p>
                    {row.mealsConfirmed.toLocaleString("en-IN")} confirmed meals (demo)
                  </p>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-6 flex flex-wrap gap-3">
            <Link href="/donate-food">
              <Button>
                Submit a Family Donation
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
            <Link href="/ngo-directory">
              <Button variant="outline">View Public NGO Directory</Button>
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
