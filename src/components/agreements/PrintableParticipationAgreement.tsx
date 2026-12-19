"use client";

import React from "react";
import { CheckCircle2, Printer, Download, Hash } from "lucide-react";
import type { ParticipationAgreementTemplate } from "@/lib/mock-data";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

interface PrintableParticipationAgreementProps {
  doc: ParticipationAgreementTemplate;
  agreementId: string;
  version: string;
  signerLabel: string;
  signerName: string;
  signerId?: string;
  orgLabel: string;
  orgName: string;
  orgId?: string;
  extraMeta?: { label: string; value: string }[];
  isSigned: boolean;
  isDeclined?: boolean;
  signedAtIST?: string;
  signatureDataUrl?: string;
  integrityHash?: string;
  rightActionSlot?: React.ReactNode;
}

export function buildPrintableAgreementHtml({
  doc,
  agreementId,
  version,
  signerLabel,
  signerName,
  signerId,
  orgLabel,
  orgName,
  orgId,
  extraMeta = [],
  signedAtIST,
  signatureDataUrl,
  integrityHash,
}: Omit<PrintableParticipationAgreementProps, "isSigned" | "isDeclined" | "rightActionSlot">) {
  const bulletsHtml = doc.clauses
    .map((c) => `<li style="margin-bottom:8px;">${c}</li>`)
    .join("");
  const extraHtml = extraMeta
    .map(
      (m) => `<p style="margin:3px 0;"><strong>${m.label}:</strong> ${m.value}</p>`
    )
    .join("");

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<title>${agreementId} — ${doc.heading}</title>
<style>
  body { font-family: system-ui, -apple-system, Segoe UI, Roboto, sans-serif; max-width: 780px; margin: 32px auto; padding: 32px; color: #0f172a; border: 1px solid #cbd5e1; border-radius: 10px; line-height: 1.55; }
  .top { text-align: center; border-bottom: 1px solid #e2e8f0; padding-bottom: 16px; margin-bottom: 20px; }
  .brand { font-size: 26px; font-weight: 800; color: #163a5f; margin: 0; letter-spacing: 0.4px; }
  .sub { font-size: 11px; font-weight: 700; color: #0f766e; letter-spacing: 1px; margin: 4px 0 10px; }
  .title { font-size: 17px; font-weight: 800; color: #1e293b; margin: 0; }
  .meta { background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 12px 16px; font-size: 12.5px; margin-bottom: 18px; }
  ul { padding-left: 20px; font-size: 13px; color: #1e293b; }
  .sig-section { margin-top: 24px; border-top: 1px solid #cbd5e1; padding-top: 16px; }
  .sig-grid { display: flex; justify-content: space-between; gap: 32px; margin-top: 18px; align-items: flex-end; }
  .sig-col { flex: 1; }
  .sig-line { border-top: 1px solid #475569; padding-top: 6px; font-size: 12px; color: #475569; }
  .hash { margin-top: 18px; background: #ecfdf5; border: 1px solid #a7f3d0; padding: 10px 12px; border-radius: 6px; font-size: 11px; word-break: break-all; }
  @media print { body { border: none; margin: 0; padding: 0; } }
</style>
</head>
<body>
  <div class="top">
    <p class="brand">AYE TRUSTED</p>
    <p class="sub">PARTICIPATION AGREEMENT</p>
    <h1 class="title">${doc.heading}</h1>
  </div>
  <div class="meta">
    <p style="margin:3px 0;"><strong>Agreement ID:</strong> ${agreementId} (${version})</p>
    <p style="margin:3px 0;"><strong>${signerLabel}:</strong> ${signerName}${signerId ? ` (${signerId})` : ""}</p>
    <p style="margin:3px 0;"><strong>${orgLabel}:</strong> ${orgName}${orgId ? ` (${orgId})` : ""}</p>
    ${extraHtml}
  </div>
  <p style="font-size:13.5px;font-weight:600;margin-bottom:10px;">${doc.intro}</p>
  <ul>${bulletsHtml}</ul>
  <div class="sig-section">
    <p style="font-size:13px;font-weight:800;margin:0 0 4px;">ACCEPTANCE &amp; SIGNATURE</p>
    <p style="font-size:12.5px;margin:0;color:#334155;">${doc.acceptanceNote}</p>
    <div class="sig-grid">
      <div class="sig-col">
        ${signatureDataUrl ? `<img src="${signatureDataUrl}" alt="Digital Signature" style="max-height:76px;margin-bottom:6px;" />` : `<div style="height:64px;"></div>`}
        <div class="sig-line">Signature / Digital Acceptance</div>
      </div>
      <div class="sig-col">
        <p style="font-size:13px;font-weight:600;margin:0 0 6px;">${signedAtIST || "—"}</p>
        <div class="sig-line">Date</div>
      </div>
    </div>
  </div>
  ${integrityHash ? `<div class="hash"><strong>Document Integrity Hash:</strong><br/><code>${integrityHash}</code></div>` : ""}
</body>
</html>`;
}

export function PrintableParticipationAgreement(
  props: PrintableParticipationAgreementProps
) {
  const {
    doc,
    agreementId,
    version,
    signerLabel,
    signerName,
    signerId,
    orgLabel,
    orgName,
    orgId,
    extraMeta = [],
    isSigned,
    isDeclined = false,
    signedAtIST,
    signatureDataUrl,
    integrityHash,
    rightActionSlot,
  } = props;

  const handleDownload = () => {
    const html = buildPrintableAgreementHtml(props);
    const blob = new Blob([html], { type: "text/html;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${agreementId}-participation-agreement.html`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <Card className="print-only-card border-slate-300 bg-white shadow-md">
      {/* Top Status Bar (Screen Only) */}
      <div className="no-print flex flex-wrap items-center justify-between gap-2 rounded-t-2xl border-b border-slate-200 bg-slate-900 px-5 py-3.5 text-white">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-widest text-emerald-300">
            Printable Participation Agreement
          </p>
          <p className="text-sm font-extrabold">{doc.heading}</p>
        </div>
        {isSigned ? (
          <Badge variant="solidEmerald" className="border-emerald-400">
            <CheckCircle2 className="h-3.5 w-3.5" />
            Signed
          </Badge>
        ) : isDeclined ? (
          <Badge variant="rose">Declined</Badge>
        ) : (
          <Badge variant="amber">Awaiting Signature</Badge>
        )}
      </div>

      <CardContent className="space-y-6 p-6 sm:p-10">
        {/* Official Letterhead matching PDF */}
        <div className="border-b border-slate-200 pb-5 text-center space-y-1.5">
          <p className="text-2xl font-extrabold tracking-tight text-slate-900">
            AYE TRUSTED
          </p>
          <p className="text-[11px] font-bold uppercase tracking-widest text-emerald-700">
            PARTICIPATION AGREEMENT
          </p>
          <h2 className="pt-2 text-lg font-extrabold tracking-tight text-slate-900 sm:text-xl">
            {doc.heading}
          </h2>
        </div>

        {/* Metadata Block */}
        <div className="grid grid-cols-1 gap-2.5 rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs sm:grid-cols-2">
          <div>
            <span className="text-slate-500">Agreement ID &amp; Version</span>
            <p className="font-mono font-bold text-slate-900">
              {agreementId} ({version})
            </p>
          </div>
          <div>
            <span className="text-slate-500">{signerLabel}</span>
            <p className="font-bold text-slate-900">
              {signerName}{" "}
              {signerId && (
                <span className="font-mono font-normal text-slate-600">
                  ({signerId})
                </span>
              )}
            </p>
          </div>
          <div>
            <span className="text-slate-500">{orgLabel}</span>
            <p className="font-bold text-slate-900">
              {orgName}{" "}
              {orgId && (
                <span className="font-mono font-normal text-slate-600">
                  ({orgId})
                </span>
              )}
            </p>
          </div>
          {extraMeta.map((m) => (
            <div key={m.label}>
              <span className="text-slate-500">{m.label}</span>
              <p className="font-semibold text-slate-900">{m.value}</p>
            </div>
          ))}
        </div>

        {/* Complete Verbatim Agreement Clauses */}
        <div className="space-y-3 text-[13px] leading-relaxed text-slate-800">
          <p className="font-semibold text-slate-900">{doc.intro}</p>
          <ul className="list-disc space-y-2 pl-5">
            {doc.clauses.map((clause, idx) => (
              <li key={idx}>{clause}</li>
            ))}
          </ul>
        </div>

        {/* ACCEPTANCE & SIGNATURE Block */}
        <div className="print-signature-block space-y-4 border-t border-slate-300 pt-5">
          <div className="space-y-1">
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-900">
              ACCEPTANCE &amp; SIGNATURE
            </h3>
            <p className="text-xs text-slate-600">{doc.acceptanceNote}</p>
          </div>

          <div className="grid grid-cols-1 gap-6 pt-2 sm:grid-cols-2 sm:items-end">
            <div>
              <div className="flex min-h-20 items-end pb-2">
                {isSigned && signatureDataUrl ? (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img
                    src={signatureDataUrl}
                    alt="Embedded digital signature"
                    className="max-h-20 w-auto object-contain"
                  />
                ) : isSigned ? (
                  <span className="text-xs font-bold italic text-emerald-800">
                    Digitally Accepted ({signerName})
                  </span>
                ) : isDeclined ? (
                  <span className="text-xs font-bold text-rose-700">
                    Declined by Client
                  </span>
                ) : (
                  <span className="text-[11px] text-slate-400">
                    [Digital signature appears here after signing]
                  </span>
                )}
              </div>
              <div className="border-t border-slate-500 pt-1.5 text-xs font-medium text-slate-600">
                Signature / Digital Acceptance
              </div>
            </div>

            <div>
              <div className="flex min-h-20 items-end pb-2">
                <span className="text-xs font-semibold text-slate-900">
                  {signedAtIST || "Pending"}
                </span>
              </div>
              <div className="border-t border-slate-500 pt-1.5 text-xs font-medium text-slate-600">
                Date
              </div>
            </div>
          </div>

          {isSigned && integrityHash && (
            <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-[11px]">
              <div className="flex items-center gap-1.5 font-bold text-emerald-900">
                <Hash className="h-3.5 w-3.5" />
                Document Integrity Hash
              </div>
              <p className="mt-0.5 font-mono text-emerald-800 break-all">
                {integrityHash}
              </p>
            </div>
          )}
        </div>

        {/* Print & Download Controls (Hidden during window.print()) */}
        <div className="no-print flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-4">
          <div className="flex flex-wrap gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => window.print()}
            >
              <Printer className="h-4 w-4" />
              Print Document (PDF)
            </Button>
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={handleDownload}
            >
              <Download className="h-4 w-4" />
              Download Full Copy
            </Button>
          </div>
          {rightActionSlot}
        </div>
      </CardContent>
    </Card>
  );
}
