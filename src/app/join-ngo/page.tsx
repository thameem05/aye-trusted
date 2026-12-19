"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  HeartHandshake,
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
  NGO_ORGANIZATION_AGREEMENT_DOC,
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

const NGO_TYPES = [
  "Public Charitable Trust",
  "Registered Society",
  "Section 8 Non-Profit",
  "Charitable Foundation",
  "Registered NGO",
] as const;

const NGO_DESIGNATIONS = [
  "Founder",
  "Trustee",
  "President",
  "Secretary",
  "NGO Coordinator",
  "Authorized Representative",
] as const;

const SERVICE_AREA_OPTIONS = [
  "Wedding / Mahal Surplus",
  "Family Functions",
  "Night Shelters",
  "Old Age Homes",
  "Children's Homes",
];

const NGO_REQUIRED_DOCS = [
  {
    key: "regCert",
    label: "NGO Registration Certificate (or Trust Registration Certificate)",
    hint: "PaddleOCR extracts organization name & registration number for Admin verification.",
  },
  {
    key: "panCard",
    label: "NGO PAN Card",
    hint: "Organization PAN card copy.",
  },
  {
    key: "repIdProof",
    label: "Representative ID Proof",
    hint: "Government-issued photo ID of the authorized representative.",
  },
  {
    key: "addressProof",
    label: "NGO Address Proof",
    hint: "Operating address proof matching the registration details.",
  },
  {
    key: "fssai",
    label: "FSSAI Certificate (where applicable)",
    hint: "Food handling / kitchen registration certificate if applicable.",
  },
] as const;

const NGO_OPTIONAL_DOCS = [
  { key: "darpan", label: "NGO Darpan Certificate" },
  { key: "sec12a", label: "12A / 12AB Certificate" },
  { key: "sec80g", label: "80G Certificate" },
  { key: "fcra", label: "FCRA Certificate" },
  { key: "csr1", label: "CSR-1 Certificate" },
] as const;

