"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  ShieldCheck,
  Building2,
  HeartHandshake,
  FileScan,
  AlertTriangle,
  Award,
  Search,
  MapPin,
  History,
  CheckCircle2,
  Eye,
  LayoutDashboard,
  Users,
  Radio,
  ArrowRight,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { OsmMap } from "@/components/maps/OsmMap";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { InteractiveTabBar, type InteractiveTabItem } from "@/components/ui/InteractiveTabBar";
import { cn } from "@/lib/utils";

type AdminTab =
  | "overview"
  | "mahal_approvals"
  | "ngo_approvals"
  | "directories"
  | "volunteers"
  | "ocr"
  | "issues"
  | "trust"
  | "live_events";

export function AdminDashboard() {
  const {
    ngos,
    mahalApplications,
    mahalEvents,
    ngoVolunteers,
    pollResponses,
    issueReports,
    auditLogs,
    signedAgreement,
    ngoSignedAgreement,
    agreementHistory,
    decideNgoApplication,
    decideMahalApplication,
    toggleNgoDirectoryConsent,
    awardRecognition,
    updateIssueStatus,
  } = useAuth();

  const [tab, setTab] = useState<AdminTab>("overview");
  const [adminRemarkMap, setAdminRemarkMap] = useState<Record<string, string>>({});
  const [dirSearch, setDirSearch] = useState("");
  const [eventSearch, setEventSearch] = useState("");
  const [recTitle, setRecTitle] = useState("District Surplus Hero 2026");

  // Computed metrics directly from underlying records (no static hardcoded totals)
  const stats = useMemo(() => {
    const totalVolunteers = ngos.reduce((s, n) => s + n.activeVolunteers, 0);
    const actualCollectedMeals = mahalEvents.reduce(
      (sum, ev) =>
        sum +
        ev.allocations.reduce((aSum, a) => aSum + (a.handedOverQuantity ?? 0), 0),
      0
    );
    const pendingMahals = mahalApplications.filter(
      (m) => m.status === "Pending Verification" || m.status === "Correction Required"
    ).length;
    const pendingNgos = ngos.filter(
      (n) => n.status === "Pending Verification" || n.status === "Correction Required"
    ).length;
    const openIssues = issueReports.filter(
      (i) => i.status !== "Resolved" && i.status !== "Closed"
    ).length;
    const registeredEvents = mahalEvents.filter((e) => Boolean(e.eventId)).length;

    return {
      registeredMahals: mahalApplications.length,
      registeredNgos: ngos.length,
      totalVolunteers,
      registeredEvents,
      actualCollectedMeals,
      pendingMahals,
      pendingNgos,
      openIssues,
    };
  }, [ngos, mahalApplications, mahalEvents, issueReports]);

  const searchedEvents = useMemo(() => {
    const q = eventSearch.trim().toLowerCase();
    if (!q) return mahalEvents;
    return mahalEvents.filter(
      (e) =>
        (e.eventId ?? "").toLowerCase().includes(q) ||
        (e.surplusReportId ?? "").toLowerCase().includes(q) ||
        e.id.toLowerCase().includes(q) ||
        e.eventTitle.toLowerCase().includes(q) ||
        e.mahalName.toLowerCase().includes(q)
    );
  }, [mahalEvents, eventSearch]);

  const NAV_ITEMS: InteractiveTabItem<AdminTab>[] = [
    {
      id: "overview",
      label: "Overview",
      icon: LayoutDashboard,
      description: "Platform totals derived directly from Mahals, NGOs, Event IDs, and audit logs.",
    },
    {
      id: "mahal_approvals",
      label: "Mahal Approvals",
      icon: Building2,
      count: stats.pendingMahals,
      pulse: stats.pendingMahals > 0,
      description: "Review Marriage Hall registrations, uploaded licences, and PaddleOCR verification scores.",
    },
    {
      id: "ngo_approvals",
      label: "NGO Approvals",
      icon: HeartHandshake,
      count: stats.pendingNgos,
      pulse: stats.pendingNgos > 0,
      description: "Inspect Trust certificates, OCR comparison matches, and approve NGO accounts.",
    },
    {
      id: "directories",
      label: "Directories",
      icon: MapPin,
      description: "Search approved Mahals and NGOs and manage Public Directory listing consent.",
    },
    {
      id: "volunteers",
      label: "Volunteer Monitoring",
      icon: Users,
      description: "Read-only governance view of NGO-registered volunteers and active availability polls.",
    },
    {
      id: "ocr",
      label: "OCR Monitoring",
      icon: FileScan,
      description: "Compare PaddleOCR extracted organization names & registration IDs against applicant inputs.",
    },
    {
      id: "issues",
      label: "Issue Reports",
      icon: AlertTriangle,
      count: stats.openIssues,
      pulse: stats.openIssues > 0,
      description: "Resolve operational escalation tickets submitted by Mahals, NGOs, and Volunteers.",
    },
    {
      id: "trust",
      label: "Trust & Recognition",
      icon: Award,
      description: "Review partner trust scores, recognition awards, and immutable agreement archives.",
    },
    {
      id: "live_events",
      label: "Live Events & Event ID Search",
      icon: Radio,
      description: "Inspect active rescues and trace client-signed Event IDs or manual surplus reports.",
    },
  ];

  return (
    <div className="space-y-6">
      {/* Admin Navigation Tabs (Interactive) */}
      <InteractiveTabBar
        items={NAV_ITEMS}
        activeId={tab}
        onChange={setTab}
        ariaLabel="Admin governance sections"
      />

      {/* 1. OVERVIEW */}
      {tab === "overview" && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { label: "Registered Mahals", value: stats.registeredMahals, note: "From Mahal records", targetTab: "directories" as AdminTab },
              { label: "Registered NGOs", value: stats.registeredNgos, note: `${ngos.filter((n) => n.approved).length} approved`, targetTab: "directories" as AdminTab },
              { label: "Registered Volunteers", value: stats.totalVolunteers, note: "NGO-managed (read-only)", targetTab: "volunteers" as AdminTab },
              { label: "Registered Events (Event ID)", value: stats.registeredEvents, note: "Client-signed events", targetTab: "live_events" as AdminTab },
              { label: "Food Donated (Actual Handover)", value: `${stats.actualCollectedMeals} meals`, note: "Excludes uncollected estimates", targetTab: "live_events" as AdminTab },
              { label: "Pending Mahal Approvals", value: stats.pendingMahals, note: "Separate queue", targetTab: "mahal_approvals" as AdminTab },
              { label: "Pending NGO Approvals", value: stats.pendingNgos, note: "Separate queue", targetTab: "ngo_approvals" as AdminTab },
              { label: "Open Issues", value: stats.openIssues, note: "Mahals, NGOs & Volunteers", targetTab: "issues" as AdminTab },
            ].map((card) => (
              <button
                key={card.label}
                type="button"
                onClick={() => setTab(card.targetTab)}
                className="group text-left rounded-2xl border border-slate-200/85 bg-white/95 p-5 shadow-xs transition-all hover:-translate-y-0.5 hover:border-emerald-300 hover:shadow-md cursor-pointer active:scale-[0.99]"
              >
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    {card.label}
                  </p>
                  <ArrowRight className="h-3.5 w-3.5 text-slate-300 transition-all group-hover:translate-x-0.5 group-hover:text-emerald-700" />
                </div>
                <p className="mt-1.5 tabular-nums text-2xl font-extrabold text-slate-900">
                  {card.value}
                </p>
                <p className="mt-1 text-[11px] text-slate-500">{card.note}</p>
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <Card>
              <CardHeader>
                <div className="flex items-center gap-2">
                  <History className="h-5 w-5 text-emerald-700" />
                  <CardTitle>Recent Admin &amp; Platform Audit Trail</CardTitle>
                </div>
              </CardHeader>
              <CardContent className="space-y-2.5 max-h-72 overflow-y-auto">
                {auditLogs.map((log) => (
                  <div
                    key={log.id}
                    className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs"
                  >
                    <div className="flex items-center justify-between font-bold text-slate-900">
                      <span>{log.action}</span>
                      <span className="font-mono text-[10px] text-slate-500">
                        {log.timestampIST}
                      </span>
                    </div>
                    <p className="text-slate-600 mt-0.5">
                      Actor: {log.actor} • Target: <code className="font-mono">{log.target}</code>
                    </p>
                    {log.reason && (
                      <p className="text-slate-500 mt-0.5">Note: {log.reason}</p>
                    )}
                  </div>
                ))}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <div className="flex items-center gap-2">
                  <ShieldCheck className="h-5 w-5 text-emerald-700" />
                  <CardTitle>Agreement Oversight Summary</CardTitle>
                </div>
                <CardDescription>
                  Document Verifier is part of the Admin role (no separate fourth
                  verifier role).
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-3 text-xs">
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
                  <p className="font-bold text-slate-900">
                    Mahal Manager Platform Agreements
                  </p>
                  <p className="mt-1 text-slate-600">
                    Active:{" "}
                    {signedAgreement
                      ? `${signedAgreement.agreementId} (${signedAgreement.signerName})`
                      : "Awaiting current Manager signature"}{" "}
                    • Historical Superseded Retained: {agreementHistory.length}
                  </p>
                </div>
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
                  <p className="font-bold text-slate-900">NGO Platform Agreements</p>
                  <p className="mt-1 text-slate-600">
                    {ngoSignedAgreement
                      ? `Signed: ${ngoSignedAgreement.agreementId} (${ngoSignedAgreement.organizationName})`
                      : "Pre-approved NGOs verified; new NGO demo agreement available at /agreement."}
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      )}

      {/* 2. SEPARATE MAHAL APPROVALS QUEUE */}
      {tab === "mahal_approvals" && (
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <Building2 className="h-5 w-5 text-emerald-700" />
              <CardTitle>Pending &amp; Registered Mahal Approvals Queue</CardTitle>
            </div>
            <CardDescription>
              PaddleOCR extracts and compares fields; Admin manually cross-verifies
              and makes the final decision (OCR never auto-approves).
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {mahalApplications.map((m) => (
              <div
                key={m.id}
                className="rounded-2xl border border-slate-200 bg-slate-50 p-4 space-y-3"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <p className="text-base font-bold text-slate-900">{m.mahalName}</p>
                    <p className="text-xs text-slate-600">
                      {m.id} • {m.designation ?? "Manager"}: {m.managerName}
                      {m.ownerName ? ` • Owner: ${m.ownerName}` : ""} • {m.town},{" "}
                      {m.district} • {m.capacitySeats} seats
                    </p>
                  </div>
                  <Badge
                    variant={
                      m.status === "Approved"
                        ? "emerald"
                        : m.status === "Suspended"
                        ? "rose"
                        : "amber"
                    }
                  >
                    {m.status}
                  </Badge>
                </div>

                {/* OCR Comparison Box */}
                <div className="rounded-xl border border-slate-200 bg-white p-3.5 text-xs space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-bold text-slate-800">
                      Document: {m.ocr.documentName} ({m.ocr.processingStatus})
                    </span>
                    <div className="flex gap-2">
                      <Badge variant="slate">
                        OCR Confidence: {m.ocr.extractionConfidence}%
                      </Badge>
                      <Badge variant="emerald">
                        Field Match: {m.ocr.fieldMatchPercentage}%
                      </Badge>
                    </div>
                  </div>
                  {m.ocr.mismatches.length > 0 ? (
                    <div className="rounded-lg border border-amber-200 bg-amber-50 p-2 text-amber-900">
                      <strong>Flagged Mismatches:</strong>{" "}
                      {m.ocr.mismatches.join(" | ")}
                    </div>
                  ) : (
                    <p className="text-emerald-700 font-medium">
                      No field mismatches detected between uploaded document and form
                      details.
                    </p>
                  )}
                  {m.uploadedDocuments && m.uploadedDocuments.length > 0 && (
                    <div className="border-t border-slate-100 pt-2">
                      <p className="font-bold text-slate-700 mb-1">
                        Submitted Documents ({m.uploadedDocuments.length}):
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {m.uploadedDocuments.map((d) => (
                          <span
                            key={d.label}
                            className="rounded border border-slate-200 bg-slate-50 px-2 py-0.5 text-[11px] text-slate-700"
                          >
                            {d.label}: <code className="font-mono">{d.fileName}</code>
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <Input
                    placeholder="Admin / Document Verifier remarks..."
                    value={adminRemarkMap[m.id] ?? ""}
                    onChange={(e) =>
                      setAdminRemarkMap((prev) => ({
                        ...prev,
                        [m.id]: e.target.value,
                      }))
                    }
                    className="h-9 min-h-9 flex-1 text-xs"
                  />
                  <Button
                    size="sm"
                    onClick={() =>
                      decideMahalApplication(
                        m.id,
                        "Approved",
                        adminRemarkMap[m.id] || "Manual verification passed"
                      )
                    }
                  >
                    Approve Mahal
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() =>
                      decideMahalApplication(
                        m.id,
                        "Correction Required",
                        adminRemarkMap[m.id] || "Clarification requested on license"
                      )
                    }
                  >
                    Request Corrections
                  </Button>
                  <Button
                    size="sm"
                    variant="destructive"
                    onClick={() =>
                      decideMahalApplication(
                        m.id,
                        "Suspended",
                        adminRemarkMap[m.id] || "Suspended under policy"
                      )
                    }
                  >
                    Suspend
                  </Button>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      {/* 3. SEPARATE NGO APPROVALS QUEUE */}
      {tab === "ngo_approvals" && (
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <HeartHandshake className="h-5 w-5 text-emerald-700" />
              <CardTitle>NGO Registration &amp; Document Verification Queue</CardTitle>
            </div>
            <CardDescription>
              Approving an NGO with Public Listing Consent immediately makes it
              visible in the{" "}
              <Link href="/ngo-directory" className="text-emerald-700 underline">
                Public NGO Directory
              </Link>
              .
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {ngos.map((ngo) => (
              <div
                key={ngo.id}
                className="rounded-2xl border border-slate-200 bg-slate-50 p-4 space-y-3"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <p className="text-base font-bold text-slate-900">{ngo.name}</p>
                    <p className="text-xs text-slate-600">
                      {ngo.id} • {ngo.registrationType} • {ngo.town}, {ngo.district}
                      {ngo.representativeName
                        ? ` • Rep: ${ngo.representativeName} (${ngo.representativeDesignation ?? "Representative"})`
                        : ""}
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    <Badge
                      variant={
                        ngo.status === "Approved"
                          ? "emerald"
                          : ngo.status === "Suspended"
                          ? "rose"
                          : "amber"
                      }
                    >
                      {ngo.status}
                    </Badge>
                    <Badge variant={ngo.publicListingConsent ? "slate" : "rose"}>
                      {ngo.publicListingConsent ? "Public Consent ON" : "Hidden"}
                    </Badge>
                  </div>
                </div>

                <div className="rounded-xl border border-slate-200 bg-white p-3.5 text-xs space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-bold text-slate-800">
                      Document: {ngo.ocr.documentName} ({ngo.ocr.processingStatus})
                    </span>
                    <div className="flex gap-2">
                      <Badge variant="slate">
                        OCR Confidence: {ngo.ocr.extractionConfidence}%
                      </Badge>
                      <Badge variant="emerald">
                        Field Match: {ngo.ocr.fieldMatchPercentage}%
                      </Badge>
                    </div>
                  </div>
                  {ngo.ocr.mismatches.length > 0 && (
                    <div className="rounded-lg border border-amber-200 bg-amber-50 p-2 text-amber-900">
                      <strong>Mismatches:</strong> {ngo.ocr.mismatches.join(" | ")}
                    </div>
                  )}
                  {ngo.uploadedDocuments && ngo.uploadedDocuments.length > 0 && (
                    <div className="border-t border-slate-100 pt-2">
                      <p className="font-bold text-slate-700 mb-1">
                        Submitted Documents ({ngo.uploadedDocuments.length}):
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {ngo.uploadedDocuments.map((d) => (
                          <span
                            key={d.label}
                            className="rounded border border-slate-200 bg-slate-50 px-2 py-0.5 text-[11px] text-slate-700"
                          >
                            {d.label}: <code className="font-mono">{d.fileName}</code>
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <Input
                    placeholder="Admin verification remarks..."
                    value={adminRemarkMap[ngo.id] ?? ""}
                    onChange={(e) =>
                      setAdminRemarkMap((prev) => ({
                        ...prev,
                        [ngo.id]: e.target.value,
                      }))
                    }
                    className="h-9 min-h-9 flex-1 text-xs"
                  />
                  <Button
                    size="sm"
                    onClick={() =>
                      decideNgoApplication(
                        ngo.id,
                        "Approved",
                        adminRemarkMap[ngo.id] || "Trust certificate verified"
                      )
                    }
                  >
                    Approve NGO
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() =>
                      decideNgoApplication(
                        ngo.id,
                        "Correction Required",
                        adminRemarkMap[ngo.id] || "Please re-upload legible Trust Deed"
                      )
                    }
                  >
                    Request Corrections
                  </Button>
                  <Button
                    size="sm"
                    variant="destructive"
                    onClick={() =>
                      decideNgoApplication(
                        ngo.id,
                        "Suspended",
                        adminRemarkMap[ngo.id] || "Temporarily suspended"
                      )
                    }
                  >
                    Suspend
                  </Button>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      {/* 4. REGISTERED DIRECTORIES */}
      {tab === "directories" && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <Input
              placeholder="Search registered Mahals & NGOs by name, ID, or district..."
              value={dirSearch}
              onChange={(e) => setDirSearch(e.target.value)}
              className="max-w-md"
            />
            <Link href="/ngo-directory">
              <Button size="sm" variant="outline">
                <Eye className="h-4 w-4" />
                View Public NGO Directory
              </Button>
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Registered Mahal Directory</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2.5 text-xs">
                {mahalApplications
                  .filter(
                    (m) =>
                      !dirSearch.trim() ||
                      m.mahalName.toLowerCase().includes(dirSearch.toLowerCase()) ||
                      m.id.toLowerCase().includes(dirSearch.toLowerCase())
                  )
                  .map((m) => (
                    <div
                      key={m.id}
                      className="rounded-xl border border-slate-200 bg-slate-50 p-3 space-y-1"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-slate-900 text-sm">
                          {m.mahalName}
                        </span>
                        <Badge variant={m.status === "Approved" ? "emerald" : "amber"}>
                          {m.status}
                        </Badge>
                      </div>
                      <p className="text-slate-600">
                        {m.id} • Manager: {m.managerName} • {m.district}
                      </p>
                      <p className="text-emerald-800 font-semibold">
                        Trust Score: {m.trustScore}/100 • Events:{" "}
                        {mahalEvents.filter((e) => e.mahalId === m.id && e.eventId).length}
                      </p>
                    </div>
                  ))}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Registered NGO Directory (Volunteer Counts Read-Only)</CardTitle>
                <CardDescription>
                  Admin can view volunteer counts per NGO; volunteer creation &amp;
                  management remain exclusively with the NGO.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-2.5 text-xs">
                {ngos
                  .filter(
                    (n) =>
                      !dirSearch.trim() ||
                      n.name.toLowerCase().includes(dirSearch.toLowerCase()) ||
                      n.id.toLowerCase().includes(dirSearch.toLowerCase())
                  )
                  .map((n) => (
                    <div
                      key={n.id}
                      className="flex flex-col justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50 p-3 sm:flex-row sm:items-center"
                    >
                      <div className="space-y-1">
                        <p className="font-bold text-slate-900 text-sm">{n.name}</p>
                        <p className="text-slate-600">
                          {n.id} • {n.district} • Volunteers: {n.activeVolunteers} • Trust:{" "}
                          {n.trustScore}/100
                        </p>
                      </div>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => toggleNgoDirectoryConsent(n.id)}
                      >
                        {n.publicListingConsent ? "Hide Publicly" : "Show Publicly"}
                      </Button>
                    </div>
                  ))}
              </CardContent>
            </Card>
          </div>
        </div>
      )}

      {/* 4B. VOLUNTEER MONITORING (READ-ONLY — NGO MANAGES VOLUNTEERS) */}
      {tab === "volunteers" && (
        <Card>
          <CardHeader>
            <CardTitle>Volunteer Monitoring Across NGOs (Read-Only)</CardTitle>
            <CardDescription>
              Admin views registered volunteer counts, availability, and assignment
              history without taking over NGO volunteer management.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              {ngoVolunteers.map((v) => {
                const polls = pollResponses.filter((p) => p.volunteerId === v.id);
                return (
                  <div
                    key={v.id}
                    className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-xs space-y-1"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-slate-900 text-sm">{v.name}</span>
                      <Badge variant={v.status === "Active" ? "emerald" : "amber"}>
                        {v.status}
                      </Badge>
                    </div>
                    <p className="text-slate-600">
                      NGO: {v.ngoId} • {v.preferredAreas}
                    </p>
                    <p className="text-slate-500">
                      {v.vehicle} • Poll responses: {polls.length}
                    </p>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      )}

      {/* 5. OCR MONITORING */}
      {tab === "ocr" && (
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <FileScan className="h-5 w-5 text-emerald-700" />
              <CardTitle>PaddleOCR Monitoring &amp; Extraction Comparison</CardTitle>
            </div>
            <CardDescription>
              OCR Confidence and Field Match Percentage are tracked as separate
              measurements. OCR never serves as an automatic approval or trust score.
            </CardDescription>
          </CardHeader>
          <CardContent className="overflow-x-auto">
            <table className="w-full min-w-[680px] text-left text-xs">
              <thead className="bg-slate-50 font-bold uppercase text-slate-600">
                <tr>
                  <th className="px-4 py-3">Organisation</th>
                  <th className="px-4 py-3">Document</th>
                  <th className="px-4 py-3">Processing Status</th>
                  <th className="px-4 py-3">OCR Confidence</th>
                  <th className="px-4 py-3">Field Match %</th>
                  <th className="px-4 py-3">Mismatches / Admin Outcome</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 bg-white">
                {[
                  ...mahalApplications.map((m) => ({
                    id: m.id,
                    name: m.mahalName,
                    type: "Mahal",
                    status: m.status,
                    ocr: m.ocr,
                  })),
                  ...ngos.map((n) => ({
                    id: n.id,
                    name: n.name,
                    type: "NGO",
                    status: n.status,
                    ocr: n.ocr,
                  })),
                ].map((row) => (
                  <tr key={row.id}>
                    <td className="px-4 py-3">
                      <p className="font-bold text-slate-900">{row.name}</p>
                      <p className="text-slate-500">
                        {row.type} • {row.id}
                      </p>
                    </td>
                    <td className="px-4 py-3 font-mono">{row.ocr.documentName}</td>
                    <td className="px-4 py-3">
                      <Badge
                        variant={
                          row.ocr.processingStatus === "Processed" ? "emerald" : "amber"
                        }
                      >
                        {row.ocr.processingStatus}
                      </Badge>
                    </td>
                    <td className="px-4 py-3 font-bold">
                      {row.ocr.extractionConfidence}%
                    </td>
                    <td className="px-4 py-3 font-bold text-emerald-800">
                      {row.ocr.fieldMatchPercentage}%
                    </td>
                    <td className="px-4 py-3 space-y-1">
                      <p className="font-semibold text-slate-900">
                        Decision: {row.status}
                      </p>
                      {row.ocr.mismatches.length > 0 && (
                        <p className="text-amber-800">
                          {row.ocr.mismatches.join("; ")}
                        </p>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </CardContent>
        </Card>
      )}

      {/* 6. ISSUE REPORTS */}
      {tab === "issues" && (
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-amber-600" />
              <CardTitle>Issue Reporting &amp; Resolution Inbox</CardTitle>
            </div>
            <CardDescription>
              Track issues from Submitted → Under Review → Action Required → Resolved →
              Closed.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {issueReports.map((iss) => (
              <div
                key={iss.issueId}
                className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <span className="font-mono text-xs font-bold text-emerald-800">
                      {iss.issueId}
                    </span>{" "}
                    <Badge variant="slate">{iss.reporterRole}</Badge>{" "}
                    <span className="text-xs font-semibold text-slate-600">
                      Ref: {iss.relatedRef}
                    </span>
                    <p className="mt-1 font-bold text-slate-900 text-sm">
                      {iss.category} — {iss.reporterName}
                    </p>
                  </div>
                  <Badge
                    variant={
                      iss.status === "Resolved" || iss.status === "Closed"
                        ? "emerald"
                        : "amber"
                    }
                  >
                    {iss.status}
                  </Badge>
                </div>

                <p className="text-xs text-slate-700">{iss.description}</p>
                {iss.adminRemarks && (
                  <p className="rounded-lg bg-white p-2 text-xs text-slate-600 border border-slate-200">
                    <strong>Admin Remarks:</strong> {iss.adminRemarks}
                  </p>
                )}

                <div className="flex flex-wrap items-center gap-2">
                  <Input
                    placeholder="Admin action remarks..."
                    value={adminRemarkMap[iss.issueId] ?? ""}
                    onChange={(e) =>
                      setAdminRemarkMap((prev) => ({
                        ...prev,
                        [iss.issueId]: e.target.value,
                      }))
                    }
                    className="h-9 min-h-9 flex-1 text-xs"
                  />
                  {(
                    ["Under Review", "Action Required", "Resolved", "Closed"] as const
                  ).map((st) => (
                    <Button
                      key={st}
                      size="sm"
                      variant={st === "Resolved" ? "default" : "outline"}
                      onClick={() =>
                        updateIssueStatus(
                          iss.issueId,
                          st,
                          adminRemarkMap[iss.issueId] || `Marked ${st} by Admin`
                        )
                      }
                    >
                      {st}
                    </Button>
                  ))}
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      {/* 7. TRUST SCORE & RECOGNITION */}
      {tab === "trust" && (
        <div className="space-y-6">
          <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-950">
            <strong>Trust Score Policy:</strong> Scores reflect verifiable recorded
            platform activity (completed handovers, timely alerts), never unverified
            complaints or OCR confidence percentages. Recognition is distinct from
            registration approval.
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <label className="text-xs font-bold text-slate-700">
              Recognition Title to Award:
            </label>
            <Input
              value={recTitle}
              onChange={(e) => setRecTitle(e.target.value)}
              className="max-w-xs h-9 min-h-9 text-xs"
            />
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Mahal Trust Scores &amp; Recognition</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {mahalApplications.map((m) => (
                  <div
                    key={m.id}
                    className="flex flex-col justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50 p-3.5 sm:flex-row sm:items-center"
                  >
                    <div className="space-y-1 text-xs">
                      <p className="font-bold text-slate-900 text-sm">{m.mahalName}</p>
                      <p className="text-emerald-800 font-bold">
                        Trust Score: {m.trustScore} / 100
                      </p>
                      {m.recognitions.length > 0 && (
                        <div className="flex flex-wrap gap-1">
                          {m.recognitions.map((r) => (
                            <Badge key={r} variant="amber" className="text-[10px]">
                              <Award className="h-3 w-3" />
                              {r}
                            </Badge>
                          ))}
                        </div>
                      )}
                    </div>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => awardRecognition("mahal", m.id, recTitle)}
                    >
                      <Award className="h-3.5 w-3.5" />
                      Recognise
                    </Button>
                  </div>
                ))}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>NGO Trust Scores &amp; Recognition</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {ngos
                  .filter((n) => n.approved)
                  .map((n) => (
                    <div
                      key={n.id}
                      className="flex flex-col justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50 p-3.5 sm:flex-row sm:items-center"
                    >
                      <div className="space-y-1 text-xs">
                        <p className="font-bold text-slate-900 text-sm">{n.name}</p>
                        <p className="text-emerald-800 font-bold">
                          Trust Score: {n.trustScore} / 100
                        </p>
                        {n.recognitions.length > 0 && (
                          <div className="flex flex-wrap gap-1">
                            {n.recognitions.map((r) => (
                              <Badge key={r} variant="amber" className="text-[10px]">
                                <Award className="h-3 w-3" />
                                {r}
                              </Badge>
                            ))}
                          </div>
                        )}
                      </div>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => awardRecognition("ngo", n.id, recTitle)}
                      >
                        <Award className="h-3.5 w-3.5" />
                        Recognise
                      </Button>
                    </div>
                  ))}
              </CardContent>
            </Card>
          </div>
        </div>
      )}

      {/* 8. LIVE EVENTS, EVENT ID SEARCH & OSM COLLECTION MONITORING */}
      {tab === "live_events" && (
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <CardTitle className="flex items-center gap-2">
                    <MapPin className="h-5 w-5 text-emerald-700" />
                    Live Event &amp; Collection Monitoring (OpenStreetMap)
                  </CardTitle>
                  <CardDescription>
                    Shows event/pickup locations and collection status only—no live
                    volunteer movement trail is displayed.
                  </CardDescription>
                </div>
                <div className="relative w-full sm:w-72">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <Input
                    placeholder="Search by Event ID (EVT-TN-...)"
                    value={eventSearch}
                    onChange={(e) => setEventSearch(e.target.value)}
                    className="pl-9"
                  />
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-6">
              <OsmMap
                mode="events"
                events={searchedEvents}
                heightClassName="h-72 sm:h-80"
              />

              <div className="space-y-3">
                {searchedEvents.map((ev) => (
                  <div
                    key={ev.id}
                    className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-2 text-xs"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono font-bold text-emerald-800 text-sm">
                          {ev.eventId ?? ev.surplusReportId ?? ev.id}
                        </span>
                        <Badge variant={ev.status === "Closed" ? "emerald" : "amber"}>
                          {ev.status}
                        </Badge>
                        <Badge variant="slate">Pre-Alert: {ev.preAlertStatus}</Badge>
                      </div>
                      <span className="text-slate-500">
                        {ev.eventDate} • {ev.mahalName}
                      </span>
                    </div>

                    <p className="font-bold text-slate-900 text-sm">
                      {ev.eventTitle}
                    </p>

                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-3 text-slate-600">
                      <p>
                        <strong>Client Decision:</strong>{" "}
                        {ev.clientAgreementStatus === "signed_event_created"
                          ? "Signed (Event ID Issued)"
                          : ev.clientAgreementStatus === "declined_no_event_id"
                          ? "Declined (No Event ID)"
                          : "Pending Client Signature"}
                      </p>
                      <p>
                        <strong>Surplus Report:</strong>{" "}
                        {ev.surplusStatus === "Available"
                          ? `Available (~${ev.estimatedMeals} est.)`
                          : ev.surplusStatus}
                      </p>
                      <p>
                        <strong>Allocations / Handover:</strong>{" "}
                        {ev.allocations.length > 0
                          ? ev.allocations
                              .map(
                                (a) =>
                                  `${a.ngoName} (${a.volunteerHeadName}: ${
                                    a.otpVerified
                                      ? `${a.handedOverQuantity ?? a.allocatedQuantity} handed over ✓`
                                      : "OTP Pending"
                                  })`
                              )
                              .join("; ")
                          : "None yet"}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <div className="flex items-center gap-2 text-xs text-slate-500">
            <CheckCircle2 className="h-4 w-4 text-emerald-700" />
            <span>
              Admin monitors Event IDs, pre-event alerts, and OTP outcomes without
              taking over NGO volunteer management or Mahal OTP initiation.
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
