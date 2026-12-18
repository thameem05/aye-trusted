"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  HeartHandshake,
  CheckCircle2,
  ShieldCheck,
  MailCheck,
  Eye,
  ArrowRight,
} from "lucide-react";
import { TAMIL_NADU_DISTRICTS } from "@/lib/mock-data";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

export default function JoinNgoPage() {
  const [ngoName, setNgoName] = useState("");
  const [regNumber, setRegNumber] = useState("");
  const [district, setDistrict] = useState("Chennai");
  const [email, setEmail] = useState("");
  const [publicConsent, setPublicConsent] = useState(true);
  const [submittedId, setSubmittedId] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!ngoName.trim() || !regNumber.trim() || !email.trim()) return;
    setSubmittedId(`NGO-APP-${Math.floor(1000 + Math.random() * 9000)}`);
  };

  return (
    <div className="mx-auto max-w-7xl space-y-10 px-4 py-10 sm:px-6 sm:py-14">
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Left Info */}
        <div className="space-y-6 lg:col-span-7">
          <div className="space-y-3">
            <Badge variant="emerald">Charitable Partner Onboarding</Badge>
            <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
              Join AYE TRUSTED as a Verified NGO / Trust
            </h1>
            <p className="text-base leading-relaxed text-slate-600">
              Registered charitable trusts, societies, and Section 8 non-profits in
              Tamil Nadu can claim nearby surplus-food alerts, coordinate volunteers, and
              verify distributions with Email (SMTP) OTP.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Card>
              <CardContent className="space-y-2 p-5">
                <ShieldCheck className="h-5 w-5 text-emerald-700" />
                <h3 className="font-bold text-slate-900 text-sm">
                  Verification &amp; Hygiene Compliance
                </h3>
                <p className="text-xs leading-relaxed text-slate-600">
                  Valid Trust Deed / Society Registration / 12A or Section 8 certificate
                  plus clean insulated food-grade vessels for transit.
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="space-y-2 p-5">
                <Eye className="h-5 w-5 text-emerald-700" />
                <h3 className="font-bold text-slate-900 text-sm">
                  Public Listing Consent Control
                </h3>
                <p className="text-xs leading-relaxed text-slate-600">
                  Only approved NGOs that explicitly grant public listing consent appear
                  in the Public NGO Directory for volunteers and donors.
                </p>
              </CardContent>
            </Card>
            <Card className="sm:col-span-2">
              <CardContent className="flex items-start gap-3 p-5">
                <MailCheck className="mt-0.5 h-5 w-5 shrink-0 text-emerald-700" />
                <div className="text-xs leading-relaxed text-slate-600">
                  <p className="font-bold text-slate-900 text-sm">
                    Email (SMTP) OTP Handover Confirmation
                  </p>
                  <p className="mt-1">
                    Field teams confirm surplus collection using Email (SMTP) OTP—no SMS
                    OTP dependency—and log confirmed meal counts after distribution.
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="flex flex-wrap gap-3">
            <Link href="/login">
              <Button>
                NGO / Trust Login
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
            <Link href="/ngo-directory">
              <Button variant="outline">Browse Approved NGOs</Button>
            </Link>
          </div>
        </div>

        {/* Right Application Form */}
        <div className="lg:col-span-5">
          <Card className="border-emerald-200">
            <CardHeader>
              <div className="flex items-center gap-2">
                <HeartHandshake className="h-5 w-5 text-emerald-700" />
                <CardTitle>NGO / Trust Onboarding (Demo)</CardTitle>
              </div>
              <CardDescription>
                Apply for NGO verification or test the NGO preview workspace via Login.
              </CardDescription>
            </CardHeader>
            <CardContent>
              {submittedId ? (
                <div className="space-y-4 rounded-xl border border-emerald-200 bg-emerald-50 p-5">
                  <div className="flex items-center gap-2 text-emerald-800 font-bold">
                    <CheckCircle2 className="h-5 w-5" />
                    NGO Application Recorded (Demo Mode)
                  </div>
                  <p className="text-sm text-slate-700">
                    Reference ID:{" "}
                    <code className="rounded bg-white px-2 py-0.5 font-mono font-bold text-emerald-900">
                      {submittedId}
                    </code>
                  </p>
                  <p className="text-xs text-slate-600">
                    Public Listing Consent:{" "}
                    <strong>{publicConsent ? "Opted In" : "Private Dispatch Only"}</strong>.
                    Note: Only approved NGOs with public listing consent appear in the
                    public directory.
                  </p>
                  <div className="flex flex-wrap gap-2">
                    <Link href="/login">
                      <Button size="sm">Open NGO Demo Login</Button>
                    </Link>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => setSubmittedId(null)}
                    >
                      Submit Another
                    </Button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-700">
                      NGO / Charitable Trust Name *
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
                      Registration Number (Trust / Society / Sec 8) *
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
                      Primary District (Tamil Nadu)
                    </label>
                    <select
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
                    <label className="text-xs font-bold text-slate-700">
                      Coordination Email (SMTP OTP) *
                    </label>
                    <Input
                      type="email"
                      required
                      placeholder="coordinator@yourngo.org"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                    />
                  </div>
                  <label className="flex items-start gap-2.5 rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs text-slate-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={publicConsent}
                      onChange={(e) => setPublicConsent(e.target.checked)}
                      className="mt-0.5 h-4 w-4 rounded border-slate-300 text-emerald-700 focus:ring-emerald-600"
                    />
                    <span>
                      <strong>Public Listing Consent:</strong> Display our NGO name,
                      district, and service areas in the Public NGO Directory once
                      approved.
                    </span>
                  </label>
                  <Button type="submit" className="w-full">
                    Submit NGO Onboarding
                  </Button>
                </form>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
