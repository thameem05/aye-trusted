"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  FileText,
  PenTool,
  ShieldAlert,
  History,
  ArrowRight,
  Lock,
  UserCog,
  Building2,
  HeartHandshake,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import {
  DEMO_USERS,
  MAHAL_MANAGER_AGREEMENT_DOC,
  NGO_ORGANIZATION_AGREEMENT_DOC,
  NGO_TERMS_SECTIONS,
  PLATFORM_TERMS_SECTIONS,
} from "@/lib/mock-data";
import { formatISTTimestamp, generateDocumentHash, cn } from "@/lib/utils";
import { SignaturePadModal } from "@/components/agreements/SignaturePadModal";
import { PrintableParticipationAgreement } from "@/components/agreements/PrintableParticipationAgreement";
import { PageHeroBanner } from "@/components/layout/PageHeroBanner";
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
  const activeDoc = isNgoScope
    ? NGO_ORGANIZATION_AGREEMENT_DOC
    : MAHAL_MANAGER_AGREEMENT_DOC;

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

  return (
    <div className="mx-auto max-w-6xl space-y-8 px-4 py-6 sm:px-6 sm:py-10">
      <div className="no-print">
        <PageHeroBanner
          imageSrc={
            isNgoScope
              ? "/images/benefits-community-sharing.jpg"
              : "/images/mandapam-dining-bg.jpg"
          }
          badge="Platform Governance"
          secondaryBadge={isSigned ? "Signed" : "Pending Signature"}
          title="Organisation Agreements & Digital Signatures"
          subtitle="Both Mahal Managers and NGOs maintain their own separate platform agreements. Historical signed records are preserved permanently and never overwritten."
          rightSlot={
            <div className="inline-flex rounded-xl border border-white/20 bg-slate-950/60 p-1 backdrop-blur-sm">
              <button
                type="button"
                onClick={() => {
                  setAgreementScope("mahal_manager");
                  setTermsAccepted(Boolean(signedAgreement));
                }}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-bold cursor-pointer",
                  agreementScope === "mahal_manager"
                    ? "bg-amber-400 text-slate-950"
                    : "text-white hover:bg-white/10"
                )}
              >
                <Building2 className="h-3.5 w-3.5" />
                Mahal Manager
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
                    ? "bg-amber-400 text-slate-950"
                    : "text-white hover:bg-white/10"
                )}
              >
                <HeartHandshake className="h-3.5 w-3.5" />
                NGO Agreement
              </button>
            </div>
          }
        />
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

          {/* Step 2 & Step 4: Full Printable Participation Agreement with Signature */}
          <div className="lg:col-span-7">
            <PrintableParticipationAgreement
              doc={activeDoc}
              agreementId={
                activeSignedRecord?.agreementId ??
                (isNgoScope ? "AGR-NGO-2026-DRAFT" : "AGR-MHL-2026-DRAFT")
              }
              version={activeSignedRecord?.version ?? CURRENT_AGREEMENT_VERSION}
              signerLabel={isNgoScope ? "Authorised NGO Representative" : "Mahal Manager"}
              signerName={activeSignedRecord?.signerName ?? activeSignerName}
              signerId={activeSignedRecord?.signerId ?? activeSignerId}
              orgLabel={isNgoScope ? "NGO / Charitable Trust" : "Marriage Hall / Mahal"}
              orgName={activeSignedRecord?.organizationName ?? activeOrgName}
              orgId={activeSignedRecord?.organizationId ?? activeOrgId}
              extraMeta={[
                { label: "Timezone", value: "Asia/Kolkata (IST)" },
              ]}
              isSigned={isSigned}
              signedAtIST={isSigned ? activeSignedRecord?.signedAtIST : previewTimestampIST}
              signatureDataUrl={activeSignedRecord?.signatureDataUrl}
              integrityHash={activeSignedRecord?.integrityHash}
              rightActionSlot={
                isSigned ? (
                  <Link href="/dashboard">
                    <Button size="sm">
                      Go to Workspace Dashboard
                      <ArrowRight className="h-4 w-4" />
                    </Button>
                  </Link>
                ) : null
              }
            />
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
