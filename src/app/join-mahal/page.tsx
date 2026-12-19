"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Building2,
  CheckCircle2,
  PenTool,
  ShieldCheck,
  ArrowRight,
  AlertCircle,
  MapPin,
  FileUp,
  UserCheck,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import {
  MAHAL_MANAGER_AGREEMENT_DOC,
  TAMIL_NADU_DISTRICTS,
} from "@/lib/mock-data";
import { formatISTTimestamp, generateDocumentHash } from "@/lib/utils";
import { PageHeroBanner } from "@/components/layout/PageHeroBanner";
import { OsmMap } from "@/components/maps/OsmMap";
import { DocumentUploadField } from "@/components/forms/DocumentUploadField";
import { SignaturePadModal } from "@/components/agreements/SignaturePadModal";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

const MAHAL_DESIGNATIONS = [
  "Mahal Owner",
  "Mahal Manager",
  "Authorized Representative",
] as const;

const REQUIRED_DOC_ITEMS = [
  {
    key: "licence",
    label: "Mahal Licence / Public Building Licence (or Registration Certificate)",
    hint: "Used by PaddleOCR & Admin Document Verifier to cross-check venue name and license ID.",
  },
  {
    key: "idProof",
    label: "Owner / Manager ID Proof",
    hint: "Government-issued photo ID of the applicant / account holder.",
  },
  {
    key: "addressProof",
    label: "Mahal Address Proof",
    hint: "Property tax receipt, utility bill, or registered address document.",
  },
  {
    key: "ownershipProof",
    label: "Ownership Proof",
    hint: "Title deed, sale deed, or municipal ownership document.",
  },
  {
    key: "fssai",
    label: "FSSAI Certificate (where applicable)",
    hint: "In-house kitchen / catering FSSAI certificate if applicable.",
  },
] as const;

const ADDITIONAL_DOC_ITEMS = [
  { key: "fireNoc", label: "Fire Safety NOC" },
  { key: "stability", label: "Building Stability Certificate" },
  { key: "sanitary", label: "Sanitary Certificate" },
  { key: "tradeLicence", label: "Trade Licence" },
  { key: "leaseProof", label: "Ownership / Lease Proof" },
] as const;

