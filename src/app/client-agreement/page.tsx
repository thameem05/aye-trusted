"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  PenTool,
  XCircle,
  ShieldAlert,
  ArrowRight,
  FileText,
  Lock,
  AlertCircle,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import {
  CLIENT_EVENT_TERMS_SECTIONS,
  CLIENT_ORGANIZER_AGREEMENT_DOC,
} from "@/lib/mock-data";
import { formatISTTimestamp, generateDocumentHash, cn } from "@/lib/utils";
import { SignaturePadModal } from "@/components/agreements/SignaturePadModal";
import { PrintableParticipationAgreement } from "@/components/agreements/PrintableParticipationAgreement";
import { PageHeroBanner } from "@/components/layout/PageHeroBanner";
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

  // ── Already Signed ──
  if (targetEvent?.clientAgreementStatus === "signed_event_created" && !signedRecord) {
    return (
      <div className="mx-auto max-w-4xl space-y-6 px-4 py-10 sm:px-6">
        <PrintableParticipationAgreement
          doc={CLIENT_ORGANIZER_AGREEMENT_DOC}
          agreementId={targetEvent.eventId ?? targetEvent.id}
          version="v2.4-TN-2026"
          signerLabel="Client / Event Organizer"
          signerName={targetEvent.clientName}
          orgLabel="Marriage Hall / Venue"
          orgName={`${targetEvent.mahalName} (${targetEvent.district})`}
          extraMeta={[
            { label: "Event Title", value: `${targetEvent.eventTitle} (${targetEvent.eventType})` },
            { label: "Event ID", value: targetEvent.eventId ?? "Generated" },
          ]}
          isSigned
          signedAtIST={targetEvent.clientSignedAtIST}
          signatureDataUrl={targetEvent.clientSignatureDataUrl}
          integrityHash={targetEvent.clientIntegrityHash}
          rightActionSlot={
            <Link href="/dashboard">
              <Button size="sm">
                Return to Workspace
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          }
        />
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

  // ── Success Screen after signing (Full Printable Participation Agreement + Signature) ──
  if (signedRecord && targetEvent) {
    return (
      <div className="mx-auto max-w-4xl space-y-6 px-4 py-10 sm:px-6">
        <PrintableParticipationAgreement
          doc={CLIENT_ORGANIZER_AGREEMENT_DOC}
          agreementId={signedRecord.id}
          version="v2.4-TN-2026"
          signerLabel="Client / Event Organizer"
          signerName={targetEvent.clientName}
          orgLabel="Marriage Hall / Venue"
          orgName={`${targetEvent.mahalName} (${targetEvent.district})`}
          extraMeta={[
            { label: "Event Title", value: `${targetEvent.eventTitle} (${targetEvent.eventType})` },
            { label: "Generated Event ID", value: targetEvent.eventId ?? "Generated" },
          ]}
          isSigned
          signedAtIST={signedRecord.signedAt}
          signatureDataUrl={signedRecord.dataUrl}
          integrityHash={signedRecord.hash}
          rightActionSlot={
            <Link href="/dashboard">
              <Button size="sm">
                Go to Mahal Workspace
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          }
        />
      </div>
    );
  }

  // ── Main Signing Flow ──
  return (
    <div className="mx-auto max-w-6xl space-y-8 px-4 py-6 sm:px-6 sm:py-10">
      <div className="no-print">
        <PageHeroBanner
          imageSrc="/images/mandapam-dining-bg.jpg"
          badge="Client Event Agreement"
          secondaryBadge="Voluntary Consent Only"
          title="Event Registration Undertaking"
          subtitle="As the event host / client, you independently decide whether to allow surplus food coordination for your function. The Mahal Manager's platform agreement is separate — they cannot sign on your behalf."
        />
      </div>

      {/* Legal separation notice */}
      <div className="no-print flex items-start gap-3 rounded-2xl border border-amber-300 bg-amber-50 p-4 sm:p-5">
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
          <div className="no-print space-y-6 lg:col-span-5">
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

          {/* Right: Full Printable Client Agreement Preview & Decline */}
          <div className="space-y-6 lg:col-span-7">
            <PrintableParticipationAgreement
              doc={CLIENT_ORGANIZER_AGREEMENT_DOC}
              agreementId={targetEvent.id}
              version="v2.4-TN-2026"
              signerLabel="Client / Event Organizer"
              signerName={targetEvent.clientName}
              orgLabel="Marriage Hall / Venue"
              orgName={`${targetEvent.mahalName} (${targetEvent.district})`}
              extraMeta={[
                { label: "Event", value: `${targetEvent.eventTitle} (${targetEvent.eventType})` },
                { label: "Date & Timing", value: `${targetEvent.eventDate} • ${targetEvent.startTime} – ${targetEvent.expectedClosingTime}` },
              ]}
              isSigned={false}
              signedAtIST={nowIST}
            />

            <Card className="no-print border-slate-200">
              <CardContent className="p-5 space-y-3">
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
