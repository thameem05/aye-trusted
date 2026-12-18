import React from "react";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  XCircle,
  MailCheck,
  ShieldAlert,
  FileSignature,
  Utensils,
  Truck,
  Building2,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";

export default function HowItWorksPage() {
  return (
    <div className="mx-auto max-w-7xl space-y-12 px-4 py-10 sm:px-6 sm:py-14">
      {/* Page Header */}
      <div className="max-w-3xl space-y-3">
        <Badge variant="emerald">Operational Architecture</Badge>
        <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
          How AYE TRUSTED Works — Dual Workflow &amp; Safe Handover
        </h1>
        <p className="text-base leading-relaxed text-slate-600">
          Designed specifically for Tamil Nadu&apos;s wedding halls (Mahals), event
          caterers, and family celebrations—respecting client privacy while ensuring
          every rescued meal is verified via Email (SMTP) OTP.
        </p>
      </div>

      {/* Dual Workflow Comparison */}
      <section className="space-y-5" aria-labelledby="dual-workflow-heading">
        <div className="space-y-1">
          <h2
            id="dual-workflow-heading"
            className="text-2xl font-extrabold text-slate-900"
          >
            Dual Workflow for Organised Mahal Events
          </h2>
          <p className="text-sm text-slate-600">
            A Mahal Manager&apos;s platform agreement is separate from an event client&apos;s
            consent. The Manager cannot sign on a client&apos;s behalf.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {/* Route A: Client Agrees */}
          <Card className="border-emerald-300 bg-emerald-50/40">
            <CardHeader>
              <div className="flex items-center justify-between">
                <Badge variant="solidEmerald">Path A • Client Agrees</Badge>
                <CheckCircle2 className="h-6 w-6 text-emerald-700" />
              </div>
              <CardTitle className="pt-2 text-xl text-emerald-950">
                Client Opts In → Unique Event ID Created
              </CardTitle>
              <CardDescription>
                The wedding/event host explicitly consents to pre-scheduled surplus
                coordination before the function begins.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3 text-sm text-slate-700">
              <div className="rounded-xl border border-emerald-200 bg-white p-4 space-y-2">
                <p className="font-bold text-slate-900">What happens:</p>
                <ul className="list-disc pl-5 space-y-1.5 text-slate-600">
                  <li>
                    A tracked <code className="font-mono text-xs text-emerald-800">EVT-TN-...</code>{" "}
                    Event ID is generated for the function.
                  </li>
                  <li>
                    Nearby verified NGOs receive advance notice of potential post-function
                    pickup timing.
                  </li>
                  <li>
                    Completed rescue increments{" "}
                    <span className="font-semibold">Events completed</span> and links to
                    confirmed meal metrics.
                  </li>
                </ul>
              </div>
            </CardContent>
          </Card>

          {/* Route B: Client Declines */}
          <Card className="border-amber-300 bg-amber-50/40">
            <CardHeader>
              <div className="flex items-center justify-between">
                <Badge variant="amber">Path B • Client Declines</Badge>
                <XCircle className="h-6 w-6 text-amber-700" />
              </div>
              <CardTitle className="pt-2 text-xl text-amber-950">
                Client Declines → No Event ID Created
              </CardTitle>
              <CardDescription>
                If the hosting family declines pre-event enrollment, their decision is
                respected completely.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3 text-sm text-slate-700">
              <div className="rounded-xl border border-amber-200 bg-white p-4 space-y-2">
                <p className="font-bold text-slate-900">What happens:</p>
                <ul className="list-disc pl-5 space-y-1.5 text-slate-600">
                  <li>
                    <strong>Zero Event ID</strong> is created and zero client details
                    are recorded in event tracking.
                  </li>
                  <li>
                    If hygienic surplus unexpectedly remains after service, the Manager
                    uses the{" "}
                    <span className="font-semibold">
                      Manual Surplus-Only Report Route
                    </span>{" "}
                    (no client identity attached).
                  </li>
                  <li>
                    Surplus is still rescued safely by an NGO without violating client
                    wishes.
                  </li>
                </ul>
              </div>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Individual / Family Route vs Mahal */}
      <Card>
        <CardHeader>
          <CardTitle className="text-xl">
            How Individual / Family Donations Differ
          </CardTitle>
          <CardDescription>
            Public donations through{" "}
            <Link href="/donate-food" className="text-emerald-700 font-semibold underline">
              Donate Food
            </Link>{" "}
            do not require a Mahal login or Event ID.
          </CardDescription>
        </CardHeader>
        <CardContent className="grid grid-cols-1 gap-4 md:grid-cols-3 text-sm">
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
            <Utensils className="h-5 w-5 text-emerald-700" />
            <h3 className="mt-2 font-bold text-slate-900">
              Individual Donation Report ID
            </h3>
            <p className="mt-1 text-slate-600">
              Generates a separate <code className="font-mono text-xs">IDR-TN-...</code>{" "}
              tracking reference—never mixed with Mahal Event IDs.
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
            <MailCheck className="h-5 w-5 text-emerald-700" />
            <h3 className="mt-2 font-bold text-slate-900">
              Email (SMTP) OTP Only
            </h3>
            <p className="mt-1 text-slate-600">
              All handover confirmations use Email (SMTP) OTP to keep verification
              accessible, auditable, and free from SMS OTP gatekeeping.
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
            <Truck className="h-5 w-5 text-emerald-700" />
            <h3 className="mt-2 font-bold text-slate-900">
              Food-Safety Check First
            </h3>
            <p className="mt-1 text-slate-600">
              Every donor declares preparation time, vessel hygiene, and absence of
              plate-waste contamination before dispatch.
            </p>
          </div>
        </CardContent>
      </Card>

      {/* CTA Banner */}
      <div className="flex flex-col items-start justify-between gap-4 rounded-2xl border border-emerald-200 bg-emerald-900 p-6 text-white sm:flex-row sm:items-center sm:p-8">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-amber-300 text-xs font-bold uppercase tracking-wider">
            <ShieldAlert className="h-4 w-4" />
            Ready to participate?
          </div>
          <h3 className="text-xl font-bold">
            Explore onboarding or submit a surplus report now
          </h3>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link href="/donate-food">
            <Button variant="amber" className="font-bold">
              Donate Surplus Food
            </Button>
          </Link>
          <Link href="/agreement">
            <Button
              variant="outline"
              className="border-emerald-300/40 bg-emerald-950/40 text-white hover:bg-emerald-800 hover:text-white"
            >
              <FileSignature className="h-4 w-4" />
              Manager Agreement
            </Button>
          </Link>
          <Link href="/join-mahal">
            <Button
              variant="outline"
              className="border-emerald-300/40 bg-emerald-950/40 text-white hover:bg-emerald-800 hover:text-white"
            >
              <Building2 className="h-4 w-4" />
              Join as Mahal
              <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