export default function JoinMahalPage() {
  const { submitMahalRegistration } = useAuth();

  // 1. Mahal details
  const [mahalName, setMahalName] = useState("");
  const [regNumber, setRegNumber] = useState("");
  const [fullAddress, setFullAddress] = useState("");
  const [district, setDistrict] = useState("Madurai");
  const [pinCode, setPinCode] = useState("");
  const [lat, setLat] = useState(9.9252);
  const [lng, setLng] = useState(78.1198);
  const [mahalPhone, setMahalPhone] = useState("");
  const [capacity, setCapacity] = useState("500");
  const [photoFiles, setPhotoFiles] = useState<string[]>([]);

  // 2. Owner details
  const [ownerName, setOwnerName] = useState("");
  const [ownerEmail, setOwnerEmail] = useState("");
  const [ownerPhone, setOwnerPhone] = useState("");

  // 3. Account holder details
  const [holderName, setHolderName] = useState("");
  const [holderEmail, setHolderEmail] = useState("");
  const [holderPhone, setHolderPhone] = useState("");
  const [designation, setDesignation] =
    useState<(typeof MAHAL_DESIGNATIONS)[number]>("Mahal Manager");

  // 4. Document uploads
  const [docFiles, setDocFiles] = useState<Record<string, string[]>>({});
  const [authLetterFiles, setAuthLetterFiles] = useState<string[]>([]);
  const [signedAgreementUpload, setSignedAgreementUpload] = useState<string[]>([]);

  // 5. Inline Digital Signature on Mahal Agreement
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [padOpen, setPadOpen] = useState(false);
  const [signatureDataUrl, setSignatureDataUrl] = useState<string | null>(null);

  const [error, setError] = useState<string | null>(null);
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);

  const requiresAuthLetter = designation !== "Mahal Owner";

  const handleDistrictChange = (dName: string) => {
    setDistrict(dName);
    const match = TAMIL_NADU_DISTRICTS.find((d) => d.name === dName);
    if (match) {
      setLat(match.lat);
      setLng(match.lng);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (
      !mahalName.trim() ||
      !fullAddress.trim() ||
      !pinCode.trim() ||
      !mahalPhone.trim() ||
      !ownerName.trim() ||
      !ownerEmail.trim() ||
      !ownerPhone.trim() ||
      !holderName.trim() ||
      !holderEmail.trim() ||
      !holderPhone.trim()
    ) {
      setError("Please fill all required Mahal, Owner, and Account Holder fields.");
      return;
    }

    const missingReqDocs = REQUIRED_DOC_ITEMS.filter(
      (item) => (docFiles[item.key]?.length ?? 0) === 0
    );
    if (missingReqDocs.length > 0) {
      setError(
        `Please upload all required documents (missing: ${missingReqDocs
          .map((d) => d.label)
          .join(", ")}).`
      );
      return;
    }

    if (requiresAuthLetter && authLetterFiles.length === 0) {
      setError(
        "Authorization Letter is required because the account holder is a Mahal Manager / Authorized Representative."
      );
      return;
    }

    if (!signatureDataUrl && signedAgreementUpload.length === 0) {
      setError(
        "Please digitally sign the Marriage Hall / Mahal Manager Agreement (or upload a signed Mahal agreement)."
      );
      return;
    }

    const refId = `MHL-${district.slice(0, 3).toUpperCase()}-${Math.floor(1000 + Math.random() * 9000)}`;
    const nowIso = new Date().toISOString();
    const istString = `${formatISTTimestamp(nowIso)} IST`;
    const agreementId = `AGR-MHL-2026-${Math.floor(1000 + Math.random() * 9000)}`;
    const hash = await generateDocumentHash(
      `${refId}|${mahalName}|${holderName}|${nowIso}`
    );

    const uploadedDocuments = [
      ...REQUIRED_DOC_ITEMS.map((item) => ({
        label: item.label,
        fileName: docFiles[item.key]?.[0] ?? "",
        required: true,
      })),
      ...(requiresAuthLetter
        ? [
            {
              label: "Authorization Letter",
              fileName: authLetterFiles[0] ?? "",
              required: true,
            },
          ]
        : []),
      {
        label: "Signed Mahal Agreement",
        fileName:
          signedAgreementUpload[0] ??
          `${agreementId}-Digitally-Signed.png`,
        required: true,
      },
      ...ADDITIONAL_DOC_ITEMS.filter(
        (item) => (docFiles[item.key]?.length ?? 0) > 0
      ).map((item) => ({
        label: item.label,
        fileName: docFiles[item.key]?.[0] ?? "",
        required: false,
      })),
    ];

    submitMahalRegistration(
      {
        id: refId,
        mahalName: mahalName.trim(),
        registrationNumber: regNumber.trim() || "Pending Reference",
        managerName: holderName.trim(),
        designation,
        ownerName: ownerName.trim(),
        ownerEmail: ownerEmail.trim(),
        ownerPhone: ownerPhone.trim(),
        district,
        town: `${fullAddress.trim()} (${pinCode.trim()})`,
        pinCode: pinCode.trim(),
        email: holderEmail.trim(),
        phone: holderPhone.trim(),
        capacitySeats: Number(capacity) || 500,
        lat,
        lng,
        status: "Pending Verification",
        submittedAtIST: istString,
        trustScore: 75,
        recognitions: [],
        photoNames: photoFiles,
        uploadedDocuments,
        ocr: {
          documentName: docFiles.licence?.[0] ?? "Mahal_Licence.pdf",
          processingStatus: "Processed",
          extractionConfidence: 92,
          fieldMatchPercentage: 95,
          mismatches: [],
          extractedSummary: {
            orgName: mahalName.trim(),
            regNumber: regNumber.trim() || "MHL-REG-PENDING",
            address: `${fullAddress.trim()}, ${district} ${pinCode.trim()}`,
          },
        },
      },
      signatureDataUrl
        ? {
            agreementId,
            roleType: "mahal_manager",
            version: "v2.4-TN-2026",
            signerId: `MGR-TN-${Math.floor(2000 + Math.random() * 7000)}`,
            signerName: holderName.trim(),
            organizationId: refId,
            organizationName: mahalName.trim(),
            acceptedTermsAt: nowIso,
            signedAt: nowIso,
            signedAtIST: istString,
            signatureDataUrl,
            integrityHash: hash,
            status: "Signed",
          }
        : undefined
    );

    setSubmittedRef(refId);
  };

  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 py-6 sm:px-6 sm:py-10">
      <PageHeroBanner
        imageSrc="/images/mandapam-dining-bg.jpg"
        badge="Mahal Registration Form"
        secondaryBadge="PaddleOCR + Admin Verification"
        title="Register Your Marriage Hall / Mahal"
        subtitle="Submit Mahal details, Owner & Account Holder details, location coordinates, required licences, and your digitally signed Mahal Agreement for Admin verification."
      />

      {submittedRef ? (
        <Card className="border-emerald-300 bg-emerald-50/60 shadow-md">
          <CardContent className="p-6 sm:p-8 space-y-4">
            <div className="flex items-center gap-2 text-emerald-900 font-extrabold text-lg">
              <CheckCircle2 className="h-6 w-6 text-emerald-700" />
              Mahal Registration Submitted for Admin &amp; PaddleOCR Verification
            </div>
            <p className="text-sm text-slate-700">
              Application ID:{" "}
              <code className="rounded bg-white px-2.5 py-1 font-mono font-bold text-emerald-900 border border-emerald-200">
                {submittedRef}
              </code>
            </p>
            <p className="text-xs leading-relaxed text-slate-600">
              PaddleOCR extracts certificate fields and flags any mismatches for the
              Admin Document Verifier. Once approved by Admin (accessible inside{" "}
              <Link href="/settings" className="font-bold text-emerald-700 underline">
                Settings → Admin Login
              </Link>
              ), your Marriage Hall dashboard becomes active.
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <Link href="/login?role=mahal_manager">
                <Button>
                  Proceed to Mahal Login
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
              <Button variant="outline" onClick={() => setSubmittedRef(null)}>
                Register Another Mahal
              </Button>
            </div>
          </CardContent>
        </Card>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-8" noValidate>
          {error && (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-800"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
            {/* Left Column: Mahal Details, Owner, Account Holder */}
            <div className="space-y-6 lg:col-span-7">
              {/* Section 1: Mahal Details */}
              <Card>
                <CardHeader>
                  <div className="flex items-center gap-2">
                    <Building2 className="h-5 w-5 text-emerald-700" />
                    <CardTitle>1. Mahal Details</CardTitle>
                  </div>
                  <CardDescription>
                    Venue identity, address, coordinates, contact, and photographs.
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-slate-700">
                        Mahal Name *
                      </label>
                      <Input
                        required
                        placeholder="e.g., Sri Karpagam Thirumana Mandapam"
                        value={mahalName}
                        onChange={(e) => setMahalName(e.target.value)}
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-slate-700">
                        Registration Number (if applicable)
                      </label>
                      <Input
                        placeholder="e.g., MDU-LIC-8841"
                        value={regNumber}
                        onChange={(e) => setRegNumber(e.target.value)}
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-700">
                      Full Address *
                    </label>
                    <Textarea
                      required
                      placeholder="Door no., street, landmark..."
                      value={fullAddress}
                      onChange={(e) => setFullAddress(e.target.value)}
                    />
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-slate-700">
                        District (Tamil Nadu) *
                      </label>
                      <select
                        value={district}
                        onChange={(e) => handleDistrictChange(e.target.value)}
                        className="flex min-h-11 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm"
                      >
                        {TAMIL_NADU_DISTRICTS.map((d) => (
                          <option key={d.name} value={d.name}>
                            {d.name}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-slate-700">
                        PIN Code *
                      </label>
                      <Input
                        required
                        placeholder="e.g., 625016"
                        value={pinCode}
                        onChange={(e) => setPinCode(e.target.value)}
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-slate-700">
                        Contact Number *
                      </label>
                      <Input
                        required
                        placeholder="+91 98421 XXXXX"
                        value={mahalPhone}
                        onChange={(e) => setMahalPhone(e.target.value)}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-slate-700">
                        Dining Capacity (Seats)
                      </label>
                      <Input
                        type="number"
                        min={50}
                        value={capacity}
                        onChange={(e) => setCapacity(e.target.value)}
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-slate-700">
                        Latitude
                      </label>
                      <Input
                        value={lat}
                        onChange={(e) => setLat(Number(e.target.value) || lat)}
                        className="font-mono text-xs"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-slate-700">
                        Longitude
                      </label>
                      <Input
                        value={lng}
                        onChange={(e) => setLng(Number(e.target.value) || lng)}
                        className="font-mono text-xs"
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <span className="flex items-center gap-1.5 text-xs font-bold text-slate-700">
                      <MapPin className="h-3.5 w-3.5 text-emerald-700" />
                      Location Coordinates (Tap OpenStreetMap to pin Mahal location)
                    </span>
                    <OsmMap
                      mode="picker"
                      selectedLat={lat}
                      selectedLng={lng}
                      onSelectLocation={(newLat, newLng) => {
                        setLat(newLat);
                        setLng(newLng);
                      }}
                      heightClassName="h-56 sm:h-64"
                    />
                  </div>

                  <DocumentUploadField
                    id="mahal-photos"
                    label="Mahal Photographs"
                    requirement="Optional"
                    hint="Upload front entrance and dining/kitchen hall photos (JPG/PNG)."
                    accept="image/*"
                    multiple
                    fileNames={photoFiles}
                    onFilesChange={setPhotoFiles}
                  />
                </CardContent>
              </Card>

              {/* Section 2: Owner Details */}
              <Card>
                <CardHeader>
                  <CardTitle>2. Owner Details</CardTitle>
                </CardHeader>
                <CardContent className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-700">
                      Owner Name *
                    </label>
                    <Input
                      required
                      placeholder="Full name"
                      value={ownerName}
                      onChange={(e) => setOwnerName(e.target.value)}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-700">
                      Owner Email Address *
                    </label>
                    <Input
                      type="email"
                      required
                      placeholder="owner@mahal.in"
                      value={ownerEmail}
                      onChange={(e) => setOwnerEmail(e.target.value)}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-700">
                      Owner Phone Number *
                    </label>
                    <Input
                      required
                      placeholder="+91 98400 XXXXX"
                      value={ownerPhone}
                      onChange={(e) => setOwnerPhone(e.target.value)}
                    />
                  </div>
                </CardContent>
              </Card>

              {/* Section 3: Account Holder Details */}
              <Card>
                <CardHeader>
                  <div className="flex items-center gap-2">
                    <UserCheck className="h-5 w-5 text-emerald-700" />
                    <CardTitle>3. Account Holder Details</CardTitle>
                  </div>
                  <CardDescription>
                    Person managing this AYE TRUSTED Mahal account.
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-slate-700">
                        Full Name *
                      </label>
                      <Input
                        required
                        placeholder="Account holder name"
                        value={holderName}
                        onChange={(e) => setHolderName(e.target.value)}
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-slate-700">
                        Email Address (SMTP OTP) *
                      </label>
                      <Input
                        type="email"
                        required
                        placeholder="manager@mahal.in"
                        value={holderEmail}
                        onChange={(e) => setHolderEmail(e.target.value)}
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-slate-700">
                        Phone Number *
                      </label>
                      <Input
                        required
                        placeholder="+91 98400 XXXXX"
                        value={holderPhone}
                        onChange={(e) => setHolderPhone(e.target.value)}
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-700">
                      Designation *
                    </label>
                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                      {MAHAL_DESIGNATIONS.map((d) => (
                        <button
                          key={d}
                          type="button"
                          onClick={() => setDesignation(d)}
                          className={`rounded-xl border px-3 py-2.5 text-xs font-bold transition-colors cursor-pointer ${
                            designation === d
                              ? "border-emerald-700 bg-emerald-700 text-white"
                              : "border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100"
                          }`}
                        >
                          {d}
                        </button>
                      ))}
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Right Column: Document Uploads + Digital Mahal Agreement Signature */}
            <div className="space-y-6 lg:col-span-5">
              {/* Required & Additional Document Uploads */}
              <Card>
                <CardHeader>
                  <div className="flex items-center gap-2">
                    <FileUp className="h-5 w-5 text-emerald-700" />
                    <CardTitle>4. Document Uploads</CardTitle>
                  </div>
                  <CardDescription>
                    Uploaded certificates are processed by PaddleOCR and cross-checked
                    by Admin.
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                  <p className="text-xs font-extrabold uppercase tracking-wider text-rose-700">
                    Required Uploads
                  </p>
                  {REQUIRED_DOC_ITEMS.map((item) => (
                    <DocumentUploadField
                      key={item.key}
                      id={`mahal-doc-${item.key}`}
                      label={item.label}
                      requirement="Required"
                      hint={item.hint}
                      fileNames={docFiles[item.key] ?? []}
                      onFilesChange={(files) =>
                        setDocFiles((prev) => ({ ...prev, [item.key]: files }))
                      }
                    />
                  ))}

                  <DocumentUploadField
                    id="mahal-doc-auth-letter"
                    label="Authorization Letter (if registered by a Manager / Representative)"
                    requirement={requiresAuthLetter ? "Required" : "Conditional"}
                    hint={
                      requiresAuthLetter
                        ? "Mandatory for Mahal Manager / Authorized Representative."
                        : "Not required when registering directly as Mahal Owner."
                    }
                    fileNames={authLetterFiles}
                    onFilesChange={setAuthLetterFiles}
                  />

                  <DocumentUploadField
                    id="mahal-doc-signed-agr"
                    label="Signed Mahal Agreement (Upload or Sign Digitally below)"
                    requirement="Conditional"
                    hint="You can either upload a scanned signed copy OR sign digitally in Step 5 below."
                    fileNames={signedAgreementUpload}
                    onFilesChange={setSignedAgreementUpload}
                  />

                  <p className="pt-2 text-xs font-extrabold uppercase tracking-wider text-slate-600">
                    Additional / Optional Uploads
                  </p>
                  {ADDITIONAL_DOC_ITEMS.map((item) => (
                    <DocumentUploadField
                      key={item.key}
                      id={`mahal-add-${item.key}`}
                      label={item.label}
                      requirement="Optional"
                      fileNames={docFiles[item.key] ?? []}
                      onFilesChange={(files) =>
                        setDocFiles((prev) => ({ ...prev, [item.key]: files }))
                      }
                    />
                  ))}
                </CardContent>
              </Card>

              {/* Step 5: Digitally Sign Mahal Agreement */}
              <Card className="border-emerald-200 bg-emerald-50/40">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle className="flex items-center gap-2 text-base">
                      <PenTool className="h-4 w-4 text-emerald-700" />
                      5. Sign Marriage Hall / Mahal Agreement
                    </CardTitle>
                    {signatureDataUrl && (
                      <Badge variant="solidEmerald">Signed</Badge>
                    )}
                  </div>
                  <CardDescription>
                    Separate from any client agreement.{" "}
                    <Link href="/agreement" className="text-emerald-700 underline">
                      Preview full printable agreement
                    </Link>
                    .
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="max-h-40 overflow-y-auto rounded-xl border border-slate-200 bg-white p-3 text-[11px] leading-relaxed text-slate-700 space-y-1.5">
                    <p className="font-bold text-slate-900">
                      {MAHAL_MANAGER_AGREEMENT_DOC.intro}
                    </p>
                    <ul className="list-disc pl-4 space-y-1">
                      {MAHAL_MANAGER_AGREEMENT_DOC.clauses.map((c, idx) => (
                        <li key={idx}>{c}</li>
                      ))}
                    </ul>
                  </div>

                  <label className="flex items-start gap-2 text-xs text-slate-800 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={termsAccepted}
                      onChange={(e) => setTermsAccepted(e.target.checked)}
                      className="mt-0.5 h-4 w-4 rounded border-slate-300 text-emerald-700"
                    />
                    <span>
                      I confirm that I have read, understood and agree to the Marriage
                      Hall / Mahal Manager Agreement.
                    </span>
                  </label>

                  {signatureDataUrl ? (
                    <div className="rounded-xl border border-emerald-200 bg-white p-3 flex items-center justify-between gap-2">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={signatureDataUrl}
                        alt="Mahal signature preview"
                        className="max-h-14 w-auto object-contain"
                      />
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        onClick={() => setPadOpen(true)}
                      >
                        Re-Sign
                      </Button>
                    </div>
                  ) : (
                    <Button
                      type="button"
                      variant="outline"
                      disabled={!termsAccepted}
                      onClick={() => setPadOpen(true)}
                      className="w-full"
                    >
                      <PenTool className="h-4 w-4" />
                      Sign Mahal Agreement Digitally
                    </Button>
                  )}

                  <Button type="submit" size="lg" className="w-full">
                    <ShieldCheck className="h-4 w-4" />
                    Submit Mahal Registration for Admin Review
                  </Button>
                </CardContent>
              </Card>
            </div>
          </div>
        </form>
      )}

      <SignaturePadModal
        open={padOpen}
        onClose={() => setPadOpen(false)}
        onConfirm={(dataUrl) => {
          setSignatureDataUrl(dataUrl);
          setPadOpen(false);
        }}
        signerName={holderName.trim() || "Mahal Manager"}
      />
    </div>
  );
}
