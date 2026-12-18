"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  FileText,
  PenTool,
  CheckCircle2,
  Printer,
  Download,
  ShieldAlert,
  History,
  ArrowRight,
  Lock,
  Hash,
  Clock,
  UserCog,
  Building2,
  HeartHandshake,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import {
  DEMO_USERS,
  NGO_TERMS_SECTIONS,
  PLATFORM_TERMS_SECTIONS,
} from "@/lib/mock-data";
import { formatISTTimestamp, generateDocumentHash, cn } from "@/lib/utils";
import { SignaturePadModal } from "@/components/agreements/SignaturePadModal";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

const CURRENT_AGREEMENT_VERSION = "v2.4-TN-2026";

export default function AgreementPage() {
  const {
    session,
    signedAgreement,
    ngoSignedAgreement,
    agreementHistory,
    saveSignedAgreement,
    changeMahalManager,
  } = useAuth();

  const [agreementScope, setAgreementScope] = useState<"mahal_manager" | "ngo_trust">(
    session?.role === "ngo_trust" ? "ngo_trust" : "mahal_manager"
  );
  const [activeTab, setActiveTab] = useState<"current" | "history" | "change_manager">(
    "current"
  );
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [padOpen, setPadOpen] = useState(false);
  const [signingInProgress, setSigningInProgress] = useState(false);
  const [clientNowIST, setClientNowIST] = useState("17 Dec 2026, 10:00 PM IST");

  // Change Manager form
  const [newManagerName, setNewManagerName] = useState("");
  const [newManagerEmail, setNewManagerEmail] = useState("");
  const [changeNotice, setChangeNotice] = useState<string | null>(null);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setClientNowIST(`${formatISTTimestamp()} IST`);
      if (session?.role === "ngo_trust") {
        setAgreementScope("ngo_trust");
      }
    }, 0);
    return () => window.clearTimeout(timer);
  }, [session?.role]);

  const isNgoScope = agreementScope === "ngo_trust";
  const activeSignedRecord = isNgoScope ? ngoSignedAgreement : signedAgreement;

  const activeSignerName = isNgoScope
    ? session?.role === "ngo_trust"
      ? session.name
      : DEMO_USERS.ngo_trust.name
    : session?.role === "mahal_manager"
    ? session.name
    : DEMO_USERS.mahal_manager.name;

  const activeSignerId = isNgoScope
    ? session?.role === "ngo_trust"
      ? session.id
      : DEMO_USERS.ngo_trust.id
    : session?.role === "mahal_manager"
    ? session.id
    : DEMO_USERS.mahal_manager.id;

  const activeOrgName = isNgoScope
    ? session?.role === "ngo_trust"
      ? session.organizationName
      : DEMO_USERS.ngo_trust.organizationName
    : session?.role === "mahal_manager"
    ? session.organizationName
    : DEMO_USERS.mahal_manager.organizationName;

  const activeOrgId = isNgoScope
    ? session?.role === "ngo_trust"
      ? session.organizationId
      : DEMO_USERS.ngo_trust.organizationId
    : session?.role === "mahal_manager"
    ? session.organizationId
    : DEMO_USERS.mahal_manager.organizationId;

  const isSigned = Boolean(activeSignedRecord);
  const previewTimestampIST = activeSignedRecord
    ? activeSignedRecord.signedAtIST
    : clientNowIST;

  const termsList = isNgoScope ? NGO_TERMS_SECTIONS : PLATFORM_TERMS_SECTIONS;

  const handleConfirmSignature = async (dataUrl: string) => {
    setSigningInProgress(true);
    const nowIso = new Date().toISOString();
    const istString = `${formatISTTimestamp(nowIso)} IST`;
    const prefix = isNgoScope ? "AGR-NGO" : "AGR-MHL";
    const agreementId = `${prefix}-2026-${Math.floor(1000 + Math.random() * 9000)}`;
    const payload = `${agreementId}|${agreementScope}|${CURRENT_AGREEMENT_VERSION}|${activeSignerId}|${activeOrgId}|${nowIso}|${dataUrl.slice(0, 64)}`;
    const hash = await generateDocumentHash(payload);

    saveSignedAgreement({
      agreementId,
      roleType: agreementScope,
      version: CURRENT_AGREEMENT_VERSION,
      signerId: activeSignerId,
      signerName: activeSignerName,
      organizationId: activeOrgId,
      organizationName: activeOrgName,
      acceptedTermsAt: nowIso,
      signedAt: nowIso,
      signedAtIST: istString,
      signatureDataUrl: dataUrl,
      integrityHash: hash,
      status: "Signed",
    });

    setTermsAccepted(true);
    setPadOpen(false);
    setSigningInProgress(false);
  };

  const handleChangeManager = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newManagerName.trim() || !newManagerEmail.trim()) return;
    changeMahalManager(newManagerName.trim(), newManagerEmail.trim());
    setChangeNotice(
      `Incoming Manager "${newManagerName.trim()}" registered. Previous Manager's signed agreement is preserved as Superseded in Agreement History. The incoming Manager must now review and sign a fresh agreement PDF.`
    );
    setNewManagerName("");
    setNewManagerEmail("");
    setTermsAccepted(false);
    setActiveTab("current");
  };

  const handleDownloadSignedReceipt = () => {
    if (!activeSignedRecord) return;
    const title = isNgoScope
      ? "NGO Platform Digital Agreement"
      : "Manager Platform Agreement";
    const htmlContent = `<!doctype html>
<html lang="en">
<head><meta charset="utf-8"><title>${activeSignedRecord.agreementId} - AYE TRUSTED</title>
<style>body{font-family:system-ui,sans-serif;max-width:740px;margin:40px auto;padding:24px;color:#0f172a;border:1px solid #cbd5e1;border-radius:12px;}
h1{color:#065f46;font-size:22px;} .meta{background:#f8fafc;padding:12px;border-radius:8px;font-size:13px;}
.sig{margin-top:20px;border:1px solid #94a3b8;padding:12px;border-radius:8px;display:inline-block;}
code{word-break:break-all;font-size:12px;}</style></head>
<body>
<h1>AYE TRUSTED — Signed ${title}</h1>
<p><strong>Status:</strong> ${activeSignedRecord.status}</p>
<div class="meta">
<p><strong>Agreement ID:</strong> ${activeSignedRecord.agreementId} (${activeSignedRecord.version})</p>
<p><strong>Authorised Signer:</strong> ${activeSignedRecord.signerName} (${activeSignedRecord.signerId})</p>
<p><strong>Organisation:</strong> ${activeSignedRecord.organizationName} (${activeSignedRecord.organizationId})</p>
<p><strong>Signed Timestamp (IST):</strong> ${activeSignedRecord.signedAtIST}</p>
<p><strong>Document Integrity Hash:</strong><br><code>${activeSignedRecord.integrityHash}</code></p>
</div>
<div class="sig"><p style="font-size:12px;margin:0 0 8px;">Embedded Digital Signature:</p><img src="${activeSignedRecord.signatureDataUrl}" alt="Signature" style="max-height:110px;"/></div>
</body></html>`;

    const blob = new Blob([htmlContent], { type: "text/html;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${activeSignedRecord.agreementId}-signed.html`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="mx-auto max-w-6xl space-y-8 px-4 py-10 sm:px-6 sm:py-12">
      {/* Header */}
      <div className="no-print flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="emerald">Platform Governance</Badge>
            <Badge variant={isSigned ? "solidEmerald" : "amber"}>
              {isSigned ? "Signed" : "Pending Signature"}
            </Badge>
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-900">
            Organisation Agreements &amp; Digital Signatures
          </h1>
          <p className="max-w-2xl text-sm text-slate-600">
            Both Mahal Managers and NGOs maintain their own separate platform
            agreements. Historical signed records are preserved permanently and never
            overwritten.
          </p>
        </div>

        {/* Scope Switcher: Mahal Manager vs NGO */}
        <div className="flex flex-wrap gap-2">
          <div className="inline-flex rounded-xl border border-slate-200 bg-white p-1 shadow-xs">
            <button
              type="button"
              onClick={() => {
                setAgreementScope("mahal_manager");
                setTermsAccepted(Boolean(signedAgreement));
              }}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-bold cursor-pointer",
                agreementScope === "mahal_manager"
                  ? "bg-emerald-700 text-white"
                  : "text-slate-600 hover:bg-slate-100"
              )}
            >
              <Building2 className="h-3.5 w-3.5" />
              Mahal Manager Agreement
            </button>
            <button
              type="button"
              onClick={() => {
                setAgreementScope("ngo_trust");
                setActiveTab("current");
                setTermsAccepted(Boolean(ngoSignedAgreement));
              }}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-bold cursor-pointer",
                agreementScope === "ngo_trust"
                  ? "bg-emerald-700 text-white"
                  : "text-slate-600 hover:bg-slate-100"
              )}
            >
              <HeartHandshake className="h-3.5 w-3.5" />
              NGO Agreement
            </button>
          </div>
        </div>
      </div>

      {/* Sub-navigation Tabs */}
      <div className="no-print flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex rounded-xl border border-slate-200 bg-white p-1 shadow-xs">
          <button
            type="button"
            onClick={() => setActiveTab("current")}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-bold cursor-pointer",
              activeTab === "current"
                ? "bg-slate-900 text-white"
                : "text-slate-600 hover:bg-slate-100"
            )}
          >
            <FileText className="h-3.5 w-3.5" />
            Current Agreement
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("history")}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-bold cursor-pointer",
              activeTab === "history"
                ? "bg-slate-900 text-white"
                : "text-slate-600 hover:bg-slate-100"
            )}
          >
            <History className="h-3.5 w-3.5" />
            Agreement History (
            {agreementHistory.length +
              (signedAgreement ? 1 : 0) +
              (ngoSignedAgreement ? 1 : 0)}
            )
          </button>
          {!isNgoScope && (
            <button
              type="button"
              onClick={() => setActiveTab("change_manager")}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-bold cursor-pointer",
                activeTab === "change_manager"
                  ? "bg-slate-900 text-white"
                  : "text-slate-600 hover:bg-slate-100"
              )}
            >
              <UserCog className="h-3.5 w-3.5" />
              Change Manager Process
            </button>
          )}
        </div>

        <Link href="/client-agreement">
          <Button size="sm" variant="outline">
            <PenTool className="h-3.5 w-3.5" />
            Go to Event Client Digital Signature
          </Button>
        </Link>
      </div>

      {changeNotice && (
        <div className="no-print rounded-2xl border border-emerald-300 bg-emerald-50 p-4 text-xs font-medium text-emerald-950">
          {changeNotice}
        </div>
      )}

      {/* Prominent Legal Separation Callout */}
      <div className="no-print flex items-start gap-3 rounded-2xl border border-amber-300 bg-amber-50 p-4 sm:p-5">
        <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-amber-700" />
        <div className="space-y-1 text-sm text-amber-950">
          <p className="font-bold">
            Separate Agreements Policy: Manager ≠ Client ≠ NGO
          </p>
          <p className="text-amber-900/90 leading-relaxed text-xs sm:text-sm">
            The Manager&apos;s platform agreement is separate from any event-specific
            client agreement (and a Manager cannot sign on a client&apos;s behalf).
            NGOs sign their own separate NGO digital agreement linked to their NGO
            organisation record.
          </p>
        </div>
      </div>

      {activeTab === "change_manager" && !isNgoScope ? (
        <Card className="max-w-2xl">
          <CardHeader>
            <div className="flex items-center gap-2">
              <UserCog className="h-5 w-5 text-emerald-700" />
              <CardTitle>Change Manager Process</CardTitle>
            </div>
            <CardDescription>
              Submit incoming Manager details. Only after verification and signing of a
              new PDF does the incoming Manager become active; the previous Manager&apos;s
              signed PDF is retained as <strong>Superseded</strong> and never
              overwritten.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleChangeManager} className="space-y-4">
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-xs text-slate-700">
                <p>
                  <strong>Current Active Manager:</strong> {activeSignerName} (
                  {activeSignerId})
                </p>
                <p>
                  <strong>Mahal:</strong> {activeOrgName} ({activeOrgId})
                </p>
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700">
                  Incoming Manager Full Name *
                </label>
                <Input
                  required
                  placeholder="e.g., S. Prakash Raj"
                  value={newManagerName}
                  onChange={(e) => setNewManagerName(e.target.value)}
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700">
                  Incoming Manager Authorised Email *
                </label>
                <Input
                  type="email"
                  required
                  placeholder="prakash@srikarpagammahal.in"
                  value={newManagerEmail}
                  onChange={(e) => setNewManagerEmail(e.target.value)}
                />
              </div>
              <Button type="submit">
                Start Change Manager &amp; Require New Signature
              </Button>
            </form>
          </CardContent>
        </Card>
      ) : activeTab === "history" ? (
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <History className="h-5 w-5 text-emerald-700" />
              <CardTitle>Immutable Agreement History</CardTitle>
            </div>
            <CardDescription>
              Superseded agreements are retained permanently as historical evidence and
              are never overwritten.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {[signedAgreement, ngoSignedAgreement]
              .filter((r): r is NonNullable<typeof r> => Boolean(r))
              .map((rec) => (
                <div
                  key={rec.agreementId}
                  className="rounded-xl border border-emerald-300 bg-emerald-50/50 p-4 space-y-2"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-sm font-bold text-slate-900">
                        {rec.agreementId}
                      </span>
                      <Badge variant="solidEmerald">Signed (Active)</Badge>
                      <Badge variant="slate">
                        {rec.roleType === "ngo_trust" ? "NGO" : "Mahal Manager"}
                      </Badge>
                    </div>
                    <span className="text-xs font-semibold text-slate-600">
                      Version {rec.version}
                    </span>
                  </div>
                  <p className="text-xs text-slate-700">
                    Signed by <strong>{rec.signerName}</strong> ({rec.signerId}) for{" "}
                    <strong>{rec.organizationName}</strong> on {rec.signedAtIST}
                  </p>
                  <p className="font-mono text-[11px] text-slate-500 break-all">
                    Integrity Hash: {rec.integrityHash}
                  </p>
                </div>
              ))}

            {agreementHistory.map((item) => (
              <div
                key={item.agreementId}
                className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-2"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-sm font-bold text-slate-800">
                      {item.agreementId}
                    </span>
                    <Badge variant="slate">Superseded — Retained</Badge>
                  </div>
                  <span className="text-xs font-semibold text-slate-500">
                    Version {item.version}
                  </span>
                </div>
                <p className="text-xs text-slate-600">
                  Signed by <strong>{item.signerName}</strong> ({item.signerId}) for{" "}
                  <strong>{item.organizationName}</strong> on {item.signedAtIST}
                </p>
                <p className="font-mono text-[11px] text-slate-500 break-all">
                  Retained Integrity Hash: {item.integrityHash}
                </p>
              </div>
            ))}
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Step 1: Terms & Conditions */}
          <div className="no-print space-y-6 lg:col-span-5">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <Badge variant="emerald">Step 1 of 4</Badge>
                  <span className="font-mono text-xs text-slate-500">
                    {CURRENT_AGREEMENT_VERSION}
                  </span>
                </div>
                <CardTitle className="pt-1">
                  {isNgoScope
                    ? "NGO Platform Terms & Undertaking"
                    : "Mahal Manager Terms & Conditions"}
                </CardTitle>
                <CardDescription>
                  Review and confirm acceptance to unlock the HTML5 Signature Pad.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div
                  tabIndex={0}
                  className="max-h-80 space-y-4 overflow-y-auto rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs leading-relaxed text-slate-700"
                >
                  {termsList.map((sec) => (
                    <div key={sec.title} className="space-y-1">
                      <h3 className="font-bold text-slate-900">{sec.title}</h3>
                      <p>{sec.body}</p>
                    </div>
                  ))}
                </div>

                <label className="flex items-start gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50/60 p-3.5 text-xs font-medium text-slate-800 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={termsAccepted || isSigned}
                    onChange={(e) => setTermsAccepted(e.target.checked)}
                    className="mt-0.5 h-4 w-4 rounded border-slate-300 text-emerald-700 focus:ring-emerald-600"
                  />
                  <span>
                    I have read and accept the{" "}
                    <strong>
                      {isNgoScope
                        ? "AYE TRUSTED NGO Digital Agreement"
                        : "AYE TRUSTED Mahal Manager Platform Terms"}
                    </strong>
                    .
                  </span>
                </label>

                <div className="space-y-2 pt-1">
                  <Button
                    type="button"
                    size="lg"
                    disabled={(!termsAccepted && !isSigned) || signingInProgress}
                    onClick={() => setPadOpen(true)}
                    className="w-full"
                  >
                    <PenTool className="h-4 w-4" />
                    {isSigned ? "Re-Sign New Agreement Version" : "Sign Document"}
                  </Button>
                  {!termsAccepted && !isSigned && (
                    <p className="flex items-center justify-center gap-1 text-[11px] text-slate-500">
                      <Lock className="h-3 w-3" />
                      Accept Terms above to enable digital signing
                    </p>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Step 2 & Step 4: Official Agreement PDF Preview */}
          <div className="lg:col-span-7">
            <Card className="print-only-card border-slate-300 bg-white shadow-md">
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-t-2xl border-b border-slate-200 bg-slate-900 px-6 py-4 text-white">
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-widest text-emerald-300">
                    Official Document Preview (PDF Style)
                  </p>
                  <h2 className="text-lg font-extrabold tracking-tight">
                    {isNgoScope
                      ? "AYE TRUSTED — NGO PLATFORM AGREEMENT"
                      : "AYE TRUSTED — MANAGER PLATFORM AGREEMENT"}
                  </h2>
                </div>
                {isSigned ? (
                  <Badge variant="solidEmerald" className="border-emerald-400 px-3 py-1 text-xs">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    Signed
                  </Badge>
                ) : (
                  <Badge variant="amber" className="px-3 py-1 text-xs">
                    Awaiting Signature
                  </Badge>
                )}
              </div>

              <CardContent className="space-y-6 p-6 sm:p-8">
                <div className="grid grid-cols-1 gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs sm:grid-cols-2">
                  <div>
                    <span className="text-slate-500">Agreement Version</span>
                    <p className="font-mono font-bold text-slate-900">
                      {activeSignedRecord?.version ?? CURRENT_AGREEMENT_VERSION}
                    </p>
                  </div>
                  <div>
                    <span className="text-slate-500">Agreement Record ID</span>
                    <p className="font-mono font-bold text-slate-900">
                      {activeSignedRecord?.agreementId ??
                        (isNgoScope ? "AGR-NGO-2026-DRAFT" : "AGR-MHL-2026-DRAFT")}
                    </p>
                  </div>
                  <div>
                    <span className="text-slate-500">Authorised Signer &amp; ID</span>
                    <p className="font-bold text-slate-900">
                      {activeSignedRecord?.signerName ?? activeSignerName}{" "}
                      <span className="font-mono font-normal text-slate-600">
                        ({activeSignedRecord?.signerId ?? activeSignerId})
                      </span>
                    </p>
                  </div>
                  <div>
                    <span className="text-slate-500">
                      {isNgoScope ? "NGO Name & ID" : "Mahal / Venue Name & ID"}
                    </span>
                    <p className="font-bold text-slate-900">
                      {activeSignedRecord?.organizationName ?? activeOrgName}{" "}
                      <span className="font-mono font-normal text-slate-600">
                        ({activeSignedRecord?.organizationId ?? activeOrgId})
                      </span>
                    </p>
                  </div>
                  <div className="sm:col-span-2 flex items-center gap-1.5 border-t border-slate-200 pt-2 text-slate-600">
                    <Clock className="h-3.5 w-3.5 text-emerald-700" />
                    <span>
                      <strong>Date / Time (Asia/Kolkata):</strong>{" "}
                      {previewTimestampIST}
                    </span>
                  </div>
                </div>

                {/* Designated Signature Box */}
                <div className="rounded-xl border-2 border-slate-300 bg-slate-50/70 p-4">
                  <div className="mb-2 flex items-center justify-between text-xs font-bold text-slate-600">
                    <span>Designated Authorised Signature Area</span>
                    <span className="font-mono text-[11px]">
                      {isSigned ? "SIGNATURE STORAGE REF" : "UNEXECUTED"}
                    </span>
                  </div>

                  {activeSignedRecord?.signatureDataUrl ? (
                    <div className="flex flex-col items-start justify-between gap-3 rounded-lg border border-emerald-200 bg-white p-3 sm:flex-row sm:items-end">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={activeSignedRecord.signatureDataUrl}
                        alt="Embedded digital signature"
                        className="max-h-24 w-auto object-contain"
                      />
                      <div className="text-right text-[11px] text-slate-500">
                        <p className="font-bold text-emerald-800">
                          Digitally Executed
                        </p>
                        <p>{activeSignedRecord.signedAtIST}</p>
                      </div>
                    </div>
                  ) : (
                    <div className="flex h-24 items-center justify-center rounded-lg border border-dashed border-slate-300 bg-white text-xs text-slate-400">
                      Click &ldquo;Sign Document&rdquo; after accepting Terms to embed
                      signature here
                    </div>
                  )}
                </div>

                {activeSignedRecord && (
                  <div className="space-y-4">
                    <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3.5 text-xs">
                      <div className="flex items-center gap-1.5 font-bold text-emerald-900">
                        <Hash className="h-3.5 w-3.5" />
                        Document-Integrity Hash (SHA-256)
                      </div>
                      <p className="mt-1 font-mono text-[11px] text-emerald-800 break-all">
                        {activeSignedRecord.integrityHash}
                      </p>
                    </div>

                    <div className="no-print flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-4">
                      <div className="flex flex-wrap gap-2">
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => window.print()}
                        >
                          <Printer className="h-4 w-4" />
                          Print / Save PDF
                        </Button>
                        <Button
                          type="button"
                          variant="secondary"
                          size="sm"
                          onClick={handleDownloadSignedReceipt}
                        >
                          <Download className="h-4 w-4" />
                          Download Signed Copy
                        </Button>
                      </div>

                      <Link href="/dashboard">
                        <Button size="sm">
                          Go to Workspace Dashboard
                          <ArrowRight className="h-4 w-4" />
                        </Button>
                      </Link>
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
        signerName={activeSignerName}
      />
    </div>
  );
}
