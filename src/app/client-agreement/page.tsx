"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  PenTool,
  CheckCircle2,
  XCircle,
  ShieldAlert,
  ArrowRight,
  FileText,
  Lock,
  Clock,
  Hash,
  Download,
  Printer,
  AlertCircle,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { CLIENT_EVENT_TERMS_SECTIONS } from "@/lib/mock-data";
import { formatISTTimestamp, generateDocumentHash, cn } from "@/lib/utils";
import { SignaturePadModal } from "@/components/agreements/SignaturePadModal";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";

function ClientAgreementContent() {
  const searchParams = useSearchParams();
  const eventRef = searchParams.get("event");

  const { mahalEvents, signClientEventAgreement, declineClientEventAgreement } =
    useAuth();

  const [termsScrolled, setTermsScrolled] = useState(false);
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [padOpen, setPadOpen] = useState(false);
  const [signingInProgress, setSigningInProgress] = useState(false);
  const [nowIST, setNowIST] = useState("Loading…");
  const [declineConfirm, setDeclineConfirm] = useState(false);
  const [signedRecord, setSignedRecord] = useState<{
    id: string;
    hash: string;
    signedAt: string;
    dataUrl: string;
  } | null>(null);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setNowIST(`${formatISTTimestamp()} IST`);
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  // Find the target event — if no ref provided, use the first pending one
  const targetEvent = eventRef
    ? mahalEvents.find((e) => e.id === eventRef)
    : mahalEvents.find((e) => e.clientAgreementStatus === "pending_client_signature");

  const handleConfirmSignature = async (dataUrl: string) => {
    if (!targetEvent) return;
    setSigningInProgress(true);
    const nowIso = new Date().toISOString();
    const istString = `${formatISTTimestamp(nowIso)} IST`;
    const agreementId = `CA-EVT-2026-${Math.floor(1000 + Math.random() * 9000)}`;
    const payload = `${agreementId}|CLIENT_EVENT_AGREEMENT|${targetEvent.id}|${targetEvent.clientName}|${nowIso}|${dataUrl.slice(0, 64)}`;
    const hash = await generateDocumentHash(payload);

    signClientEventAgreement(targetEvent.id, dataUrl, hash);
    setSignedRecord({ id: agreementId, hash, signedAt: istString, dataUrl });
    setPadOpen(false);
    setSigningInProgress(false);
  };

  const handleDecline = () => {
    if (!targetEvent) return;
    declineClientEventAgreement(targetEvent.id);
    setDeclineConfirm(false);
  };

  const handleDownload = () => {
    if (!signedRecord || !targetEvent) return;
    const html = `<!doctype html>
<html lang="en">
<head><meta charset="utf-8"><title>Client Event Agreement — ${signedRecord.id}</title>
<style>body{font-family:system-ui,sans-serif;max-width:720px;margin:40px auto;padding:24px;border:1px solid #cbd5e1;border-radius:12px;color:#0f172a;}
h1{color:#065f46;font-size:20px;} .meta{background:#f8fafc;padding:12px;border-radius:8px;font-size:13px;}
.sig{margin-top:16px;border:1px solid #94a3b8;padding:12px;border-radius:8px;display:inline-block;}
code{word-break:break-all;font-size:12px;}</style></head>
<body>
<h1>AYE TRUSTED — Client Event Digital Agreement</h1>
<p><strong>Agreement ID:</strong> ${signedRecord.id}</p>
<div class="meta">
<p><strong>Event Reference:</strong> ${targetEvent?.id}</p>
<p><strong>Client Name:</strong> ${targetEvent?.clientName}</p>
<p><strong>Mahal:</strong> ${targetEvent?.mahalName}</p>
<p><strong>Event Title:</strong> ${targetEvent?.eventTitle}</p>
<p><strong>Signed (IST):</strong> ${signedRecord.signedAt}</p>
<p><strong>Integrity Hash:</strong><br><code>${signedRecord.hash}</code></p>
</div>
<div class="sig"><p style="font-size:12px;margin:0 0 8px;">Client Digital Signature:</p><img src="${signedRecord.dataUrl}" alt="Client Signature" style="max-height:110px;"/></div>
</body></html>`;
    const blob = new Blob([html], { type: "text/html;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${signedRecord.id}-client-signed.html`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // ── Already Signed ──
  if (targetEvent?.clientAgreementStatus === "signed_event_created" && !signedRecord) {
    return (
      <div className="mx-auto max-w-2xl space-y-6 px-4 py-10 sm:px-6">
        <Card className="border-emerald-300 bg-emerald-50/40">
          <CardContent className="p-6 space-y-4 text-center">
            <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-700" />
            <h1 className="text-2xl font-extrabold text-slate-900">
              Agreement Already Signed
            </h1>
            <p className="text-sm text-slate-600">
              The client for{" "}
              <strong>{targetEvent.eventTitle}</strong> has already signed the
              Event Registration Undertaking. Event ID:{" "}
              <code className="font-mono font-bold text-emerald-800">
                {targetEvent.eventId}
              </code>
            </p>
            <p className="text-xs text-slate-500">
              Signed on:{" "}
              {targetEvent.clientSignedAtIST}
            </p>
            <Link href="/dashboard">
              <Button>
                Return to Workspace
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  // ── Already Declined ──
  if (targetEvent?.clientAgreementStatus === "declined_no_event_id") {
    return (
      <div className="mx-auto max-w-2xl space-y-6 px-4 py-10 sm:px-6">
        <Card className="border-amber-300 bg-amber-50/40">
          <CardContent className="p-6 space-y-4 text-center">
            <XCircle className="mx-auto h-12 w-12 text-amber-700" />
            <h1 className="text-2xl font-extrabold text-slate-900">
              Agreement Declined
            </h1>
            <p className="text-sm text-slate-600">
              The client for{" "}
              <strong>{targetEvent.eventTitle}</strong> has declined the event
              agreement. No Event ID has been created.
            </p>
            <p className="text-xs text-slate-500">
              The Mahal Manager may use the Manual Surplus-Only Report route if
              unexpected surplus remains after the event.
            </p>
            <Link href="/dashboard">
              <Button variant="outline">
                Return to Workspace
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  // ── Success Screen after signing ──
  if (signedRecord && targetEvent) {
    return (
      <div className="mx-auto max-w-3xl space-y-6 px-4 py-10 sm:px-6">
        <Card className="border-emerald-300 shadow-md">
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-t-2xl border-b border-slate-200 bg-emerald-900 px-6 py-4 text-white">
            <h2 className="text-lg font-extrabold">
              AYE TRUSTED — Client Event Agreement Signed
            </h2>
            <Badge variant="solidEmerald">
              <CheckCircle2 className="h-3.5 w-3.5" />
              Signed
            </Badge>
          </div>
          <CardContent className="space-y-5 p-6">
            <div className="grid grid-cols-1 gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs sm:grid-cols-2">
              <div>
                <span className="text-slate-500">Agreement ID</span>
                <p className="font-mono font-bold text-slate-900">{signedRecord.id}</p>
              </div>
              <div>
                <span className="text-slate-500">Event Reference</span>
                <p className="font-mono font-bold text-slate-900">{targetEvent.id}</p>
              </div>
              <div>
                <span className="text-slate-500">Client Name</span>
                <p className="font-bold text-slate-900">{targetEvent.clientName}</p>
              </div>
              <div>
                <span className="text-slate-500">Generated Event ID</span>
                <p className="font-mono font-bold text-emerald-800">
                  {targetEvent.eventId ?? "Generating…"}
                </p>
              </div>
              <div className="sm:col-span-2 flex items-center gap-1.5 border-t border-slate-200 pt-2 text-slate-600">
                <Clock className="h-3.5 w-3.5 text-emerald-700" />
                <span>
                  <strong>Signed (IST):</strong> {signedRecord.signedAt}
                </span>
              </div>
            </div>

            <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3.5 text-xs">
              <div className="flex items-center gap-1.5 font-bold text-emerald-900">
                <Hash className="h-3.5 w-3.5" />
                Document-Integrity Hash (SHA-256)
              </div>
              <p className="mt-1 font-mono text-[11px] text-emerald-800 break-all">
                {signedRecord.hash}
              </p>
            </div>

            <div className="rounded-xl border-2 border-slate-300 bg-slate-50 p-4">
              <p className="mb-2 text-xs font-bold text-slate-600">
                Embedded Client Signature
              </p>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={signedRecord.dataUrl}
                alt="Client digital signature"
                className="max-h-24 w-auto object-contain"
              />
            </div>

            <div className="flex flex-wrap gap-3">
              <Button variant="outline" size="sm" onClick={() => window.print()}>
                <Printer className="h-4 w-4" />
                Print
              </Button>
              <Button variant="secondary" size="sm" onClick={handleDownload}>
                <Download className="h-4 w-4" />
                Download Signed Copy
              </Button>
              <Link href="/dashboard">
                <Button size="sm">
                  Go to Mahal Workspace
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  // ── Main Signing Flow ──
  return (
    <div className="mx-auto max-w-6xl space-y-8 px-4 py-10 sm:px-6">
      {/* Header */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="emerald">Client Event Agreement</Badge>
          <Badge variant="amber">Voluntary Consent Only</Badge>
        </div>
        <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
          Event Registration Undertaking
        </h1>
        <p className="max-w-2xl text-sm leading-relaxed text-slate-600">
          As the event host / client, you independently decide whether to allow surplus
          food coordination for your function. The Mahal Manager&apos;s platform
          agreement is separate — they cannot sign on your behalf.
        </p>
      </div>

      {/* Legal separation notice */}
      <div className="flex items-start gap-3 rounded-2xl border border-amber-300 bg-amber-50 p-4 sm:p-5">
        <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-amber-700" />
        <div className="space-y-1 text-sm text-amber-950">
          <p className="font-bold">Your Right to Decide — No Pressure</p>
          <p className="text-xs text-amber-900/90 leading-relaxed">
            If you sign: an Event ID is created and verified NGOs are alerted to
            collect surplus food after your function. If you decline: no Event ID is
            created and your personal details are not entered into the food-donation
            tracking system. Your function proceeds normally either way.
          </p>
        </div>
      </div>

      {!targetEvent && (
        <Card className="border-amber-200">
          <CardContent className="p-6 text-center space-y-3">
            <AlertCircle className="mx-auto h-8 w-8 text-amber-600" />
            <p className="font-bold text-slate-900">No Pending Event Found</p>
            <p className="text-sm text-slate-600">
              There is no event awaiting client signature. The Mahal Manager needs to
              register an event first, then direct you to this page.
            </p>
            <Link href="/dashboard">
              <Button variant="outline" size="sm">
                Return to Dashboard
              </Button>
            </Link>
          </CardContent>
        </Card>
      )}

      {targetEvent && (
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Left: Terms */}
          <div className="space-y-6 lg:col-span-5">
            {/* Event Summary */}
            <Card className="border-emerald-200">
              <CardHeader>
                <div className="flex items-center gap-2">
                  <FileText className="h-5 w-5 text-emerald-700" />
                  <CardTitle>Your Event Details</CardTitle>
                </div>
              </CardHeader>
              <CardContent className="space-y-2 text-xs">
                <div className="grid grid-cols-2 gap-2 rounded-xl border border-slate-200 bg-slate-50 p-3">
                  <div>
                    <p className="text-slate-500">Event Type</p>
                    <p className="font-bold text-slate-900">{targetEvent.eventType}</p>
                  </div>
                  <div>
                    <p className="text-slate-500">Event Title</p>
                    <p className="font-semibold text-slate-900">
                      {targetEvent.eventTitle}
                    </p>
                  </div>
                  <div>
                    <p className="text-slate-500">Date</p>
                    <p className="font-semibold text-slate-900">{targetEvent.eventDate}</p>
                  </div>
                  <div>
                    <p className="text-slate-500">Venue</p>
                    <p className="font-semibold text-slate-900">
                      {targetEvent.mahalName}
                    </p>
                  </div>
                  <div className="col-span-2">
                    <p className="text-slate-500">Your Name (Client)</p>
                    <p className="font-bold text-slate-900">{targetEvent.clientName}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Terms Review */}
            <Card>
              <CardHeader>
                <Badge variant="emerald" className="self-start">Step 1 of 3</Badge>
                <CardTitle className="pt-1">Review Event Terms</CardTitle>
                <CardDescription>
                  Scroll through all sections before accepting.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div
                  tabIndex={0}
                  onScroll={(e) => {
                    const el = e.currentTarget;
                    if (el.scrollTop + el.clientHeight >= el.scrollHeight - 20) {
                      setTermsScrolled(true);
                    }
                  }}
                  className="max-h-72 overflow-y-auto space-y-4 rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs leading-relaxed text-slate-700"
                >
                  {CLIENT_EVENT_TERMS_SECTIONS.map((sec) => (
                    <div key={sec.title} className="space-y-1">
                      <h3 className="font-bold text-slate-900">{sec.title}</h3>
                      <p>{sec.body}</p>
                    </div>
                  ))}
                  <div className="rounded-lg border border-emerald-100 bg-white p-2 text-[11px] text-emerald-800">
                    You have read all terms. You may now accept below.
                  </div>
                </div>

                {!termsScrolled && (
                  <p className="text-[11px] text-slate-500">
                    Please scroll through all terms above to enable the acceptance
                    checkbox.
                  </p>
                )}

                <label
                  className={cn(
                    "flex items-start gap-2.5 rounded-xl border p-3.5 text-xs font-medium text-slate-800",
                    termsScrolled
                      ? "cursor-pointer border-emerald-200 bg-emerald-50/60"
                      : "cursor-not-allowed border-slate-200 bg-slate-50 opacity-60"
                  )}
                >
                  <input
                    type="checkbox"
                    disabled={!termsScrolled}
                    checked={termsAccepted}
                    onChange={(e) => setTermsAccepted(e.target.checked)}
                    className="mt-0.5 h-4 w-4 rounded border-slate-300 text-emerald-700"
                  />
                  <span>
                    I have read and <strong>voluntarily agree</strong> to the AYE
                    TRUSTED Event Registration Undertaking for my function.
                  </span>
                </label>

                <div className="space-y-2 pt-1">
                  <Button
                    size="lg"
                    disabled={!termsAccepted || signingInProgress}
                    onClick={() => setPadOpen(true)}
                    className="w-full"
                  >
                    <PenTool className="h-4 w-4" />
                    Sign &amp; Create Event ID
                  </Button>
                  {!termsAccepted && (
                    <p className="flex items-center justify-center gap-1 text-[11px] text-slate-500">
                      <Lock className="h-3 w-3" />
                      Scroll through &amp; accept terms to unlock signing
                    </p>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Right: Agreement Preview & Decline */}
          <div className="space-y-6 lg:col-span-7">
            <Card className="border-slate-300 shadow-md">
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-t-2xl border-b border-slate-200 bg-slate-900 px-6 py-4 text-white">
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-widest text-emerald-300">
                    Official Document Preview
                  </p>
                  <h2 className="text-lg font-extrabold">
                    AYE TRUSTED — CLIENT EVENT AGREEMENT
                  </h2>
                </div>
                <Badge variant="amber" className="px-3 py-1">
                  Awaiting Client Signature
                </Badge>
              </div>
              <CardContent className="space-y-5 p-6">
                <div className="grid grid-cols-1 gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs sm:grid-cols-2">
                  <div>
                    <span className="text-slate-500">Document Type</span>
                    <p className="font-bold text-slate-900">
                      Event Registration Undertaking
                    </p>
                  </div>
                  <div>
                    <span className="text-slate-500">Booking Reference</span>
                    <p className="font-mono font-bold text-slate-900">
                      {targetEvent.id}
                    </p>
                  </div>
                  <div>
                    <span className="text-slate-500">Client / Host</span>
                    <p className="font-bold text-slate-900">{targetEvent.clientName}</p>
                  </div>
                  <div>
                    <span className="text-slate-500">Venue</span>
                    <p className="font-bold text-slate-900">
                      {targetEvent.mahalName}, {targetEvent.district}
                    </p>
                  </div>
                  <div>
                    <span className="text-slate-500">Function</span>
                    <p className="font-semibold text-slate-900">
                      {targetEvent.eventTitle} ({targetEvent.eventType})
                    </p>
                  </div>
                  <div>
                    <span className="text-slate-500">Event Date &amp; Timing</span>
                    <p className="font-semibold text-slate-900">
                      {targetEvent.eventDate} • {targetEvent.startTime} –{" "}
                      {targetEvent.expectedClosingTime}
                    </p>
                  </div>
                  <div className="sm:col-span-2 flex items-center gap-1.5 border-t border-slate-200 pt-2 text-slate-600">
                    <Clock className="h-3.5 w-3.5 text-emerald-700" />
                    <span>
                      <strong>Timestamp (IST):</strong> {nowIST}
                    </span>
                  </div>
                </div>

                {/* Signature box */}
                <div className="rounded-xl border-2 border-dashed border-slate-300 bg-slate-50/70 p-4">
                  <p className="mb-2 text-xs font-bold text-slate-600">
                    Designated Client Signature Area
                  </p>
                  <div className="flex h-20 items-center justify-center rounded-lg border border-dashed border-slate-300 bg-white text-xs text-slate-400">
                    Click &ldquo;Sign &amp; Create Event ID&rdquo; above to embed
                    your signature here
                  </div>
                </div>

                {/* Decline option */}
                <div className="space-y-3 border-t border-slate-200 pt-4">
                  <p className="text-xs font-semibold text-slate-700">
                    Prefer not to participate in the food-donation programme?
                  </p>
                  {!declineConfirm ? (
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => setDeclineConfirm(true)}
                    >
                      <XCircle className="h-4 w-4 text-rose-600" />
                      Decline Agreement (No Event ID)
                    </Button>
                  ) : (
                    <div className="rounded-xl border border-rose-200 bg-rose-50 p-3.5 space-y-3">
                      <p className="text-xs font-bold text-rose-900">
                        Confirm Decline — No Event ID Will Be Created
                      </p>
                      <p className="text-xs text-rose-800">
                        Your function proceeds normally. The Mahal Manager may still use
                        the anonymous Manual Surplus-Only route if unexpected surplus
                        remains — without any reference to your name or event.
                      </p>
                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          variant="destructive"
                          onClick={handleDecline}
                        >
                          Confirm Decline
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => setDeclineConfirm(false)}
                        >
                          Cancel
                        </Button>
                      </div>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      )}

      <SignaturePadModal
        open={padOpen}
        onClose={() => setPadOpen(false)}
        onConfirm={handleConfirmSignature}
        signerName={targetEvent?.clientName ?? "Event Client"}
      />
    </div>
  );
}

export default function ClientAgreementPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-6xl px-4 py-12 text-sm text-slate-500">
          Loading agreement…
        </div>
      }
    >
      <ClientAgreementContent />
    </Suspense>
  );
}
