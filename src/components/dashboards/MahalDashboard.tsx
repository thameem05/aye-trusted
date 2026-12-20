"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Building2,
  Bell,
  Plus,
  PenTool,
  MailCheck,
  AlertCircle,
  CheckCircle2,
  FileWarning,
  Truck,
  FileCheck2,
  ShieldAlert,
  LayoutDashboard,
  ArrowRight,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { InteractiveTabBar, type InteractiveTabItem } from "@/components/ui/InteractiveTabBar";
import { cn } from "@/lib/utils";

type MahalTab =
  | "overview"
  | "register_event"
  | "events"
  | "manual_surplus"
  | "collection"
  | "issues";

export function MahalDashboard() {
  const {
    session,
    signedAgreement,
    mahalEvents,
    ngos,
    addMahalEvent,
    sendPreEventAlert,
    submitEventSurplusReport,
    submitNoSurplusReport,
    submitManualSurplusReport,
    initiateEmailOtp,
    verifyManagerOtpAndHandover,
    releaseNoShowAllocation,
    submitIssueReport,
  } = useAuth();

  const [tab, setTab] = useState<MahalTab>("overview");

  // Section 5: Register Event (NO attendee count or prepared-food quantity!)
  const [eventType, setEventType] = useState("");
  const [eventTitle, setEventTitle] = useState("");
  const [clientName, setClientName] = useState("");
  const [clientMobile, setClientMobile] = useState("");
  const [clientEmail, setClientEmail] = useState("");
  const [eventDate, setEventDate] = useState("2026-12-20");
  const [startTime, setStartTime] = useState("18:30");
  const [closingTime, setClosingTime] = useState("22:30");
  const [catererDetails, setCatererDetails] = useState("");
  const [createdReqNotice, setCreatedReqNotice] = useState<string | null>(null);

  // Section 7: Normal Event Surplus Report Modal/Inline
  const [reportingEventId, setReportingEventId] = useState<string | null>(null);
  const [surplusItems, setSurplusItems] = useState("Sambar Rice, Curd Rice, Veg Biryani");
  const [surplusQty, setSurplusQty] = useState("110");
  const [surplusPrepTime, setSurplusPrepTime] = useState("20:00 IST");
  const [surplusStorage, setSurplusStorage] = useState(
    "Kept covered in clean stainless-steel vessels above 60°C"
  );
  const [surplusReadiness, setSurplusReadiness] = useState<
    "Ready for collection" | "Not yet ready"
  >("Ready for collection");
  const [surplusDeadline, setSurplusDeadline] = useState("23:30 IST");
  const [surplusRemarks, setSurplusRemarks] = useState("");

  // Section 10: Manual Surplus Report (Client Declined)
  const [msrConfirmedDeclined, setMsrConfirmedDeclined] = useState(false);
  const [msrItems, setMsrItems] = useState("");
  const [msrQty, setMsrQty] = useState("75");
  const [msrPrepTime, setMsrPrepTime] = useState("20:15 IST");
  const [msrStorage, setMsrStorage] = useState(
    "Sealed food-grade stainless-steel vessels"
  );
  const [msrDeadline, setMsrDeadline] = useState("23:30 IST");
  const [msrRemarks, setMsrRemarks] = useState("");
  const [msrCreatedId, setMsrCreatedId] = useState<string | null>(null);

  // Section 9: Blind Email OTP Entry
  const [otpInputs, setOtpInputs] = useState<Record<string, string>>({});
  const [qtyInputs, setQtyInputs] = useState<Record<string, string>>({});
  const [otpFeedback, setOtpFeedback] = useState<Record<string, { ok: boolean; msg: string }>>({});

  // Issue form
  const [issueCategory, setIssueCategory] = useState("Collection Timing");
  const [issueRef, setIssueRef] = useState("");
  const [issueDesc, setIssueDesc] = useState("");
  const [issueCreatedId, setIssueCreatedId] = useState<string | null>(null);

  const handleRegisterBooking = (e: React.FormEvent) => {
    e.preventDefault();
    if (!eventType.trim() || !eventTitle.trim() || !clientName.trim() || !clientMobile.trim()) return;
    const reqRef = `REQ-${Math.floor(2000 + Math.random() * 7000)}`;
    addMahalEvent({
      id: reqRef,
      mahalId: session?.organizationId ?? "MHL-MDU-0114",
      mahalName: session?.organizationName ?? "Sri Karpagam Thirumana Mandapam",
      district: session?.district ?? "Madurai",
      lat: 9.9195,
      lng: 78.0975,
      eventType: eventType.trim(),
      eventTitle: eventTitle.trim(),
      eventDate,
      startTime,
      expectedClosingTime: closingTime,
      catererDetails: catererDetails.trim() || undefined,
      clientName: clientName.trim(),
      clientMobile: clientMobile.trim(),
      clientEmail: clientEmail.trim() || "client@example.com",
      clientConsent: "pending",
      clientAgreementStatus: "pending_client_signature",
      eventId: null,
      surplusReportId: null,
      preAlertStatus: "Pending",
      surplusStatus: "Pending",
      estimatedMeals: 0,
      status: "Agreement Awaiting Client",
      allocations: [],
    });
    setCreatedReqNotice(
      `Booking request ${reqRef} logged (not an Event ID yet). Send the Client Digital Agreement so the client can sign.`
    );
    setEventType("");
    setEventTitle("");
    setClientName("");
    setClientMobile("");
    setClientEmail("");
    setCatererDetails("");
    setTab("events");
  };

  const handleManualSurplusSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!msrConfirmedDeclined || !msrItems.trim()) return;
    const msrId = submitManualSurplusReport({
      mahalName: session?.organizationName ?? "Sri Karpagam Thirumana Mandapam",
      district: session?.district ?? "Madurai",
      foodItems: msrItems.trim(),
      estimatedMeals: Number(msrQty) || 50,
      foodPrepTime: msrPrepTime,
      storageCondition: msrStorage,
      collectionReadiness: "Ready for collection",
      collectionDeadline: msrDeadline,
      remarks: msrRemarks.trim(),
    });
    setMsrCreatedId(msrId);
    setMsrItems("");
    setMsrRemarks("");
    setMsrConfirmedDeclined(false);
  };

  const confirmedEvents = mahalEvents.filter((e) => Boolean(e.eventId));
  const manualReports = mahalEvents.filter((e) => Boolean(e.surplusReportId));
  const pendingClient = mahalEvents.filter(
    (e) => e.clientAgreementStatus === "pending_client_signature"
  );
  const totalVolsAcrossNgos = ngos
    .filter((n) => n.approved)
    .reduce((s, n) => s + n.activeVolunteers, 0);

  const activeOtpCount = mahalEvents.filter((e) => e.allocations.length > 0).length;

  const TABS: InteractiveTabItem<MahalTab>[] = [
    {
      id: "overview",
      label: "Overview",
      icon: LayoutDashboard,
      description: "Live snapshot of client-signed Event IDs, pending requests, and volunteer pool.",
    },
    {
      id: "register_event",
      label: "Register Event",
      icon: Plus,
      description: "Create a planned booking request and initiate Client Digital Signature (no food guess upfront).",
    },
    {
      id: "events",
      label: "Events & Alerts",
      icon: Bell,
      count: pendingClient.length + confirmedEvents.length,
      pulse: pendingClient.length > 0,
      description: "Manage Client Agreement status, 30-min Pre-Food Alerts, and actual post-event surplus.",
    },
    {
      id: "manual_surplus",
      label: "Manual Surplus Report",
      icon: FileWarning,
      count: manualReports.length,
      description: "Client-declined fallback route: report unexpected surplus without creating an Event ID.",
    },
    {
      id: "collection",
      label: "Collection Tracking (Email OTP)",
      icon: MailCheck,
      count: activeOtpCount,
      pulse: activeOtpCount > 0,
      description: "Issue single-use Email OTP to assigned Volunteer Leaders and verify food handover.",
    },
    {
      id: "issues",
      label: "Report Issue",
      icon: ShieldAlert,
      description: "Escalate collection delays, volunteer mismatch, or timing issues directly to Admin.",
    },
  ];

  return (
    <div className="space-y-6">
      {/* Platform Agreement Banner */}
      <Card
        className={
          signedAgreement
            ? "border-emerald-200 bg-emerald-50/40"
            : "border-amber-300 bg-amber-50/60"
        }
      >
        <CardContent className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            {signedAgreement ? (
              <CheckCircle2 className="mt-0.5 h-6 w-6 shrink-0 text-emerald-700" />
            ) : (
              <AlertCircle className="mt-0.5 h-6 w-6 shrink-0 text-amber-700" />
            )}
            <div className="space-y-1 text-sm">
              <p className="font-bold text-slate-900">
                Manager Platform Agreement:{" "}
                {signedAgreement ? "Signed & Active" : "Signature Required"}
              </p>
              <p className="text-xs text-slate-600">
                {signedAgreement
                  ? `${signedAgreement.agreementId} (${signedAgreement.version}) signed on ${signedAgreement.signedAtIST}. Separate from any Client Agreement.`
                  : "Complete your Manager Platform Agreement (or Change Manager) in /agreement."}
              </p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link href="/agreement">
              <Button size="sm" variant={signedAgreement ? "outline" : "default"}>
                <FileCheck2 className="h-4 w-4" />
                {signedAgreement ? "Agreement & Change Manager" : "Sign Agreement"}
              </Button>
            </Link>
            <Link href="/client-agreement">
              <Button size="sm" variant="amber">
                <PenTool className="h-4 w-4" />
                Client Signature Pad
              </Button>
            </Link>
          </div>
        </CardContent>
      </Card>

      {/* Dashboard Area Tabs (Interactive Navigation) */}
      <InteractiveTabBar
        items={TABS}
        activeId={tab}
        onChange={setTab}
        ariaLabel="Mahal Manager workspace sections"
      />

      {/* 1. OVERVIEW */}
      {tab === "overview" && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            {
              label: "Confirmed Event IDs",
              value: confirmedEvents.length,
              valueColor: "text-emerald-700",
              note: "Client signed digitally",
              targetTab: "events" as MahalTab,
              cta: "Open Events",
            },
            {
              label: "Awaiting Client Signature",
              value: pendingClient.length,
              valueColor: "text-amber-600",
              note: "Non-event booking requests",
              targetTab: "events" as MahalTab,
              cta: "Manage Requests",
            },
            {
              label: "Manual Surplus Reports",
              value: manualReports.length,
              valueColor: "text-slate-900",
              note: "Client declined fallback",
              targetTab: "manual_surplus" as MahalTab,
              cta: "Report Surplus",
            },
            {
              label: "District NGO Volunteer Pool",
              value: totalVolsAcrossNgos,
              valueColor: "text-slate-900",
              note: "Count view only (NGO-managed)",
              targetTab: "collection" as MahalTab,
              cta: "Track Collections",
            },
          ].map((kpi) => (
            <button
              key={kpi.label}
              type="button"
              onClick={() => setTab(kpi.targetTab)}
              className="group text-left rounded-2xl border border-slate-200/85 bg-white/95 p-5 shadow-xs transition-all hover:-translate-y-0.5 hover:border-emerald-300 hover:shadow-md cursor-pointer active:scale-[0.99]"
            >
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-bold uppercase text-slate-500">
                  {kpi.label}
                </p>
                <ArrowRight className="h-3.5 w-3.5 text-slate-300 transition-all group-hover:translate-x-0.5 group-hover:text-emerald-700" />
              </div>
              <p className={cn("mt-1.5 tabular-nums text-3xl font-extrabold", kpi.valueColor)}>
                {kpi.value}
              </p>
              <div className="mt-1.5 flex items-center justify-between text-[11px]">
                <span className="text-slate-500">{kpi.note}</span>
                <span className="font-semibold text-emerald-700 opacity-0 transition-opacity group-hover:opacity-100">
                  {kpi.cta}
                </span>
              </div>
            </button>
          ))}
        </div>
      )}

      {/* 2. REGISTER EVENT (NO ATTENDEE COUNT OR FOOD QUANTITY) */}
      {tab === "register_event" && (
        <Card className="max-w-3xl">
          <CardHeader>
            <div className="flex items-center gap-2">
              <Building2 className="h-5 w-5 text-emerald-700" />
              <CardTitle>Register Planned Event (Starts Client Agreement Process)</CardTitle>
            </div>
            <CardDescription>
              Per specification Section 5: Do NOT collect expected attendee count or
              prepared-food quantity here. Actual food quantity is declared after the
              event. No Event ID is issued until the client digitally signs.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleRegisterBooking} className="space-y-4">
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs text-slate-700">
                <strong>Mahal Profile (Auto-populated):</strong>{" "}
                {session?.organizationName ?? "Sri Karpagam Thirumana Mandapam"} •{" "}
                {session?.district ?? "Madurai"}
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="space-y-1">
                  <label htmlFor="mahal-event-type" className="text-xs font-bold text-slate-700">
                    Event Type *
                  </label>
                  <Input
                    id="mahal-event-type"
                    required
                    placeholder="e.g., Wedding Reception, Seemantham, Engagement"
                    value={eventType}
                    onChange={(e) => setEventType(e.target.value)}
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700">
                    Event Title *
                  </label>
                  <Input
                    required
                    placeholder="e.g., Arun & Priya Wedding Reception"
                    value={eventTitle}
                    onChange={(e) => setEventTitle(e.target.value)}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700">
                    Client / Organiser Name *
                  </label>
                  <Input
                    required
                    placeholder="e.g., Sundararajan K."
                    value={clientName}
                    onChange={(e) => setClientName(e.target.value)}
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700">
                    Client Mobile (Private) *
                  </label>
                  <Input
                    required
                    placeholder="+91 98400 XXXXX"
                    value={clientMobile}
                    onChange={(e) => setClientMobile(e.target.value)}
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700">
                    Client Email (Agreement Link)
                  </label>
                  <Input
                    type="email"
                    placeholder="client@example.com"
                    value={clientEmail}
                    onChange={(e) => setClientEmail(e.target.value)}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700">
                    Event Date *
                  </label>
                  <Input
                    type="date"
                    value={eventDate}
                    onChange={(e) => setEventDate(e.target.value)}
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700">
                    Event Starting Time *
                  </label>
                  <Input
                    type="time"
                    value={startTime}
                    onChange={(e) => setStartTime(e.target.value)}
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700">
                    Expected Food-Service Closing *
                  </label>
                  <Input
                    type="time"
                    value={closingTime}
                    onChange={(e) => setClosingTime(e.target.value)}
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700">
                  Caterer Details (Optional)
                </label>
                <Input
                  placeholder="e.g., Sri Lakshmi Traditional Caterers"
                  value={catererDetails}
                  onChange={(e) => setCatererDetails(e.target.value)}
                />
              </div>

              <Button type="submit" size="lg">
                <Plus className="h-4 w-4" />
                Create Booking Request &amp; Prepare Client Agreement
              </Button>
            </form>
          </CardContent>
        </Card>
      )}

      {/* 3. UPCOMING / ACTIVE EVENTS, PRE-EVENT ALERT & SURPLUS REPORT */}
      {tab === "events" && (
        <div className="space-y-4">
          {createdReqNotice && (
            <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-xs font-medium text-emerald-950">
              {createdReqNotice}
            </div>
          )}

          {mahalEvents.map((ev) => (
            <Card key={ev.id}>
              <CardContent className="p-5 space-y-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs font-bold text-slate-500">
                        {ev.id}
                      </span>
                      {ev.eventId ? (
                        <Badge variant="solidEmerald">Event ID: {ev.eventId}</Badge>
                      ) : ev.surplusReportId ? (
                        <Badge variant="amber">
                          Manual Surplus ID: {ev.surplusReportId}
                        </Badge>
                      ) : (
                        <Badge variant="slate">No Event ID Yet</Badge>
                      )}
                      <Badge
                        variant={
                          ev.status === "Closed"
                            ? "emerald"
                            : ev.status === "Client Declined"
                            ? "rose"
                            : "amber"
                        }
                      >
                        {ev.status}
                      </Badge>
                    </div>
                    <h3 className="text-base font-bold text-slate-900">
                      {ev.eventTitle}
                    </h3>
                    <p className="text-xs text-slate-600">
                      {ev.eventType} • {ev.eventDate} ({ev.startTime} –{" "}
                      {ev.expectedClosingTime} IST) • Client: {ev.clientName}
                    </p>
                  </div>

                  {/* Pre-event readiness status for agreement-based events */}
                  {ev.eventId && (
                    <div className="text-right text-xs">
                      <Badge
                        variant={ev.preAlertStatus === "Sent" ? "emerald" : "amber"}
                      >
                        Pre-Event NGO Alert: {ev.preAlertStatus}
                      </Badge>
                      {ev.preAlertSentAtIST && (
                        <p className="mt-1 text-[11px] text-slate-500">
                          Sent {ev.preAlertSentAtIST}
                        </p>
                      )}
                    </div>
                  )}
                </div>

                {/* Action buttons strictly governed by workflow state */}
                <div className="flex flex-wrap gap-2">
                  {ev.clientAgreementStatus === "pending_client_signature" && (
                    <Link href={`/client-agreement?event=${ev.id}`}>
                      <Button size="sm">
                        <PenTool className="h-3.5 w-3.5" />
                        Open Client Digital Signature
                      </Button>
                    </Link>
                  )}

                  {ev.eventId && ev.preAlertStatus === "Pending" && (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => sendPreEventAlert(ev.id)}
                    >
                      <Bell className="h-3.5 w-3.5" />
                      Send 30-Min Pre-Event NGO Readiness Alert
                    </Button>
                  )}

                  {ev.eventId && ev.surplusStatus === "Pending" && (
                    <>
                      <Button
                        size="sm"
                        onClick={() => setReportingEventId(ev.id)}
                      >
                        Declare Surplus Food
                      </Button>
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() => submitNoSurplusReport(ev.id)}
                      >
                        Declare No Surplus
                      </Button>
                    </>
                  )}

                  {ev.clientAgreementStatus === "declined_no_event_id" &&
                    !ev.surplusReportId && (
                      <Button
                        size="sm"
                        variant="amber"
                        onClick={() => setTab("manual_surplus")}
                      >
                        Use Separate Manual Surplus Route
                      </Button>
                    )}
                </div>

                {/* Normal Event Surplus Report Inline Form (Section 7) */}
                {reportingEventId === ev.id && (
                  <div className="rounded-xl border border-emerald-200 bg-emerald-50/40 p-4 space-y-3">
                    <p className="text-xs font-bold text-emerald-950">
                      Submit Manager-Declared Surplus Report for {ev.eventId}
                    </p>
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <Input
                        placeholder="Food items (e.g., Rice, sambar, poriyal)"
                        value={surplusItems}
                        onChange={(e) => setSurplusItems(e.target.value)}
                      />
                      <Input
                        type="number"
                        placeholder="Estimated surplus quantity (meals)"
                        value={surplusQty}
                        onChange={(e) => setSurplusQty(e.target.value)}
                      />
                      <Input
                        placeholder="Food preparation time (e.g., 20:00 IST)"
                        value={surplusPrepTime}
                        onChange={(e) => setSurplusPrepTime(e.target.value)}
                      />
                      <Input
                        placeholder="Collection deadline (e.g., 23:30 IST)"
                        value={surplusDeadline}
                        onChange={(e) => setSurplusDeadline(e.target.value)}
                      />
                    </div>
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <Input
                        placeholder="Storage condition declaration"
                        value={surplusStorage}
                        onChange={(e) => setSurplusStorage(e.target.value)}
                      />
                      <select
                        value={surplusReadiness}
                        onChange={(e) =>
                          setSurplusReadiness(
                            e.target.value as "Ready for collection" | "Not yet ready"
                          )
                        }
                        className="flex min-h-11 w-full rounded-lg border border-slate-300 bg-white px-3 text-xs font-semibold"
                      >
                        <option>Ready for collection</option>
                        <option>Not yet ready</option>
                      </select>
                    </div>
                    <Input
                      placeholder="Handling / gate remarks (optional)"
                      value={surplusRemarks}
                      onChange={(e) => setSurplusRemarks(e.target.value)}
                    />
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        onClick={() => {
                          submitEventSurplusReport(ev.id, {
                            foodItems: surplusItems,
                            estimatedMeals: Number(surplusQty) || 80,
                            foodPrepTime: surplusPrepTime,
                            storageCondition: surplusStorage,
                            collectionReadiness: surplusReadiness,
                            collectionDeadline: surplusDeadline,
                            remarks: surplusRemarks,
                          });
                          setReportingEventId(null);
                        }}
                      >
                        Publish Collection Request to NGOs
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => setReportingEventId(null)}
                      >
                        Cancel
                      </Button>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* 4. MANUAL SURPLUS REPORT (SECTION 10 — CLIENT DECLINED) */}
      {tab === "manual_surplus" && (
        <Card className="max-w-3xl border-amber-300">
          <CardHeader>
            <div className="flex items-center gap-2">
              <FileWarning className="h-5 w-5 text-amber-700" />
              <CardTitle>
                Manual Surplus-Only Report (Client Declined Agreement)
              </CardTitle>
            </div>
            <CardDescription>
              Use this exception route ONLY when the client declined the event-specific
              agreement and no Event ID exists. Generates a{" "}
              <strong>Manual Surplus Report ID</strong> (never an Event ID) and{" "}
              <strong>never shares client identity or event details with NGOs</strong>.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-xs text-amber-950">
              <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
              <span>
                <strong>Privacy Guarantee:</strong> NGOs receive ONLY the Mahal name &amp;
                location, food items, estimated quantity, prep time, storage condition,
                and collection deadline. Client name, phone, and signature are excluded.
              </span>
            </div>

            {msrCreatedId && (
              <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-xs font-semibold text-emerald-900">
                Created Manual Surplus Report ID:{" "}
                <code className="font-mono font-extrabold">{msrCreatedId}</code> (Not an
                Event ID). Published privately to eligible NGOs.
              </div>
            )}

            <form onSubmit={handleManualSurplusSubmit} className="space-y-3.5">
              <label className="flex items-start gap-2.5 rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs font-semibold text-slate-800 cursor-pointer">
                <input
                  type="checkbox"
                  checked={msrConfirmedDeclined}
                  onChange={(e) => setMsrConfirmedDeclined(e.target.checked)}
                  className="mt-0.5 h-4 w-4 rounded border-slate-300 text-emerald-700"
                />
                <span>
                  I confirm that the client declined / did not sign the event-specific
                  agreement, no Event ID exists, and this is a manual surplus-only
                  report.
                </span>
              </label>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <Input
                  required
                  placeholder="Available food items *"
                  value={msrItems}
                  onChange={(e) => setMsrItems(e.target.value)}
                />
                <Input
                  type="number"
                  required
                  placeholder="Estimated surplus quantity (meals)"
                  value={msrQty}
                  onChange={(e) => setMsrQty(e.target.value)}
                />
                <Input
                  placeholder="Preparation / completion time"
                  value={msrPrepTime}
                  onChange={(e) => setMsrPrepTime(e.target.value)}
                />
                <Input
                  placeholder="Collection deadline"
                  value={msrDeadline}
                  onChange={(e) => setMsrDeadline(e.target.value)}
                />
              </div>

              <Input
                placeholder="Storage condition declaration"
                value={msrStorage}
                onChange={(e) => setMsrStorage(e.target.value)}
              />
              <Textarea
                placeholder="Gate/pickup remarks (do not include client personal data)"
                value={msrRemarks}
                onChange={(e) => setMsrRemarks(e.target.value)}
              />

              <Button
                type="submit"
                variant="amber"
                disabled={!msrConfirmedDeclined}
                className="font-bold"
              >
                Submit Manual Surplus-Only Report
              </Button>
            </form>
          </CardContent>
        </Card>
      )}

      {/* 5. COLLECTION TRACKING & BLIND EMAIL OTP VERIFICATION (SECTION 9) */}
      {tab === "collection" && (
        <div className="space-y-4">
          <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-xs text-emerald-950">
            <strong>Email-Only OTP Security Rule:</strong> The Manager initiates sending
            the single-use Email OTP to the assigned Volunteer Leader&apos;s
            registered email address. The OTP is <strong>never displayed</strong> on the
            Manager screen—the Volunteer Leader checks their email (visible in the NGO
            Workspace) and shares the code upon arrival.
          </div>

          {mahalEvents
            .filter((e) => e.allocations.length > 0)
            .map((ev) => (
              <Card key={ev.id}>
                <CardHeader>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <CardTitle className="text-base">{ev.eventTitle}</CardTitle>
                      <CardDescription>
                        Reference:{" "}
                        <code className="font-mono font-bold text-emerald-800">
                          {ev.eventId ?? ev.surplusReportId}
                        </code>{" "}
                        • Declared Est: {ev.estimatedMeals} meals
                      </CardDescription>
                    </div>
                    <Badge variant={ev.status === "Closed" ? "emerald" : "amber"}>
                      {ev.status}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  {ev.allocations.map((alloc) => {
                    const feedback = otpFeedback[alloc.allocationId];
                    return (
                      <div
                        key={alloc.allocationId}
                        className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-3"
                      >
                        <div className="grid grid-cols-1 gap-2 text-xs sm:grid-cols-4">
                          <div>
                            <span className="text-slate-500">NGO &amp; Contact</span>
                            <p className="font-bold text-slate-900">{alloc.ngoName}</p>
                            <p className="text-slate-600">{alloc.ngoContact}</p>
                          </div>
                          <div>
                            <span className="text-slate-500">Volunteer Leader</span>
                            <p className="font-bold text-slate-900">
                              {alloc.volunteerHeadName}
                            </p>
                            <p className="text-slate-600">
                              Team size: {alloc.teamMemberCount} • ETA:{" "}
                              {alloc.expectedArrivalTime}
                            </p>
                          </div>
                          <div>
                            <span className="text-slate-500">Leader Email &amp; Mobile</span>
                            <p className="font-mono text-slate-800">
                              {alloc.volunteerHeadEmail}
                            </p>
                            <p className="text-slate-500">
                              {alloc.volunteerHeadMobile} (Contact only)
                            </p>
                          </div>
                          <div>
                            <span className="text-slate-500">Allocated / Handover</span>
                            <p className="font-bold text-emerald-800">
                              Allocated: {alloc.allocatedQuantity} meals
                            </p>
                            {alloc.handedOverQuantity !== undefined && (
                              <p className="font-bold text-slate-900">
                                Handed Over: {alloc.handedOverQuantity} meals
                              </p>
                            )}
                          </div>
                        </div>

                        {alloc.otpVerified ? (
                          <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-emerald-800">
                            <CheckCircle2 className="h-4 w-4" />
                            <span>
                              Email OTP Verified • Handed Over:{" "}
                              {alloc.handedOverQuantity} meals
                              {alloc.distributionAcknowledged
                                ? ` • Distribution Acknowledged (${alloc.distributionDestination})`
                                : " • Awaiting NGO Distribution Acknowledgment"}
                            </span>
                          </div>
                        ) : (
                          <div className="space-y-3 border-t border-slate-200 pt-3">
                            {!alloc.otpInitiated ? (
                              <div className="flex flex-wrap gap-2">
                                <Button
                                  size="sm"
                                  onClick={() =>
                                    initiateEmailOtp(ev.id, alloc.allocationId)
                                  }
                                >
                                  <MailCheck className="h-4 w-4" />
                                  Generate / Send Email OTP to Leader
                                </Button>
                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={() =>
                                    releaseNoShowAllocation(ev.id, alloc.allocationId)
                                  }
                                >
                                  Release Assignment (No-Show Policy)
                                </Button>
                              </div>
                            ) : (
                              <div className="flex flex-wrap items-end gap-2">
                                <div className="space-y-1">
                                  <label className="text-[11px] font-bold text-slate-700">
                                    Enter OTP from Volunteer Leader&apos;s Email
                                  </label>
                                  <Input
                                    placeholder="6-digit Email OTP"
                                    value={otpInputs[alloc.allocationId] ?? ""}
                                    onChange={(e) =>
                                      setOtpInputs((prev) => ({
                                        ...prev,
                                        [alloc.allocationId]: e.target.value,
                                      }))
                                    }
                                    className="h-9 min-h-9 w-40 font-mono text-xs"
                                  />
                                </div>
                                <div className="space-y-1">
                                  <label className="text-[11px] font-bold text-slate-700">
                                    Actual Handover Qty (Meals)
                                  </label>
                                  <Input
                                    type="number"
                                    value={
                                      qtyInputs[alloc.allocationId] ??
                                      String(alloc.allocatedQuantity)
                                    }
                                    onChange={(e) =>
                                      setQtyInputs((prev) => ({
                                        ...prev,
                                        [alloc.allocationId]: e.target.value,
                                      }))
                                    }
                                    className="h-9 min-h-9 w-28 text-xs"
                                  />
                                </div>
                                <Button
                                  size="sm"
                                  onClick={() => {
                                    const res = verifyManagerOtpAndHandover(
                                      ev.id,
                                      alloc.allocationId,
                                      otpInputs[alloc.allocationId] ?? "",
                                      Number(
                                        qtyInputs[alloc.allocationId] ??
                                          alloc.allocatedQuantity
                                      )
                                    );
                                    setOtpFeedback((prev) => ({
                                      ...prev,
                                      [alloc.allocationId]: {
                                        ok: res.ok,
                                        msg: res.message,
                                      },
                                    }));
                                  }}
                                >
                                  Validate OTP &amp; Confirm Handover
                                </Button>
                              </div>
                            )}

                            {feedback && (
                              <p
                                className={`text-xs font-semibold ${
                                  feedback.ok ? "text-emerald-700" : "text-rose-700"
                                }`}
                              >
                                {feedback.msg}
                              </p>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </CardContent>
              </Card>
            ))}

          {mahalEvents.every((e) => e.allocations.length === 0) && (
            <Card>
              <CardContent className="p-8 text-center text-sm text-slate-600">
                <Truck className="mx-auto h-8 w-8 text-slate-400 mb-2" />
                No NGO assignments yet. Publish a surplus report and accept it in the
                NGO workspace to test Email OTP handover.
              </CardContent>
            </Card>
          )}
        </div>
      )}

      {/* 6. REPORT ISSUE TO ADMIN */}
      {tab === "issues" && (
        <Card className="max-w-2xl">
          <CardHeader>
            <CardTitle>Report an Operational Issue to Admin</CardTitle>
            <CardDescription>
              Report pickup delays, OTP issues, or allocation concerns.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {issueCreatedId && (
              <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs font-semibold text-emerald-900">
                Issue <code className="font-mono">{issueCreatedId}</code> submitted to
                Admin Issue Inbox.
              </div>
            )}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!issueDesc.trim()) return;
                const id = submitIssueReport({
                  reporterRole: "Mahal Manager",
                  reporterName: `${session?.name ?? "Mahal Manager"} (${
                    session?.organizationName ?? "Mahal"
                  })`,
                  relatedRef: issueRef.trim() || "MHL-MDU-0114",
                  category: issueCategory,
                  description: issueDesc.trim(),
                });
                setIssueCreatedId(id);
                setIssueDesc("");
              }}
              className="space-y-3"
            >
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <select
                  value={issueCategory}
                  onChange={(e) => setIssueCategory(e.target.value)}
                  className="flex min-h-11 w-full rounded-lg border border-slate-300 bg-white px-3 text-xs font-semibold"
                >
                  <option>Collection Timing</option>
                  <option>Assigned Collection Team</option>
                  <option>Email OTP Delivery</option>
                  <option>Other Operational Concern</option>
                </select>
                <Input
                  placeholder="Related Event ID or Report ID"
                  value={issueRef}
                  onChange={(e) => setIssueRef(e.target.value)}
                />
              </div>
              <Textarea
                required
                placeholder="Describe the issue..."
                value={issueDesc}
                onChange={(e) => setIssueDesc(e.target.value)}
              />
              <Button type="submit">Submit Issue to Admin</Button>
            </form>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
