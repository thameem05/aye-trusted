"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  Settings,
  ShieldCheck,
  Eye,
  EyeOff,
  LogIn,
  RotateCcw,
  Sliders,
  AlertCircle,
  CheckCircle2,
  UserCog,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { DEMO_USERS } from "@/lib/mock-data";
import type { MetricPreviewState } from "@/lib/types";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

export default function SettingsPage() {
  const router = useRouter();
  const {
    session,
    login,
    metricPreviewState,
    setMetricPreviewState,
  } = useAuth();

  const [adminEmail, setAdminEmail] = useState("");
  const [adminPassword, setAdminPassword] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [resetMsg, setResetMsg] = useState<string | null>(null);

  const handleAdminSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(adminEmail.trim())) {
      setError("Please enter a valid governance email address.");
      return;
    }
    if (adminPassword.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }
    login({
      ...DEMO_USERS.admin,
      email: adminEmail.trim(),
      isDemo: false,
      loggedInAt: new Date().toISOString(),
    });
    router.push("/dashboard");
  };

  const handleDemoAdminLogin = () => {
    login({
      ...DEMO_USERS.admin,
      loggedInAt: new Date().toISOString(),
    });
    router.push("/dashboard");
  };

  const handleClearDemoStorage = () => {
    try {
      Object.keys(localStorage)
        .filter((k) => k.startsWith("aye_trusted_"))
        .forEach((k) => localStorage.removeItem(k));
      setResetMsg("Local demo storage cleared. Reloading default state...");
      window.setTimeout(() => window.location.reload(), 700);
    } catch {
      setResetMsg("Could not clear local storage.");
    }
  };

  return (
    <div className="mx-auto max-w-5xl space-y-8 px-4 py-10 sm:px-6 sm:py-12">
      <div className="space-y-2 border-b border-slate-200 pb-6">
        <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-700">
          <Settings className="h-4 w-4" />
          Platform Settings
        </div>
        <h1 className="text-3xl font-extrabold tracking-tight text-slate-900">
          Application Settings &amp; Governance Access
        </h1>
        <p className="text-sm text-slate-600">
          Manage display preferences, local demo storage, profile links, and authorised
          Admin login inside Settings.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Left: General & Display Settings */}
        <div className="space-y-6 lg:col-span-6">
          <Card>
            <CardHeader>
              <div className="flex items-center gap-2">
                <Sliders className="h-5 w-5 text-emerald-700" />
                <CardTitle>Public Counter Preview Mode</CardTitle>
              </div>
              <CardDescription>
                Control how live impact counters render across the homepage and Our
                Impact pages.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="grid grid-cols-2 gap-2">
                {(
                  [
                    { id: "live", label: "Live Demo Figures" },
                    { id: "zero_events", label: "Zero Events (0)" },
                    { id: "loading", label: "Loading Skeletons" },
                    { id: "unavailable", label: "Temporarily Unavailable" },
                  ] as { id: MetricPreviewState; label: string }[]
                ).map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setMetricPreviewState(opt.id)}
                    className={`rounded-xl border px-3 py-2.5 text-xs font-bold transition-colors cursor-pointer ${
                      metricPreviewState === opt.id
                        ? "border-emerald-700 bg-emerald-700 text-white"
                        : "border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100"
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <div className="flex items-center gap-2">
                <UserCog className="h-5 w-5 text-emerald-700" />
                <CardTitle>Account &amp; Demo Data Controls</CardTitle>
              </div>
            </CardHeader>
            <CardContent className="space-y-3 text-xs">
              {session ? (
                <div className="flex items-center justify-between rounded-xl border border-emerald-200 bg-emerald-50 p-3.5">
                  <div>
                    <p className="font-bold text-slate-900">
                      Active Session: {session.roleLabel}
                    </p>
                    <p className="text-slate-600">{session.email}</p>
                  </div>
                  <Link href="/profile">
                    <Button size="sm" variant="outline">
                      Edit Profile
                    </Button>
                  </Link>
                </div>
              ) : (
                <p className="text-slate-600">
                  No active session. Sign in as Marriage Hall or NGO on{" "}
                  <Link href="/login" className="font-bold text-emerald-700 underline">
                    /login
                  </Link>
                  .
                </p>
              )}

              {resetMsg && (
                <div className="flex items-center gap-2 rounded-lg bg-emerald-50 p-2.5 font-semibold text-emerald-800">
                  <CheckCircle2 className="h-4 w-4" />
                  {resetMsg}
                </div>
              )}

              <Button
                type="button"
                variant="outline"
                onClick={handleClearDemoStorage}
                className="w-full"
              >
                <RotateCcw className="h-4 w-4" />
                Reset Local Demo Data
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* Right: Admin Login inside Settings */}
        <div className="lg:col-span-6">
          <Card className="border-slate-300 shadow-md">
            <CardHeader>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="h-5 w-5 text-emerald-700" />
                  <CardTitle>Admin Login</CardTitle>
                </div>
                <Badge variant="slate">Restricted • Inside Settings</Badge>
              </div>
              <CardDescription>
                Authorised platform administration, PaddleOCR document verification,
                organisation approvals, and live event monitoring.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {session?.role === "admin" ? (
                <div className="space-y-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-xs">
                  <p className="font-bold text-emerald-950">
                    Signed in as Admin ({session.email})
                  </p>
                  <Link href="/dashboard">
                    <Button size="sm" className="w-full">
                      Open Admin Dashboard
                    </Button>
                  </Link>
                </div>
              ) : (
                <>
                  {error && (
                    <div
                      role="alert"
                      className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2.5 text-xs font-medium text-rose-800"
                    >
                      <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                      <span>{error}</span>
                    </div>
                  )}

                  <form onSubmit={handleAdminSubmit} className="space-y-3.5" noValidate>
                    <div className="space-y-1">
                      <label
                        htmlFor="settings-admin-email"
                        className="text-xs font-bold text-slate-700"
                      >
                        Admin Email *
                      </label>
                      <Input
                        id="settings-admin-email"
                        type="email"
                        placeholder="admin@ayetrusted.org"
                        value={adminEmail}
                        onChange={(e) => setAdminEmail(e.target.value)}
                      />
                    </div>
                    <div className="space-y-1">
                      <label
                        htmlFor="settings-admin-pass"
                        className="text-xs font-bold text-slate-700"
                      >
                        Password *
                      </label>
                      <div className="relative">
                        <Input
                          id="settings-admin-pass"
                          type={showPass ? "text" : "password"}
                          placeholder="Minimum 6 characters"
                          value={adminPassword}
                          onChange={(e) => setAdminPassword(e.target.value)}
                          className="pr-11"
                        />
                        <button
                          type="button"
                          onClick={() => setShowPass((p) => !p)}
                          aria-label={showPass ? "Hide password" : "Show password"}
                          className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-1.5 text-slate-500 hover:bg-slate-100 cursor-pointer"
                        >
                          {showPass ? (
                            <EyeOff className="h-4 w-4" />
                          ) : (
                            <Eye className="h-4 w-4" />
                          )}
                        </button>
                      </div>
                    </div>
                    <Button type="submit" className="w-full">
                      <LogIn className="h-4 w-4" />
                      Sign In as Admin
                    </Button>
                  </form>

                  <div className="border-t border-slate-200 pt-3">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={handleDemoAdminLogin}
                      className="w-full"
                    >
                      <ShieldCheck className="h-4 w-4" />
                      Demo Sign In: Admin Portal
                    </Button>
                  </div>
                </>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
