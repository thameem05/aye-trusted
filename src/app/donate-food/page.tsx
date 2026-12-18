"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  MapPin,
  MailCheck,
  ShieldCheck,
  Lock,
  CheckCircle2,
  Utensils,
  Clock,
  AlertCircle,
  Plus,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { TAMIL_NADU_DISTRICTS } from "@/lib/mock-data";
import type { IndividualDonationReport } from "@/lib/types";
import { formatISTTimestamp } from "@/lib/utils";
import { OsmMap } from "@/components/maps/OsmMap";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

const QUICK_DISHES = [
  "Veg Biryani",
  "Sambar Rice",
  "Curd Rice",
  "Idli / Dosai",
  "Chapati & Kurma",
  "Payasam / Sweet",
];

export default function DonateFoodPage() {
  const { individualReports, addIndividualReport, verifyIndividualReportOtp } =
    useAuth();

  const [donorName, setDonorName] = useState("");
  const [contactEmailOrMobile, setContactEmailOrMobile] = useState("");
  const [district, setDistrict] = useState("Chennai");
  const [locality, setLocality] = useState("");
  const [pinLat, setPinLat] = useState(13.0827);
  const [pinLng, setPinLng] = useState(80.2707);

  const [selectedItems, setSelectedItems] = useState<string[]>(["Sambar Rice"]);
  const [customFoodItem, setCustomFoodItem] = useState("");
  const [estimatedMeals, setEstimatedMeals] = useState("35");
  const [preparedAt, setPreparedAt] = useState("Within the last 2 hours");
  const [storageDeclaration, setStorageDeclaration] = useState(
    "Kept covered in clean stainless-steel vessels; unserved & fresh"
  );
  const [collectionWindow, setCollectionWindow] = useState("Today, within 90 minutes");
  const [notes, setNotes] = useState("");
  const [safetyConfirmed, setSafetyConfirmed] = useState(false);

  const [formError, setFormError] = useState<string | null>(null);
  const [latestReport, setLatestReport] = useState<IndividualDonationReport | null>(
    null
  );
  const [otpInput, setOtpInput] = useState("639204");

  const handleDistrictChange = (newDistrict: string) => {
    setDistrict(newDistrict);
    const match = TAMIL_NADU_DISTRICTS.find((d) => d.name === newDistrict);
    if (match) {
      setPinLat(match.lat);
      setPinLng(match.lng);
    }
  };

  const toggleDish = (dish: string) => {
    setSelectedItems((prev) =>
      prev.includes(dish) ? prev.filter((item) => item !== dish) : [...prev, dish]
    );
  };

  const handleAddCustomDish = () => {
    const trimmed = customFoodItem.trim();
    if (!trimmed) return;
    if (!selectedItems.includes(trimmed)) {
      setSelectedItems((prev) => [...prev, trimmed]);
    }
    setCustomFoodItem("");
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!contactEmailOrMobile.trim()) {
      setFormError("Please enter a private email or mobile number for coordination.");
      return;
    }
    if (!locality.trim()) {
      setFormError("Please enter your village, town, or street locality.");
      return;
    }
    if (selectedItems.length === 0) {
      setFormError("Please select or add at least one food item.");
      return;
    }
    if (!safetyConfirmed) {
      setFormError(
        "Please confirm the food-safety & unserved food declaration before submitting."
      );
      return;
    }

    const reportId = `IDR-TN-2026-${Math.floor(1000 + Math.random() * 9000)}`;
    const masked =
      contactEmailOrMobile.trim().length > 4
        ? `${contactEmailOrMobile.trim().slice(0, 3)}***${contactEmailOrMobile
            .trim()
            .slice(-3)}`
        : "Private";

    const newReport: IndividualDonationReport = {
      reportId,
      donorName: donorName.trim() || "Anonymous Family Donor",
      contactMasked: masked,
      district,
      locality: locality.trim(),
      lat: pinLat,
      lng: pinLng,
      foodItems: selectedItems,
      estimatedMeals: Math.max(1, Number(estimatedMeals) || 20),
      preparedAt,
      storageDeclaration,
      collectionWindow,
      notes: notes.trim(),
      createdAtIST: `${formatISTTimestamp()} IST`,
      emailOtpStatus: "Pending Email OTP",
    };

    addIndividualReport(newReport);
    setLatestReport(newReport);
  };

  const activeReceipt = latestReport
    ? individualReports.find((r) => r.reportId === latestReport.reportId) ?? latestReport
    : null;

  return (
    <div className="mx-auto max-w-5xl space-y-8 px-4 py-8 sm:px-6 sm:py-12">
      {/* Header */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="amber">Individual / Family Donation</Badge>
          <Badge variant="emerald">Generates Individual Donation Report ID</Badge>
        </div>
        <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
          Donate Surplus Family or Event Food
        </h1>
        <p className="max-w-3xl text-sm leading-relaxed text-slate-600 sm:text-base">
          This form creates an{" "}
          <strong className="text-slate-900">Individual Donation Report ID</strong>{" "}
          (<code className="font-mono text-xs text-emerald-800">IDR-TN-...</code>) —
          completely separate from a{" "}
          <Link href="/how-it-works" className="text-emerald-700 underline font-semibold">
            Mahal Event ID
          </Link>
          . No login required.
        </p>
      </div>

      {/* Receipt View after Submission */}
      {activeReceipt ? (
        <Card className="border-emerald-300 bg-emerald-50/40 shadow-md">
          <CardHeader>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <Badge variant="solidEmerald">
                <CheckCircle2 className="h-3.5 w-3.5" />
                Report Submitted (Mock Demo)
              </Badge>
              <span className="font-mono text-xs text-slate-600">
                {activeReceipt.createdAtIST}
              </span>
            </div>
            <CardTitle className="pt-2 text-2xl">
              Individual Donation Report ID:{" "}
              <span className="font-mono text-emerald-800">
                {activeReceipt.reportId}
              </span>
            </CardTitle>
            <CardDescription>
              Note: This is an Individual Donation Report ID (NOT a Mahal Event ID).
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-5">
            <div className="grid grid-cols-1 gap-3 rounded-xl border border-emerald-200 bg-white p-4 text-sm sm:grid-cols-2">
              <div>
                <span className="text-xs text-slate-500">Donor</span>
                <p className="font-bold text-slate-900">{activeReceipt.donorName}</p>
              </div>
              <div>
                <span className="text-xs text-slate-500">Private Contact (Masked)</span>
                <p className="font-mono font-semibold text-slate-800">
                  {activeReceipt.contactMasked}
                </p>
              </div>
              <div>
                <span className="text-xs text-slate-500">Locality &amp; Pin</span>
                <p className="font-semibold text-slate-900">
                  {activeReceipt.locality}, {activeReceipt.district}{" "}
                  <span className="font-mono text-xs text-slate-500">
                    ({activeReceipt.lat.toFixed(4)}, {activeReceipt.lng.toFixed(4)})
                  </span>
                </p>
              </div>
              <div>
                <span className="text-xs text-slate-500">
                  Estimated Meals (Donor Estimate)
                </span>
                <p className="font-bold text-emerald-800">
                  ~{activeReceipt.estimatedMeals} meals (Estimated)
                </p>
              </div>
              <div className="sm:col-span-2">
                <span className="text-xs text-slate-500">Food Items</span>
                <p className="font-medium text-slate-900">
                  {activeReceipt.foodItems.join(", ")}
                </p>
              </div>
            </div>

            {/* Email (SMTP) OTP Handover Preview */}
            <div className="rounded-xl border border-amber-200 bg-white p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 font-bold text-slate-900 text-sm">
                  <MailCheck className="h-4 w-4 text-emerald-700" />
                  Email (SMTP) OTP Handover Verification
                </div>
                <Badge
                  variant={
                    activeReceipt.emailOtpStatus === "Verified via Email OTP"
                      ? "emerald"
                      : "amber"
                  }
                >
                  {activeReceipt.emailOtpStatus}
                </Badge>
              </div>
              <p className="text-xs text-slate-600">
                Verification uses <strong>Email (SMTP) OTP</strong> only (no SMS OTP).
                When the NGO volunteer arrives, verify with your 6-digit Email OTP:
              </p>
              {activeReceipt.emailOtpStatus !== "Verified via Email OTP" && (
                <div className="flex flex-wrap items-center gap-2">
                  <Input
                    value={otpInput}
                    onChange={(e) => setOtpInput(e.target.value)}
                    aria-label="Email OTP code"
                    className="h-10 min-h-10 w-36 font-mono text-sm"
                  />
                  <Button
                    size="sm"
                    onClick={() => verifyIndividualReportOtp(activeReceipt.reportId)}
                  >
                    Simulate Email OTP Handover
                  </Button>
                </div>
              )}
            </div>

            <div className="flex flex-wrap gap-3">
              <Button
                variant="outline"
                onClick={() => {
                  setLatestReport(null);
                  setNotes("");
                }}
              >
                Submit Another Donation Report
              </Button>
              <Link href="/ngo-directory">
                <Button variant="secondary">View Nearby Approved NGOs</Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      ) : (
        /* Main Mobile-First Donation Form */
        <form onSubmit={handleSubmit} className="space-y-6" noValidate>
          {/* Privacy & Email OTP Notice */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="flex items-start gap-3 rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4 text-xs text-emerald-950">
              <Lock className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" />
              <div>
                <p className="font-bold">Privacy Notice</p>
                <p className="mt-0.5 leading-relaxed text-emerald-900/90">
                  Your mobile/email is kept strictly private and shared only with the
                  verified NGO assigned to collect your food—never published publicly.
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50/70 p-4 text-xs text-amber-950">
              <MailCheck className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
              <div>
                <p className="font-bold">Email (SMTP) OTP — No SMS OTP</p>
                <p className="mt-0.5 leading-relaxed text-amber-900/90">
                  Handover confirmation uses Email (SMTP) OTP so collections remain
                  auditable without SMS OTP fees or carrier delays.
                </p>
              </div>
            </div>
          </div>

          {formError && (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-800"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{formError}</span>
            </div>
          )}

          {/* Section 1: Donor & Location */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg">
                <MapPin className="h-5 w-5 text-emerald-700" />
                1. Donor Contact &amp; Pickup Pin
              </CardTitle>
              <CardDescription>
                Enter your Tamil Nadu locality and tap the OpenStreetMap to drop a
                pickup pin.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <label htmlFor="donor-name" className="text-xs font-bold text-slate-700">
                    Donor Name (Optional)
                  </label>
                  <Input
                    id="donor-name"
                    placeholder="Leave blank to donate anonymously"
                    value={donorName}
                    onChange={(e) => setDonorName(e.target.value)}
                  />
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="donor-contact" className="text-xs font-bold text-slate-700">
                    Email or Mobile (Private — Never Public) *
                  </label>
                  <Input
                    id="donor-contact"
                    required
                    placeholder="name@example.com or +91 98..."
                    value={contactEmailOrMobile}
                    onChange={(e) => setContactEmailOrMobile(e.target.value)}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <label htmlFor="donor-district" className="text-xs font-bold text-slate-700">
                    District (Tamil Nadu)
                  </label>
                  <select
                    id="donor-district"
                    value={district}
                    onChange={(e) => handleDistrictChange(e.target.value)}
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
                  <label htmlFor="donor-locality" className="text-xs font-bold text-slate-700">
                    Village / Town / Locality *
                  </label>
                  <Input
                    id="donor-locality"
                    required
                    placeholder="e.g., Anna Nagar West, near Temple Arch"
                    value={locality}
                    onChange={(e) => setLocality(e.target.value)}
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <span className="block text-xs font-bold text-slate-700">
                  Map Pin Selector (Tap/Click OpenStreetMap to adjust pickup pin)
                </span>
                <OsmMap
                  mode="picker"
                  selectedLat={pinLat}
                  selectedLng={pinLng}
                  onSelectLocation={(lat, lng) => {
                    setPinLat(lat);
                    setPinLng(lng);
                  }}
                  heightClassName="h-64 sm:h-72"
                />
              </div>
            </CardContent>
          </Card>

          {/* Section 2: Food Items & Quantity */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg">
                <Utensils className="h-5 w-5 text-emerald-700" />
                2. Food Items &amp; Estimated Quantity
              </CardTitle>
              <CardDescription>
                Tap common items or add custom dishes. Meal counts are marked as{" "}
                <strong>Estimated</strong> until NGO confirmation.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex flex-wrap gap-2">
                {QUICK_DISHES.map((dish) => {
                  const active = selectedItems.includes(dish);
                  return (
                    <button
                      key={dish}
                      type="button"
                      onClick={() => toggleDish(dish)}
                      className={`min-h-10 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                        active
                          ? "border-emerald-700 bg-emerald-700 text-white"
                          : "border-slate-300 bg-white text-slate-700 hover:bg-slate-100"
                      }`}
                    >
                      {active ? "✓ " : "+ "}
                      {dish}
                    </button>
                  );
                })}
              </div>

              <div className="flex gap-2">
                <Input
                  placeholder="Add another item (e.g., Puliyodarai, Pongal)"
                  value={customFoodItem}
                  onChange={(e) => setCustomFoodItem(e.target.value)}
                />
                <Button
                  type="button"
                  variant="secondary"
                  onClick={handleAddCustomDish}
                >
                  <Plus className="h-4 w-4" />
                  Add
                </Button>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <label htmlFor="est-meals" className="text-xs font-bold text-slate-700">
                    Estimated Meals / Quantity (Estimated) *
                  </label>
                  <div className="relative">
                    <Input
                      id="est-meals"
                      type="number"
                      min={1}
                      value={estimatedMeals}
                      onChange={(e) => setEstimatedMeals(e.target.value)}
                      className="pr-24"
                    />
                    <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 rounded bg-amber-100 px-2 py-0.5 text-[11px] font-bold text-amber-900">
                      Estimated
                    </span>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="prep-time" className="text-xs font-bold text-slate-700">
                    Preparation Time *
                  </label>
                  <select
                    id="prep-time"
                    value={preparedAt}
                    onChange={(e) => setPreparedAt(e.target.value)}
                    className="flex min-h-11 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600"
                  >
                    <option>Within the last 1 hour</option>
                    <option>Within the last 2 hours</option>
                    <option>2 to 4 hours ago (kept hot/chilled)</option>
                  </select>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Section 3: Safety Declaration & Collection */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg">
                <Clock className="h-5 w-5 text-emerald-700" />
                3. Storage Declaration &amp; Collection Window
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <label htmlFor="storage-decl" className="text-xs font-bold text-slate-700">
                    Storage Condition *
                  </label>
                  <select
                    id="storage-decl"
                    value={storageDeclaration}
                    onChange={(e) => setStorageDeclaration(e.target.value)}
                    className="flex min-h-11 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600"
                  >
                    <option>
                      Kept covered in clean stainless-steel vessels; unserved &amp; fresh
                    </option>
                    <option>Packed in sealed food-grade containers</option>
                    <option>Refrigerated below 5°C immediately after function</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="collection-win" className="text-xs font-bold text-slate-700">
                    Collection Availability *
                  </label>
                  <select
                    id="collection-win"
                    value={collectionWindow}
                    onChange={(e) => setCollectionWindow(e.target.value)}
                    className="flex min-h-11 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600"
                  >
                    <option>Today, within 90 minutes</option>
                    <option>Today, within 2 hours</option>
                    <option>Tonight, between 9:00 PM – 11:00 PM IST</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="additional-notes" className="text-xs font-bold text-slate-700">
                  Additional Notes (Landmark, vegetarian/non-veg, vessel return)
                </label>
                <Textarea
                  id="additional-notes"
                  placeholder="e.g., Pure vegetarian, please bring 2 large containers; gate landmark near SBI ATM."
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                />
              </div>

              <label className="flex items-start gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50/70 p-4 text-xs leading-relaxed text-slate-800 cursor-pointer">
                <input
                  type="checkbox"
                  checked={safetyConfirmed}
                  onChange={(e) => setSafetyConfirmed(e.target.checked)}
                  className="mt-0.5 h-4 w-4 rounded border-slate-300 text-emerald-700 focus:ring-emerald-600"
                />
                <span>
                  <strong>Food-Safety Declaration:</strong> I confirm this food is
                  unserved, hygienically stored, free from spoilage or plate leftovers,
                  and ready for Email (SMTP) OTP verified handover.
                </span>
              </label>

              <Button type="submit" size="lg" className="w-full">
                <ShieldCheck className="h-5 w-5" />
                Generate Individual Donation Report ID
              </Button>
            </CardContent>
          </Card>
        </form>
      )}
    </div>
  );
}