export default function JoinNgoPage() {
  const { submitNgoRegistration } = useAuth();

  // 1. Organization details
  const [ngoName, setNgoName] = useState("");
  const [ngoType, setNgoType] =
    useState<(typeof NGO_TYPES)[number]>("Public Charitable Trust");
  const [regNumber, setRegNumber] = useState("");
  const [regDate, setRegDate] = useState("");
  const [regAddress, setRegAddress] = useState("");
  const [district, setDistrict] = useState("Chennai");
  const [pinCode, setPinCode] = useState("");
  const [contactPhone, setContactPhone] = useState("");
  const [officialEmail, setOfficialEmail] = useState("");
  const [capacityMeals, setCapacityMeals] = useState("250");
  const [selectedServiceAreas, setSelectedServiceAreas] = useState<string[]>([
    "Wedding / Mahal Surplus",
    "Family Functions",
  ]);
  const [transportFacilities, setTransportFacilities] = useState(
    "Insulated food-grade van & 2 volunteer two-wheelers with thermal boxes"
  );
  const [lat, setLat] = useState(13.0827);
  const [lng, setLng] = useState(80.2707);
  const [publicConsent, setPublicConsent] = useState(true);

  // 2. Authorized representative details
  const [repName, setRepName] = useState("");
  const [repEmail, setRepEmail] = useState("");
  const [repPhone, setRepPhone] = useState("");
  const [repDesignation, setRepDesignation] =
    useState<(typeof NGO_DESIGNATIONS)[number]>("NGO Coordinator");

  // 3. Document uploads & digital signature
  const [docFiles, setDocFiles] = useState<Record<string, string[]>>({});
  const [authLetterFiles, setAuthLetterFiles] = useState<string[]>([]);
  const [signedAgreementUpload, setSignedAgreementUpload] = useState<string[]>([]);
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [padOpen, setPadOpen] = useState(false);
  const [signatureDataUrl, setSignatureDataUrl] = useState<string | null>(null);

  const [error, setError] = useState<string | null>(null);
  const [submittedId, setSubmittedId] = useState<string | null>(null);

  const requiresAuthLetter =
    repDesignation === "NGO Coordinator" ||
    repDesignation === "Authorized Representative";

  const handleDistrictChange = (dName: string) => {
    setDistrict(dName);
    const match = TAMIL_NADU_DISTRICTS.find((d) => d.name === dName);
    if (match) {
      setLat(match.lat);
      setLng(match.lng);
    }
  };

  const toggleServiceArea = (area: string) => {
    setSelectedServiceAreas((prev) =>
      prev.includes(area) ? prev.filter((a) => a !== area) : [...prev, area]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (
      !ngoName.trim() ||
      !regNumber.trim() ||
      !regDate.trim() ||
      !regAddress.trim() ||
      !pinCode.trim() ||
      !contactPhone.trim() ||
      !officialEmail.trim() ||
      !repName.trim() ||
      !repEmail.trim() ||
      !repPhone.trim()
    ) {
      setError(
        "Please fill all required Organization and Authorized Representative fields."
      );
      return;
    }

    if (selectedServiceAreas.length === 0) {
      setError("Please select at least one service area.");
      return;
    }

    const missingDocs = NGO_REQUIRED_DOCS.filter(
      (item) => (docFiles[item.key]?.length ?? 0) === 0
    );
    if (missingDocs.length > 0) {
      setError(
        `Please upload all required certificates (missing: ${missingDocs
          .map((d) => d.label)
          .join(", ")}).`
      );
      return;
    }

    if (requiresAuthLetter && authLetterFiles.length === 0) {
      setError(
        "Authorization Letter is required when registering as NGO Coordinator / Authorized Representative."
      );
      return;
    }

    if (!signatureDataUrl && signedAgreementUpload.length === 0) {
      setError(
        "Please digitally sign the NGO / Organization Agreement (or upload a signed agreement)."
      );
      return;
    }

    const ngoId = `NGO-${district.slice(0, 3).toUpperCase()}-${Math.floor(100 + Math.random() * 899)}`;
    const nowIso = new Date().toISOString();
    const istString = `${formatISTTimestamp(nowIso)} IST`;
    const agreementId = `AGR-NGO-2026-${Math.floor(1000 + Math.random() * 9000)}`;
    const hash = await generateDocumentHash(
      `${ngoId}|${ngoName}|${regNumber}|${nowIso}`
    );

    const uploadedDocuments = [
      ...NGO_REQUIRED_DOCS.map((item) => ({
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
        label: "Signed NGO Agreement",
        fileName:
          signedAgreementUpload[0] ??
          `${agreementId}-Digitally-Signed.png`,
        required: true,
      },
      ...NGO_OPTIONAL_DOCS.filter(
        (item) => (docFiles[item.key]?.length ?? 0) > 0
      ).map((item) => ({
        label: item.label,
        fileName: docFiles[item.key]?.[0] ?? "",
        required: false,
      })),
    ];

    submitNgoRegistration(
      {
        id: ngoId,
        name: ngoName.trim(),
        registrationType: `${ngoType} (${regNumber.trim()})`,
        registrationNumber: regNumber.trim(),
        registrationDate: regDate,
        district,
        town: `${regAddress.trim()} (${pinCode.trim()})`,
        pinCode: pinCode.trim(),
        serviceAreas: selectedServiceAreas,
        capacityMealsPerDay: Number(capacityMeals) || 250,
        transportFacilities: transportFacilities.trim(),
        activeVolunteers: 0,
        approved: false,
        status: "Pending Verification",
        publicListingConsent: publicConsent,
        ngoAgreementSigned: true,
        emailMask: officialEmail.trim(),
        contactPhone: contactPhone.trim(),
        representativeName: repName.trim(),
        representativeDesignation: repDesignation,
        representativeEmail: repEmail.trim(),
        representativePhone: repPhone.trim(),
        responseWindow: "20–30 mins",
        lat,
        lng,
        description: `${ngoType} serving ${selectedServiceAreas.join(", ")}. Transport: ${transportFacilities.trim()}`,
        trustScore: 70,
        recognitions: [],
        uploadedDocuments,
        ocr: {
          documentName: docFiles.regCert?.[0] ?? "NGO_Registration.pdf",
          processingStatus: "Processed",
          extractionConfidence: 91,
          fieldMatchPercentage: 94,
          mismatches: [],
          extractedSummary: {
            orgName: ngoName.trim(),
            regNumber: regNumber.trim(),
            address: `${regAddress.trim()}, ${district} ${pinCode.trim()}`,
          },
        },
      },
      signatureDataUrl
        ? {
            agreementId,
            roleType: "ngo_trust",
            version: "v2.4-TN-2026",
            signerId: `REP-TN-${Math.floor(1000 + Math.random() * 8999)}`,
            signerName: repName.trim(),
            organizationId: ngoId,
            organizationName: ngoName.trim(),
            acceptedTermsAt: nowIso,
            signedAt: nowIso,
            signedAtIST: istString,
            signatureDataUrl,
            integrityHash: hash,
            status: "Signed",
          }
        : undefined
    );

    setSubmittedId(ngoId);
  };

  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 py-6 sm:px-6 sm:py-10">
      <PageHeroBanner
        imageSrc="/images/benefits-community-sharing.jpg"
        badge="NGO Registration Form"
        secondaryBadge="PaddleOCR + Admin Verification"
        title="Register Your NGO / Charitable Trust"
        subtitle="Complete Organization details, Authorized Representative details, required & optional certificates, and digitally sign the NGO Agreement. PaddleOCR assists comparison; Admin makes the final decision."
      />

      {submittedId ? (
        <Card className="border-emerald-300 bg-emerald-50/60 shadow-md">
          <CardContent className="p-6 sm:p-8 space-y-4">
            <div className="flex items-center gap-2 text-emerald-900 font-extrabold text-lg">
              <CheckCircle2 className="h-6 w-6 text-emerald-700" />
              NGO Registration &amp; Signed Agreement Submitted for Admin Review
            </div>
            <p className="text-sm text-slate-700">
              Application ID:{" "}
              <code className="rounded bg-white px-2.5 py-1 font-mono font-bold text-emerald-900 border border-emerald-200">
                {submittedId}
              </code>
            </p>
            <p className="text-xs leading-relaxed text-slate-600">
              PaddleOCR extracts certificate text and compares it with your registration
              details. Admin (accessible inside{" "}
              <Link href="/settings" className="font-bold text-emerald-700 underline">
                Settings → Admin Login
              </Link>
              ) reviews the documents and approves/rejects the application. Once
              approved, your NGO dashboard and Public Directory listing (if consented)
              become active.
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <Link href="/login?role=ngo_trust">
                <Button>
                  Open NGO Login
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
              <Button variant="outline" onClick={() => setSubmittedId(null)}>
                Submit Another NGO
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
            {/* Left Column: Organization + Representative */}
            <div className="space-y-6 lg:col-span-7">
              <Card>
                <CardHeader>
                  <div className="flex items-center gap-2">
                    <HeartHandshake className="h-5 w-5 text-emerald-700" />
                    <CardTitle>1. Organization Details</CardTitle>
                  </div>
                  <CardDescription>
                    Legal registration, operating address, capacity, service areas, and
                    transport facilities.
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-slate-700">
                        NGO Name *
                      </label>
                      <Input
                        required
                        placeholder="e.g., Annadhanam Karunai Trust"
                        value={ngoName}
                        onChange={(e) => setNgoName(e.target.value)}
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-slate-700">
                        Organization Type *
                      </label>
                      <select
                        value={ngoType}
                        onChange={(e) =>
                          setNgoType(e.target.value as (typeof NGO_TYPES)[number])
                        }
                        className="flex min-h-11 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm"
                      >
                        {NGO_TYPES.map((t) => (
                          <option key={t} value={t}>
                            {t}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-slate-700">
                        Registration Number *
                      </label>
                      <Input
                        required
                        placeholder="e.g., TN-TRUST-188/2020"
                        value={regNumber}
                        onChange={(e) => setRegNumber(e.target.value)}
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-slate-700">
                        Registration Date *
                      </label>
                      <Input
                        type="date"
                        required
                        value={regDate}
                        onChange={(e) => setRegDate(e.target.value)}
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-700">
                      Registered Address *
                    </label>
                    <Textarea
                      required
                      placeholder="Registered office street address..."
                      value={regAddress}
                      onChange={(e) => setRegAddress(e.target.value)}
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
                        placeholder="e.g., 600017"
                        value={pinCode}
                        onChange={(e) => setPinCode(e.target.value)}
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-slate-700">
                        Food Collection Capacity (meals/day)
                      </label>
                      <Input
                        type="number"
                        min={20}
                        value={capacityMeals}
                        onChange={(e) => setCapacityMeals(e.target.value)}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-slate-700">
                        Contact Number *
                      </label>
                      <Input
                        required
                        placeholder="+91 98400 XXXXX"
                        value={contactPhone}
                        onChange={(e) => setContactPhone(e.target.value)}
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-slate-700">
                        Official Email (SMTP OTP) *
                      </label>
                      <Input
                        type="email"
                        required
                        placeholder="coordinator@yourngo.org"
                        value={officialEmail}
                        onChange={(e) => setOfficialEmail(e.target.value)}
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <span className="block text-xs font-bold text-slate-700">
                      Service Areas *
                    </span>
                    <div className="flex flex-wrap gap-2">
                      {SERVICE_AREA_OPTIONS.map((area) => {
                        const active = selectedServiceAreas.includes(area);
                        return (
                          <button
                            key={area}
                            type="button"
                            onClick={() => toggleServiceArea(area)}
                            className={`rounded-full border px-3 py-1.5 text-xs font-semibold cursor-pointer ${
                              active
                                ? "border-emerald-700 bg-emerald-700 text-white"
                                : "border-slate-300 bg-white text-slate-700 hover:bg-slate-100"
                            }`}
                          >
                            {active ? "✓ " : "+ "}
                            {area}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-700">
                      Available Transportation Facilities *
                    </label>
                    <Input
                      required
                      value={transportFacilities}
                      onChange={(e) => setTransportFacilities(e.target.value)}
                    />
                  </div>

                  <div className="space-y-1.5">
                    <span className="flex items-center gap-1.5 text-xs font-bold text-slate-700">
                      <MapPin className="h-3.5 w-3.5 text-emerald-700" />
                      Operating Location Pin (OpenStreetMap)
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

                  <label className="flex items-start gap-2.5 rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs text-slate-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={publicConsent}
                      onChange={(e) => setPublicConsent(e.target.checked)}
                      className="mt-0.5 h-4 w-4 rounded border-slate-300 text-emerald-700"
                    />
                    <span>
                      <strong>Public Listing Consent:</strong> Display our NGO name,
                      district, and service areas in the Public NGO Directory once
                      approved by Admin.
                    </span>
                  </label>
                </CardContent>
              </Card>

              {/* Section 2: Authorized Representative Details */}
              <Card>
                <CardHeader>
                  <div className="flex items-center gap-2">
                    <UserCheck className="h-5 w-5 text-emerald-700" />
                    <CardTitle>2. Authorized Representative Details</CardTitle>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-slate-700">
                        Full Name *
                      </label>
                      <Input
                        required
                        placeholder="Representative full name"
                        value={repName}
                        onChange={(e) => setRepName(e.target.value)}
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-slate-700">
                        Email Address *
                      </label>
                      <Input
                        type="email"
                        required
                        placeholder="rep@yourngo.org"
                        value={repEmail}
                        onChange={(e) => setRepEmail(e.target.value)}
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-slate-700">
                        Phone Number *
                      </label>
                      <Input
                        required
                        placeholder="+91 98400 XXXXX"
                        value={repPhone}
                        onChange={(e) => setRepPhone(e.target.value)}
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-700">
                      Designation *
                    </label>
                    <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                      {NGO_DESIGNATIONS.map((d) => (
                        <button
                          key={d}
                          type="button"
                          onClick={() => setRepDesignation(d)}
                          className={`rounded-xl border px-3 py-2 text-xs font-bold transition-colors cursor-pointer ${
                            repDesignation === d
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

            {/* Right Column: Required & Optional Document Uploads + Digital Signature */}
            <div className="space-y-6 lg:col-span-5">
              <Card>
                <CardHeader>
                  <div className="flex items-center gap-2">
                    <FileUp className="h-5 w-5 text-emerald-700" />
                    <CardTitle>3. Document Uploads</CardTitle>
                  </div>
                  <CardDescription>
                    PaddleOCR extracts text from certificates and compares fields for
                    Admin verification.
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                  <p className="text-xs font-extrabold uppercase tracking-wider text-rose-700">
                    Required Uploads
                  </p>
                  {NGO_REQUIRED_DOCS.map((item) => (
                    <DocumentUploadField
                      key={item.key}
                      id={`ngo-doc-${item.key}`}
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
                    id="ngo-doc-auth-letter"
                    label="Authorization Letter (if person registering is not Founder/Trustee/President/Secretary)"
                    requirement={requiresAuthLetter ? "Required" : "Conditional"}
                    hint={
                      requiresAuthLetter
                        ? "Required for NGO Coordinator / Authorized Representative."
                        : "Optional when registering as Founder, Trustee, President, or Secretary."
                    }
                    fileNames={authLetterFiles}
                    onFilesChange={setAuthLetterFiles}
                  />

                  <DocumentUploadField
                    id="ngo-doc-signed-agr"
                    label="Signed NGO Agreement (Upload or Sign Digitally below)"
                    requirement="Conditional"
                    hint="Upload a signed copy OR complete the digital signature pad in Step 4 below."
                    fileNames={signedAgreementUpload}
                    onFilesChange={setSignedAgreementUpload}
                  />

                  <p className="pt-2 text-xs font-extrabold uppercase tracking-wider text-slate-600">
                    Optional Uploads
                  </p>
                  {NGO_OPTIONAL_DOCS.map((item) => (
                    <DocumentUploadField
                      key={item.key}
                      id={`ngo-opt-${item.key}`}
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

              {/* Step 4: Digitally Sign NGO Agreement */}
              <Card className="border-emerald-200 bg-emerald-50/40">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle className="flex items-center gap-2 text-base">
                      <PenTool className="h-4 w-4 text-emerald-700" />
                      4. Digitally Sign NGO Agreement
                    </CardTitle>
                    {signatureDataUrl && (
                      <Badge variant="solidEmerald">Signed</Badge>
                    )}
                  </div>
                  <CardDescription>
                    <Link href="/agreement" className="text-emerald-700 underline">
                      View full printable NGO / Organization Agreement
                    </Link>
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="max-h-40 overflow-y-auto rounded-xl border border-slate-200 bg-white p-3 text-[11px] leading-relaxed text-slate-700 space-y-1.5">
                    <p className="font-bold text-slate-900">
                      {NGO_ORGANIZATION_AGREEMENT_DOC.intro}
                    </p>
                    <ul className="list-disc pl-4 space-y-1">
                      {NGO_ORGANIZATION_AGREEMENT_DOC.clauses.map((c, idx) => (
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
                      I confirm that I have read, understood and agree to the NGO /
                      Organization Agreement.
                    </span>
                  </label>

                  {signatureDataUrl ? (
                    <div className="rounded-xl border border-emerald-200 bg-white p-3 flex items-center justify-between gap-2">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={signatureDataUrl}
                        alt="NGO signature preview"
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
                      Sign NGO Agreement Digitally
                    </Button>
                  )}

                  <Button type="submit" size="lg" className="w-full">
                    <ShieldCheck className="h-4 w-4" />
                    Submit NGO Registration for Admin Review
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
        signerName={repName.trim() || "NGO Authorized Representative"}
      />
    </div>
  );
}
