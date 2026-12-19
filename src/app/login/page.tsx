"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Building2,
  HeartHandshake,
  Users,
  Eye,
  EyeOff,
  LogIn,
  Sparkles,
  AlertCircle,
  KeyRound,
  CheckCircle2,
  MailCheck,
  Home,
  FileUp,
  PenTool,
  ShieldCheck,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { PageHeroBanner } from "@/components/layout/PageHeroBanner";
import { DocumentUploadField } from "@/components/forms/DocumentUploadField";
import { SignaturePadModal } from "@/components/agreements/SignaturePadModal";
import {
  DEMO_USERS,
  TAMIL_NADU_DISTRICTS,
  MAHAL_MANAGER_AGREEMENT_DOC,
  NGO_ORGANIZATION_AGREEMENT_DOC,
} from "@/lib/mock-data";
import type { UploadedDocMeta } from "@/lib/types";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { cn, formatISTTimestamp, generateDocumentHash } from "@/lib/utils";

type PublicLoginRole = "mahal_manager" | "ngo_trust" | "volunteer";

const PARTNER_REGISTRATION_CONFIG: Record<
  Exclude<PublicLoginRole, "volunteer">,
  {
    designations: readonly string[];
    defaultDesignation: string;
    authRequiredFor: readonly string[];
    authHint: string;
    orgPlaceholder: string;
    regLabel: string;
    regRequired: boolean;
    regPlaceholder: string;
    agreementTitle: string;
    agreementDoc: typeof MAHAL_MANAGER_AGREEMENT_DOC;
    requiredDocs: readonly { key: string; label: string; hint: string }[];
    optionalDocs: readonly { key: string; label: string }[];
  }
> = {
  mahal_manager: {
    designations: ["Mahal Owner", "Mahal Manager", "Authorized Representative"],
    defaultDesignation: "Mahal Manager",
    authRequiredFor: ["Mahal Manager", "Authorized Representative"],
    authHint:
      "Required when registering as Mahal Manager or Authorized Representative instead of the Mahal Owner.",
    orgPlaceholder: "Sri Karpagam Mandapam",
    regLabel: "Mahal Licence / Reg. Number (If Applicable)",
    regRequired: false,
    regPlaceholder: "e.g., TN-MDU-MHL-2026-114",
    agreementTitle: "Signed Marriage Hall / Mahal Agreement",
    agreementDoc: MAHAL_MANAGER_AGREEMENT_DOC,
    requiredDocs: [
      {
        key: "licence",
        label: "Mahal Licence / Public Building Licence",
        hint: "Used by PaddleOCR & Admin Verifier to confirm venue registration.",
      },
      {
        key: "idProof",
        label: "Owner / Manager ID Proof",
        hint: "Government-issued photo ID of the applicant.",
      },
      {
        key: "addressProof",
        label: "Mahal Address Proof",
        hint: "Property tax receipt, EB bill, or municipal address proof.",
      },
      {
        key: "ownershipProof",
        label: "Ownership Proof",
        hint: "Title deed, sale deed, or municipal ownership record.",
      },
      {
        key: "fssai",
        label: "FSSAI Certificate (where applicable)",
        hint: "In-house kitchen / catering certificate if applicable.",
      },
    ],
    optionalDocs: [
      { key: "fireNoc", label: "Fire Safety NOC" },
      { key: "stability", label: "Building Stability Certificate" },
      { key: "sanitary", label: "Sanitary Certificate" },
      { key: "tradeLicence", label: "Trade Licence" },
      { key: "leaseProof", label: "Ownership / Lease Proof" },
    ],
  },
  ngo_trust: {
    designations: [
      "Founder",
      "Trustee",
      "President",
      "Secretary",
      "NGO Coordinator",
      "Authorized Representative",
    ],
    defaultDesignation: "NGO Coordinator",
    authRequiredFor: ["NGO Coordinator", "Authorized Representative"],
    authHint:
      "Required when registering as NGO Coordinator / Authorized Representative on behalf of the Trust.",
    orgPlaceholder: "Annadhanam Karunai Trust",
    regLabel: "NGO / Trust Registration Number *",
    regRequired: true,
    regPlaceholder: "e.g., TN-TRUST-2019-4421",
    agreementTitle: "Signed NGO / Organization Agreement",
    agreementDoc: NGO_ORGANIZATION_AGREEMENT_DOC,
    requiredDocs: [
      {
        key: "regCert",
        label: "NGO Registration / Trust Certificate",
        hint: "PaddleOCR extracts organization name & registration number.",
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
        hint: "Registered office / operational address proof.",
      },
      {
        key: "fssai",
        label: "FSSAI Certificate (where applicable)",
        hint: "Food handling / kitchen registration certificate if applicable.",
      },
    ],
    optionalDocs: [
      { key: "darpan", label: "NGO Darpan Certificate" },
      { key: "sec12a", label: "12A / 12AB Certificate" },
      { key: "sec80g", label: "80G Certificate" },
      { key: "fcra", label: "FCRA Certificate" },
      { key: "csr1", label: "CSR-1 Certificate" },
    ],
  },
};

function LoginFormContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const {
    login,
    signedAgreement,
    submitMahalRegistration,
    submitNgoRegistration,
  } = useAuth();

  const [role, setRole] = useState<PublicLoginRole>("mahal_manager");
  const [mode, setMode] = useState<"signin" | "signup" | "forgot">("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const [fullName, setFullName] = useState("");
  const [designation, setDesignation] = useState<string>("Mahal Manager");
  const [orgName, setOrgName] = useState("");
  const [regNumber, setRegNumber] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [pinCode, setPinCode] = useState("");
  const [district, setDistrict] = useState("Madurai");
  const [docFiles, setDocFiles] = useState<Record<string, string[]>>({});
  const [authLetterFiles, setAuthLetterFiles] = useState<string[]>([]);
  const [mahalPhotoFiles, setMahalPhotoFiles] = useState<string[]>([]);
  const [signedAgreementUpload, setSignedAgreementUpload] = useState<string[]>([]);
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [signatureDataUrl, setSignatureDataUrl] = useState("");
  const [padOpen, setPadOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Forgot Password / Reset state
  const [resetEmail, setResetEmail] = useState("");
  const [resetOtpSent, setResetOtpSent] = useState(false);
  const [resetOtp, setResetOtp] = useState("482910");
  const [newPassword, setNewPassword] = useState("");
  const [resetSuccess, setResetSuccess] = useState(false);

  useEffect(() => {
    const paramRole = searchParams.get("role");
    const timer = window.setTimeout(() => {
      if (
        paramRole === "mahal_manager" ||
        paramRole === "ngo_trust" ||
        paramRole === "volunteer"
      ) {
        setRole(paramRole);
        if (paramRole === "volunteer") {
          setMode("signin");
        } else {
          setDesignation(PARTNER_REGISTRATION_CONFIG[paramRole].defaultDesignation);
        }
      }
    }, 0);
    return () => window.clearTimeout(timer);
  }, [searchParams]);

  const partnerConfig =
    role === "volunteer" ? null : PARTNER_REGISTRATION_CONFIG[role];
  const requiresAuthLetter =
    partnerConfig !== null && partnerConfig.authRequiredFor.includes(designation);

  const resetSignupUploads = (targetRole: PublicLoginRole) => {
    setDocFiles({});
    setAuthLetterFiles([]);
    setMahalPhotoFiles([]);
    setSignedAgreementUpload([]);
    setSignatureDataUrl("");
    setTermsAccepted(false);
    if (targetRole !== "volunteer") {
      setDesignation(PARTNER_REGISTRATION_CONFIG[targetRole].defaultDesignation);
    }
  };

  const redirectAfterLogin = (
    selectedRole: PublicLoginRole,
    hasSignedOnSignup = false
  ) => {
    if (selectedRole === "mahal_manager") {
      router.push(
        signedAgreement || hasSignedOnSignup ? "/dashboard" : "/agreement"
      );
    } else {
      router.push("/dashboard");
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const trimmedEmail = email.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setError("Please enter a valid email address.");
      return;
    }
    if (password.length < 6) {
      setError("Password must be at least 6 characters long.");
      return;
    }

    if (mode === "signup" && role !== "volunteer" && partnerConfig) {
      if (
        !fullName.trim() ||
        !orgName.trim() ||
        !phone.trim() ||
        !address.trim() ||
        !pinCode.trim()
      ) {
        setError(
          "Please fill in coordinator name, organization/Mahal name, phone number, address, and PIN code."
        );
        return;
      }
      if (partnerConfig.regRequired && !regNumber.trim()) {
        setError("Please enter your NGO / Trust Registration Number.");
        return;
      }

      const missingDocs = partnerConfig.requiredDocs.filter(
        (doc) => (docFiles[doc.key]?.length ?? 0) === 0
      );
      if (missingDocs.length > 0) {
        setError(
          `Please upload all required verification documents before registering (missing: ${missingDocs
            .map((d) => d.label)
            .join(", ")}).`
        );
        return;
      }

      if (requiresAuthLetter && authLetterFiles.length === 0) {
        setError(
          `Authorization Letter is required because your designation is "${designation}".`
        );
        return;
      }

      if (!termsAccepted) {
        setError(
          "Please review and accept the Platform Terms & Conditions before submitting."
        );
        return;
      }

      if (!signatureDataUrl && signedAgreementUpload.length === 0) {
        setError(
          `Please digitally sign the ${partnerConfig.agreementTitle} or upload a signed agreement copy.`
        );
        return;
      }

      const distMeta =
        TAMIL_NADU_DISTRICTS.find((d) => d.name === district) ??
        TAMIL_NADU_DISTRICTS[0];
      const nowIso = new Date().toISOString();
      const istString = `${formatISTTimestamp(nowIso)} IST`;
      const orgId = `${role === "mahal_manager" ? "MHL" : "NGO"}-${district
        .slice(0, 3)
        .toUpperCase()}-${Math.floor(1000 + Math.random() * 8999)}`;
      const signerId = `${role === "mahal_manager" ? "MGR" : "NGO"}-TN-${Math.floor(
        1000 + Math.random() * 8999
      )}`;
      const agreementId = `AGR-${role === "mahal_manager" ? "MHL" : "NGO"}-2026-${Math.floor(
        1000 + Math.random() * 8999
      )}`;
      const docHash = await generateDocumentHash(
        `${orgId}|${orgName.trim()}|${fullName.trim()}|${nowIso}`
      );

      const uploadedDocuments: UploadedDocMeta[] = [
        ...partnerConfig.requiredDocs.map((item) => ({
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
          label: partnerConfig.agreementTitle,
          fileName:
            signedAgreementUpload[0] ?? `${agreementId}-Digitally-Signed.png`,
          required: true,
        },
        ...partnerConfig.optionalDocs
          .filter((item) => (docFiles[item.key]?.length ?? 0) > 0)
          .map((item) => ({
            label: item.label,
            fileName: docFiles[item.key]?.[0] ?? "",
            required: false,
          })),
      ];

      const agreementRecord = signatureDataUrl
        ? {
            agreementId,
            roleType: role,
            version: partnerConfig.agreementDoc.version,
            signerId,
            signerName: fullName.trim(),
            organizationId: orgId,
            organizationName: orgName.trim(),
            acceptedTermsAt: nowIso,
            signedAt: nowIso,
            signedAtIST: istString,
            signatureDataUrl,
            integrityHash: docHash,
            status: "Signed" as const,
          }
        : undefined;

      if (role === "mahal_manager") {
        submitMahalRegistration(
          {
            id: orgId,
            mahalName: orgName.trim(),
            registrationNumber: regNumber.trim() || "Pending Reference",
            managerName: fullName.trim(),
            designation,
            district,
            town: `${address.trim()} (${pinCode.trim()})`,
            pinCode: pinCode.trim(),
            email: trimmedEmail,
            phone: phone.trim(),
            capacitySeats: 500,
            lat: distMeta.lat,
            lng: distMeta.lng,
            status: "Pending Verification",
            submittedAtIST: istString,
            trustScore: 75,
            recognitions: [],
            photoNames: mahalPhotoFiles,
            uploadedDocuments,
            ocr: {
              documentName: docFiles.licence?.[0] ?? "Mahal_Licence.pdf",
              processingStatus: "Processed",
              extractionConfidence: 92,
              fieldMatchPercentage: 95,
              mismatches: [],
              extractedSummary: {
                orgName: orgName.trim(),
                regNumber: regNumber.trim() || "MHL-REG-PENDING",
                address: `${address.trim()}, ${district} ${pinCode.trim()}`,
              },
            },
          },
          agreementRecord
        );
      } else {
        submitNgoRegistration(
          {
            id: orgId,
            name: orgName.trim(),
            registrationType: "Public Charitable Trust",
            registrationNumber: regNumber.trim(),
            registrationDate: nowIso.slice(0, 10),
            district,
            town: `${address.trim()} (${pinCode.trim()})`,
            pinCode: pinCode.trim(),
            serviceAreas: ["Wedding / Mahal Surplus", "Family Functions"],
            capacityMealsPerDay: 400,
            transportFacilities: "NGO Rescue Van / Two-Wheelers",
            activeVolunteers: 5,
            approved: false,
            status: "Pending Verification",
            publicListingConsent: false,
            ngoAgreementSigned: true,
            emailMask: trimmedEmail,
            contactPhone: phone.trim(),
            representativeName: fullName.trim(),
            representativeDesignation: designation,
            representativeEmail: trimmedEmail,
            representativePhone: phone.trim(),
            responseWindow: "Within 45 mins",
            lat: distMeta.lat,
            lng: distMeta.lng,
            description: `${orgName.trim()} registered via AYE TRUSTED Partner Signup in ${district}.`,
            trustScore: 75,
            recognitions: [],
            uploadedDocuments,
            ocr: {
              documentName: docFiles.regCert?.[0] ?? "NGO_Registration.pdf",
              processingStatus: "Processed",
              extractionConfidence: 93,
              fieldMatchPercentage: 96,
              mismatches: [],
              extractedSummary: {
                orgName: orgName.trim(),
                regNumber: regNumber.trim(),
                address: `${address.trim()}, ${district} ${pinCode.trim()}`,
              },
            },
          },
          agreementRecord
        );
      }

      const baseDemo = DEMO_USERS[role];
      login({
        id: signerId,
        role,
        roleLabel: baseDemo.roleLabel,
        name: fullName.trim(),
        email: trimmedEmail,
        organizationId: orgId,
        organizationName: orgName.trim(),
        district,
        isDemo: false,
        loggedInAt: nowIso,
      });

      redirectAfterLogin(role, true);
      return;
    }

    const baseDemo = DEMO_USERS[role];
    login({
      id: baseDemo.id,
      role,
      roleLabel: baseDemo.roleLabel,
      name: baseDemo.name,
      email: trimmedEmail,
      organizationId: baseDemo.organizationId,
      organizationName: baseDemo.organizationName,
      district: baseDemo.district,
      isDemo: false,
      loggedInAt: new Date().toISOString(),
    });

    redirectAfterLogin(role);
  };

  const handleDemoLogin = (demoRole: PublicLoginRole) => {
    setError(null);
    login({
      ...DEMO_USERS[demoRole],
      loggedInAt: new Date().toISOString(),
    });
    redirectAfterLogin(demoRole);
  };

  return (
    <div className="mx-auto max-w-6xl space-y-8 px-4 py-6 sm:px-6 sm:py-10">
      {/* Step 1: Who Are You? Role Banner with Dynamic Background */}
      <PageHeroBanner
        imageSrc={
          role === "mahal_manager"
            ? "/images/mandapam-dining-bg.jpg"
            : "/images/benefits-community-sharing.jpg"
        }
        badge="Who Are You? Partner Login"
        secondaryBadge="Mahal • NGO • Volunteer"
        title="Sign In as Mahal, NGO, or NGO Volunteer"
        subtitle="Donating surplus food from a home or family function? No login required — use the Individual Food Donations form."
        rightSlot={
          <Link href="/donate-food">
            <Button variant="amber" size="sm" className="font-bold text-slate-950">
              <Home className="h-4 w-4" />
              Individual Food Donations
            </Button>
          </Link>
        }
      />

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Left Auth Form Card */}
        <div className="lg:col-span-7">
          <Card className="border-slate-200 shadow-md">
            <CardHeader className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <Badge variant="emerald">Step 2 • Authentication</Badge>
                <span className="text-xs font-medium text-slate-500">
                  Email (SMTP) OTP &amp; Session Management
                </span>
              </div>

              <div>
                <CardTitle className="text-xl">
                  {mode === "forgot"
                    ? "Forgot Password / Reset via Email OTP"
                    : role === "volunteer"
                    ? "NGO Volunteer Login (NGO-Issued Account)"
                    : role === "mahal_manager"
                    ? mode === "signin"
                      ? "Marriage Hall (Mahal) Login"
                      : "Register Marriage Hall Account"
                    : mode === "signin"
                    ? "NGO / Trust Login"
                    : "Register NGO / Trust Account"}
                </CardTitle>
              </div>

              {/* Public Role Switcher: Marriage Hall | NGOs | Volunteer (No Admin here) */}
              <div
                role="tablist"
                aria-label="Select partner login role"
                className="grid grid-cols-3 gap-1.5 rounded-xl border border-slate-200 bg-slate-100 p-1.5"
              >
                {[
                  { id: "mahal_manager" as PublicLoginRole, label: "Mahal (Hall)", icon: Building2 },
                  { id: "ngo_trust" as PublicLoginRole, label: "NGO / Trust", icon: HeartHandshake },
                  { id: "volunteer" as PublicLoginRole, label: "NGO Volunteer", icon: Users },
                ].map((tabItem) => {
                  const Icon = tabItem.icon;
                  return (
                    <button
                      key={tabItem.id}
                      type="button"
                      role="tab"
                      aria-selected={role === tabItem.id}
                      onClick={() => {
                        setRole(tabItem.id);
                        if (tabItem.id === "volunteer") {
                          setMode("signin");
                        } else {
                          resetSignupUploads(tabItem.id);
                        }
                        setError(null);
                      }}
                      className={cn(
                        "flex min-h-10 items-center justify-center gap-1.5 rounded-lg px-2 py-2 text-xs font-bold transition-all cursor-pointer",
                        role === tabItem.id
                          ? "bg-white text-emerald-800 shadow-xs"
                          : "text-slate-600 hover:text-slate-900"
                      )}
                    >
                      <Icon className="h-3.5 w-3.5 shrink-0" />
                      <span>{tabItem.label}</span>
                    </button>
                  );
                })}
              </div>
            </CardHeader>

            <CardContent className="space-y-5">
              {mode === "forgot" ? (
                <div className="space-y-4">
                  {resetSuccess ? (
                    <div className="space-y-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-xs text-emerald-900">
                      <div className="flex items-center gap-2 font-bold">
                        <CheckCircle2 className="h-4 w-4" />
                        Password Reset Confirmed (Demo)
                      </div>
                      <p>You can now sign in with your updated credentials.</p>
                      <Button
                        size="sm"
                        onClick={() => {
                          setMode("signin");
                          setResetOtpSent(false);
                          setResetSuccess(false);
                        }}
                      >
                        Back to Sign In
                      </Button>
                    </div>
                  ) : !resetOtpSent ? (
                    <div className="space-y-3">
                      <p className="text-xs text-slate-600">
                        Enter your registered email to receive an Email (SMTP) OTP reset
                        code.
                      </p>
                      <Input
                        type="email"
                        placeholder="your-registered-email@example.com"
                        value={resetEmail}
                        onChange={(e) => setResetEmail(e.target.value)}
                      />
                      <div className="flex gap-2">
                        <Button
                          type="button"
                          onClick={() => {
                            if (resetEmail.trim()) setResetOtpSent(true);
                          }}
                        >
                          <MailCheck className="h-4 w-4" />
                          Send Email OTP
                        </Button>
                        <Button
                          type="button"
                          variant="ghost"
                          onClick={() => setMode("signin")}
                        >
                          Cancel
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      <p className="text-xs text-emerald-800 font-semibold">
                        Email OTP sent to {resetEmail} (Demo OTP: 482910)
                      </p>
                      <Input
                        placeholder="6-digit Email OTP"
                        value={resetOtp}
                        onChange={(e) => setResetOtp(e.target.value)}
                        className="font-mono"
                      />
                      <Input
                        type="password"
                        placeholder="Enter new password (min 6 chars)"
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                      />
                      <Button
                        type="button"
                        onClick={() => {
                          if (newPassword.length >= 6) setResetSuccess(true);
                        }}
                      >
                        <KeyRound className="h-4 w-4" />
                        Verify Email OTP &amp; Reset Password
                      </Button>
                    </div>
                  )}
                </div>
              ) : (
                <>
                  {role === "volunteer" && (
                    <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-950">
                      <strong>Volunteer Registration Policy:</strong> Volunteers are
                      onboarded and managed exclusively by approved NGOs (no independent
                      public volunteer signup).
                    </div>
                  )}

                  {role !== "volunteer" && (
                    <div className="flex items-center justify-between border-b border-slate-100 pb-3 text-xs">
                      <span className="font-semibold text-slate-600">
                        {mode === "signin"
                          ? "Sign in with registered credentials"
                          : "Upload verification documents & register before sign-in"}
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          setMode(mode === "signin" ? "signup" : "signin");
                          setError(null);
                        }}
                        className="font-bold text-emerald-700 hover:underline cursor-pointer"
                      >
                        {mode === "signin" ? "Need an account? Sign Up" : "Back to Sign In"}
                      </button>
                    </div>
                  )}

                  {error && (
                    <div
                      role="alert"
                      className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-3 text-xs font-medium text-rose-800"
                    >
                      <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                      <span>{error}</span>
                    </div>
                  )}

                  <form onSubmit={handleSubmit} className="space-y-4" noValidate>
                    {mode === "signup" && role !== "volunteer" && partnerConfig && (
                      <>
                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                          <div className="space-y-1.5">
                            <label
                              htmlFor="login-fullname"
                              className="text-xs font-bold text-slate-700"
                            >
                              Coordinator / Representative Full Name *
                            </label>
                            <Input
                              id="login-fullname"
                              placeholder="e.g., Karthikeyan Sundaram"
                              value={fullName}
                              onChange={(e) => setFullName(e.target.value)}
                            />
                          </div>
                          <div className="space-y-1.5">
                            <label
                              htmlFor="login-designation"
                              className="text-xs font-bold text-slate-700"
                            >
                              Designation *
                            </label>
                            <select
                              id="login-designation"
                              value={designation}
                              onChange={(e) => setDesignation(e.target.value)}
                              className="flex min-h-11 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600"
                            >
                              {partnerConfig.designations.map((d) => (
                                <option key={d} value={d}>
                                  {d}
                                </option>
                              ))}
                            </select>
                          </div>
                        </div>

                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                          <div className="space-y-1.5">
                            <label
                              htmlFor="login-org"
                              className="text-xs font-bold text-slate-700"
                            >
                              {role === "mahal_manager"
                                ? "Marriage Hall / Mahal Name *"
                                : "NGO / Trust Name *"}
                            </label>
                            <Input
                              id="login-org"
                              placeholder={partnerConfig.orgPlaceholder}
                              value={orgName}
                              onChange={(e) => setOrgName(e.target.value)}
                            />
                          </div>
                          <div className="space-y-1.5">
                            <label
                              htmlFor="login-regnumber"
                              className="text-xs font-bold text-slate-700"
                            >
                              {partnerConfig.regLabel}
                            </label>
                            <Input
                              id="login-regnumber"
                              placeholder={partnerConfig.regPlaceholder}
                              value={regNumber}
                              onChange={(e) => setRegNumber(e.target.value)}
                            />
                          </div>
                        </div>

                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                          <div className="space-y-1.5">
                            <label
                              htmlFor="login-phone"
                              className="text-xs font-bold text-slate-700"
                            >
                              Contact Phone *
                            </label>
                            <Input
                              id="login-phone"
                              type="tel"
                              placeholder="+91 98400 XXXXX"
                              value={phone}
                              onChange={(e) => setPhone(e.target.value)}
                            />
                          </div>
                          <div className="space-y-1.5">
                            <label
                              htmlFor="login-district"
                              className="text-xs font-bold text-slate-700"
                            >
                              District *
                            </label>
                            <select
                              id="login-district"
                              value={district}
                              onChange={(e) => setDistrict(e.target.value)}
                              className="flex min-h-11 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600"
                            >
                              {TAMIL_NADU_DISTRICTS.map((d) => (
                                <option key={d.name} value={d.name}>
                                  {d.name}
                                </option>
                              ))}
                            </select>
                          </div>
                          <div className="space-y-1.5">
                            <label
                              htmlFor="login-pincode"
                              className="text-xs font-bold text-slate-700"
                            >
                              PIN Code *
                            </label>
                            <Input
                              id="login-pincode"
                              placeholder="625001"
                              value={pinCode}
                              onChange={(e) => setPinCode(e.target.value)}
                            />
                          </div>
                        </div>

                        <div className="space-y-1.5">
                          <label
                            htmlFor="login-address"
                            className="text-xs font-bold text-slate-700"
                          >
                            Full Registered Street Address *
                          </label>
                          <Input
                            id="login-address"
                            placeholder="Door No, Street, Locality"
                            value={address}
                            onChange={(e) => setAddress(e.target.value)}
                          />
                        </div>
                      </>
                    )}

                    <div className="space-y-1.5">
                      <label htmlFor="login-email" className="text-xs font-bold text-slate-700">
                        Email Address *
                      </label>
                      <Input
                        id="login-email"
                        type="email"
                        autoComplete="email"
                        placeholder={DEMO_USERS[role].email}
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                      />
                    </div>

                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between">
                        <label
                          htmlFor="login-password"
                          className="text-xs font-bold text-slate-700"
                        >
                          Password *
                        </label>
                        {mode === "signin" && (
                          <button
                            type="button"
                            onClick={() => setMode("forgot")}
                            className="text-xs font-semibold text-emerald-700 hover:underline cursor-pointer"
                          >
                            Forgot Password?
                          </button>
                        )}
                      </div>
                      <div className="relative">
                        <Input
                          id="login-password"
                          type={showPassword ? "text" : "password"}
                          autoComplete={
                            mode === "signin" ? "current-password" : "new-password"
                          }
                          placeholder="Minimum 6 characters"
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          className="pr-11"
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword((prev) => !prev)}
                          aria-label={showPassword ? "Hide password" : "Show password"}
                          className="absolute right-2 top-1/2 -translate-y-1/2 rounded-md p-1.5 text-slate-500 hover:bg-slate-100 cursor-pointer"
                        >
                          {showPassword ? (
                            <EyeOff className="h-4 w-4" />
                          ) : (
                            <Eye className="h-4 w-4" />
                          )}
                        </button>
                      </div>
                    </div>

                    {mode === "signup" && role !== "volunteer" && partnerConfig && (
                      <div className="space-y-4 rounded-2xl border border-emerald-200 bg-emerald-50/40 p-4">
                        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-emerald-200/70 pb-2.5">
                          <div>
                            <p className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
                              <FileUp className="h-4 w-4 text-emerald-700" />
                              Verification Documents (Upload Before Sign-In)
                            </p>
                            <p className="text-[11px] text-slate-600">
                              PaddleOCR cross-checks uploaded documents with your form details before Admin approval.
                            </p>
                          </div>
                          <Badge variant="emerald">OCR + Admin Queue</Badge>
                        </div>

                        <div className="space-y-2.5">
                          {partnerConfig.requiredDocs.map((item) => (
                            <DocumentUploadField
                              key={item.key}
                              id={`login-doc-${role}-${item.key}`}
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
                            id={`login-doc-${role}-auth-letter`}
                            label="Authorization Letter"
                            requirement={requiresAuthLetter ? "Required" : "Conditional"}
                            hint={partnerConfig.authHint}
                            fileNames={authLetterFiles}
                            onFilesChange={setAuthLetterFiles}
                          />
                        </div>

                        <details className="rounded-xl border border-slate-200 bg-white/80 p-3">
                          <summary className="cursor-pointer text-xs font-bold text-slate-800">
                            Optional / Supporting Documents ({partnerConfig.optionalDocs.length}
                            {role === "mahal_manager" ? " + Mahal Photos" : ""})
                          </summary>
                          <div className="mt-3 space-y-2.5">
                            {role === "mahal_manager" && (
                              <DocumentUploadField
                                id="login-doc-mahal-photos"
                                label="Mahal / Dining Area Photographs"
                                requirement="Optional"
                                accept="image/*"
                                multiple
                                hint="Upload exterior & dining hall photos for venue verification."
                                fileNames={mahalPhotoFiles}
                                onFilesChange={setMahalPhotoFiles}
                              />
                            )}
                            {partnerConfig.optionalDocs.map((item) => (
                              <DocumentUploadField
                                key={item.key}
                                id={`login-doc-opt-${role}-${item.key}`}
                                label={item.label}
                                requirement="Optional"
                                fileNames={docFiles[item.key] ?? []}
                                onFilesChange={(files) =>
                                  setDocFiles((prev) => ({ ...prev, [item.key]: files }))
                                }
                              />
                            ))}
                          </div>
                        </details>

                        {/* Agreement Acceptance & Digital Signature before Sign-In */}
                        <div className="space-y-3 rounded-xl border border-emerald-200 bg-white p-3.5">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <p className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                              <ShieldCheck className="h-4 w-4 text-emerald-700" />
                              {partnerConfig.agreementTitle} ({partnerConfig.agreementDoc.version})
                            </p>
                            {(signatureDataUrl || signedAgreementUpload.length > 0) && (
                              <Badge variant="solidEmerald">Signature Attached</Badge>
                            )}
                          </div>

                          <div className="max-h-28 overflow-y-auto rounded-lg border border-slate-200 bg-slate-50 p-2.5 text-[11px] leading-relaxed text-slate-700 space-y-1">
                            <p className="font-semibold text-slate-900">
                              {partnerConfig.agreementDoc.intro}
                            </p>
                            <ul className="list-disc pl-4 space-y-0.5">
                              {partnerConfig.agreementDoc.clauses.slice(0, 4).map((c, idx) => (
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
                              I have read and agree to the{" "}
                              <Link
                                href="/agreement"
                                className="font-semibold text-emerald-700 underline"
                              >
                                Platform Terms &amp; Conditions
                              </Link>
                              .
                            </span>
                          </label>

                          <div className="flex flex-wrap items-center gap-2">
                            <Button
                              type="button"
                              size="sm"
                              variant={signatureDataUrl ? "outline" : "default"}
                              onClick={() => setPadOpen(true)}
                            >
                              <PenTool className="h-3.5 w-3.5" />
                              {signatureDataUrl ? "Re-sign Digitally" : "Digitally Sign Now"}
                            </Button>
                            {signatureDataUrl && (
                              /* eslint-disable-next-line @next/next/no-img-element */
                              <img
                                src={signatureDataUrl}
                                alt="Attached digital signature"
                                className="h-10 w-auto rounded border border-emerald-200 bg-white px-2 object-contain"
                              />
                            )}
                          </div>

                          <DocumentUploadField
                            id={`login-doc-signed-agreement-${role}`}
                            label={`Or Upload ${partnerConfig.agreementTitle} (Scan / PDF)`}
                            requirement="Conditional"
                            hint="Required only if not signed above using the Digital Signature Pad."
                            fileNames={signedAgreementUpload}
                            onFilesChange={setSignedAgreementUpload}
                          />
                        </div>

                        <p className="text-[11px] text-slate-500">
                          Need map pin coordinates? You can also use the full-page{" "}
                          <Link
                            href={role === "mahal_manager" ? "/join-mahal" : "/join-ngo"}
                            className="font-semibold text-emerald-700 underline"
                          >
                            {role === "mahal_manager"
                              ? "Mahal Onboarding Form"
                              : "NGO Onboarding Form"}
                          </Link>
                          .
                        </p>
                      </div>
                    )}

                    <Button type="submit" className="w-full" size="lg">
                      {mode === "signup" && role !== "volunteer" ? (
                        <>
                          <FileUp className="h-4 w-4" />
                          Submit Documents &amp; Register{" "}
                          {role === "mahal_manager" ? "Mahal" : "NGO"}
                        </>
                      ) : (
                        <>
                          <LogIn className="h-4 w-4" />
                          Sign In as {DEMO_USERS[role].roleLabel}
                        </>
                      )}
                    </Button>
                  </form>
                  <SignaturePadModal
                    open={padOpen}
                    onClose={() => setPadOpen(false)}
                    signerName={fullName.trim() || "Authorized Signatory"}
                    onConfirm={(dataUrl) => {
                      setSignatureDataUrl(dataUrl);
                      setPadOpen(false);
                    }}
                  />
                </>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Right Quick Demo Sign-In Panel (Mahal, NGO, Volunteer, Individual Donate) */}
        <div className="space-y-4 lg:col-span-5">
          <Card className="border-emerald-200 bg-emerald-50/50">
            <CardHeader>
              <div className="flex items-center gap-2">
                <Sparkles className="h-5 w-5 text-emerald-700" />
                <CardTitle>One-Click Demo Sign In</CardTitle>
              </div>
              <CardDescription>
                Test the Mahal, NGO, or NGO Volunteer workspaces immediately.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {[
                {
                  roleKey: "mahal_manager" as PublicLoginRole,
                  title: "1. Marriage Hall (Mahal)",
                  badge: signedAgreement ? "Manager Signed" : "Unsigned → /agreement",
                  icon: Building2,
                },
                {
                  roleKey: "ngo_trust" as PublicLoginRole,
                  title: "2. NGO / Trust",
                  badge: "Alerts & Polling",
                  icon: HeartHandshake,
                },
                {
                  roleKey: "volunteer" as PublicLoginRole,
                  title: "3. NGO Volunteer",
                  badge: "Polls & Email OTP",
                  icon: Users,
                },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.roleKey}
                    className="rounded-xl border border-emerald-200 bg-white p-3.5 space-y-2"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold text-slate-900 text-sm">
                        {item.title}
                      </span>
                      <Badge variant="emerald">{item.badge}</Badge>
                    </div>
                    <p className="font-mono text-[11px] text-slate-600">
                      {DEMO_USERS[item.roleKey].email}
                    </p>
                    <Button
                      type="button"
                      size="sm"
                      variant={item.roleKey === "mahal_manager" ? "default" : "outline"}
                      className="w-full"
                      onClick={() => handleDemoLogin(item.roleKey)}
                    >
                      <Icon className="h-4 w-4" />
                      Demo Sign In: {DEMO_USERS[item.roleKey].roleLabel}
                    </Button>
                  </div>
                );
              })}

              <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-3.5 space-y-2">
                <p className="font-bold text-slate-900 text-sm">
                  Individual Food Donations
                </p>
                <p className="text-xs text-slate-600">
                  Home or family function surplus does not require login.
                </p>
                <Link href="/donate-food" className="block">
                  <Button size="sm" variant="amber" className="w-full font-bold">
                    <Home className="h-4 w-4" />
                    Go to Individual Donation Form
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-6xl px-4 py-12 text-sm text-slate-500">
          Loading portal login...
        </div>
      }
    >
      <LoginFormContent />
    </Suspense>
  );
}
