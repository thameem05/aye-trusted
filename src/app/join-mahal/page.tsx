"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Building2,
  CheckCircle2,
  FileSignature,
  ShieldCheck,
  ArrowRight,
  AlertCircle,
} from "lucide-react";
import { TAMIL_NADU_DISTRICTS } from "@/lib/mock-data";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

export default function JoinMahalPage() {
  const [mahalName, setMahalName] = useState("");
  const [managerName, setManagerName] = useState("");
  const [district, setDistrict] = useState("Madurai");
  const [email, setEmail] = useState("");
  const [capacity, setCapacity] = useState("500");
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!mahalName.trim() || !managerName.trim() || !email.trim()) return;
    const refId = `MHL-APP-${Math.floor(1000 + Math.random() * 9000)}`;
    setSubmittedRef(refId);
  };

  return (
    <div className="mx-auto max-w-7xl space-y-10 px-4 py-10 sm:px-6 sm:py-14">
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Left Guide */}
        <div className="space-y-6 lg:col-span-7">
          <div className="space-y-3">
            <Badge variant="emerald">Venue Partner Onboarding</Badge>
            <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
              Join AYE TRUSTED as a Mahal / Hall Manager
            </h1>
            <p className="text-base leading-relaxed text-slate-600">
              Kalyana Mandapams, convention centres, and community halls across Tamil
              Nadu can prevent post-banquet food waste with zero liability confusion and
              instant NGO matching.
            </p>
          </div>

          <Card className="border-amber-200 bg-amber-50/60">
            <CardContent className="flex items-start gap-3 p-5">
              <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-amber-700" />
              <div className="text-sm text-amber-950 space-y-1">
                <p className="font-bold">
                  Manager Platform Agreement ≠ Client Event Agreement
                </p>
                <p className="text-amber-900/90">
                  Signing the Manager Platform Agreement authorises your Mahal on AYE
                  TRUSTED. You never sign on behalf of wedding clients—each client
                  independently chooses whether an Event ID is created.
                </p>
              </div>
            </CardContent>
          </Card>

          <div className="space-y-4">
            <h2 className="text-xl font-bold text-slate-900">
              4-Step Mahal Onboarding Checklist
            </h2>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {[
                {
                  step: "1. Submit Hall Details",
                  text: "Register your Mahal name, Tamil Nadu district, seating capacity, and official coordinator email.",
                },
                {
                  step: "2. Sign Manager Agreement",
                  text: "Review Platform Terms & Conditions and draw your digital signature on the Agreement Pad.",
                },
                {
                  step: "3. Respect Client Choice",
                  text: "Client agrees → Event ID created. Client declines → No Event ID; manual surplus-only fallback.",
                },
                {
                  step: "4. Email OTP Handover",
                  text: "Verify NGO volunteer pickup via Email (SMTP) OTP at the kitchen/service exit.",
                },
              ].map((item) => (
                <div
                  key={item.step}
                  className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs"
                >
                  <p className="font-bold text-emerald-800 text-sm">{item.step}</p>
                  <p className="mt-1 text-xs leading-relaxed text-slate-600">
                    {item.text}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap gap-3">
            <Link href="/login">
              <Button>
                Already Registered? Manager Login
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
            <Link href="/agreement">
              <Button variant="outline">
                <FileSignature className="h-4 w-4" />
                Preview Agreement &amp; Signature Pad
              </Button>
            </Link>
          </div>
        </div>

        {/* Right Application Form */}
        <div className="lg:col-span-5">
          <Card className="border-emerald-200">
            <CardHeader>
              <div className="flex items-center gap-2">
                <Building2 className="h-5 w-5 text-emerald-700" />
                <CardTitle>Mahal Onboarding Interest (Demo)</CardTitle>
              </div>
              <CardDescription>
                Submit mock venue details or sign in directly as a Demo Mahal Manager.
              </CardDescription>
            </CardHeader>
            <CardContent>
              {submittedRef ? (
                <div className="space-y-4 rounded-xl border border-emerald-200 bg-emerald-50 p-5">
                  <div className="flex items-center gap-2 text-emerald-800 font-bold">
                    <CheckCircle2 className="h-5 w-5" />
                    Application Logged (Demo Mode)
                  </div>
                  <p className="text-sm text-slate-700">
                    Reference ID:{" "}
                    <code className="rounded bg-white px-2 py-0.5 font-mono font-bold text-emerald-900">
                      {submittedRef}
                    </code>
                  </p>
                  <p className="text-xs text-slate-600">
                    Next step: Sign in via the Demo Mahal Manager account and complete
                    the digital Platform Agreement.
                  </p>
                  <div className="flex flex-wrap gap-2">
                    <Link href="/login">
                      <Button size="sm">Proceed to Manager Login</Button>
                    </Link>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => setSubmittedRef(null)}
                    >
                      Submit Another
                    </Button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-700">
                      Mahal / Marriage Hall Name *
                    </label>
                    <Input
                      required
                      placeholder="e.g., Sri Meenakshi Thirumana Mandapam"
                      value={mahalName}
                      onChange={(e) => setMahalName(e.target.value)}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-700">
                      Authorised Manager Name *
                    </label>
                    <Input
                      required
                      placeholder="e.g., S. Balasubramanian"
                      value={managerName}
                      onChange={(e) => setManagerName(e.target.value)}
                    />
                  </div>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-slate-700">
                        District (Tamil Nadu)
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
                        Dining Capacity (Seats)
                      </label>
                      <Input
                        type="number"
                        min={50}
                        value={capacity}
                        onChange={(e) => setCapacity(e.target.value)}
                      />
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-700">
                      Official Email (for SMTP OTP Verification) *
                    </label>
                    <Input
                      type="email"
                      required
                      placeholder="manager@yourmahal.in"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                    />
                  </div>
                  <Button type="submit" className="w-full">
                    <ShieldCheck className="h-4 w-4" />
                    Register Mahal Interest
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
