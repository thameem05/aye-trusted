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
  HelpCircle,
  KeyRound,
  CheckCircle2,
  MailCheck,
  Home,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { DEMO_USERS, TAMIL_NADU_DISTRICTS } from "@/lib/mock-data";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

type PublicLoginRole = "mahal_manager" | "ngo_trust" | "volunteer";

function LoginFormContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { login, signedAgreement } = useAuth();

  const [role, setRole] = useState<PublicLoginRole>("mahal_manager");
  const [mode, setMode] = useState<"signin" | "signup" | "forgot">("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const [fullName, setFullName] = useState("");
  const [orgName, setOrgName] = useState("");
  const [district, setDistrict] = useState("Madurai");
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
        if (paramRole === "volunteer") setMode("signin");
      }
    }, 0);
    return () => window.clearTimeout(timer);
  }, [searchParams]);

  const redirectAfterLogin = (selectedRole: PublicLoginRole) => {
    if (selectedRole === "mahal_manager") {
      router.push(signedAgreement ? "/dashboard" : "/agreement");
    } else {
      router.push("/dashboard");
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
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
    if (
      mode === "signup" &&
      role !== "volunteer" &&
      (!fullName.trim() || !orgName.trim())
    ) {
      setError("Please enter your name and organisation / Marriage Hall name.");
      return;
    }

    const baseDemo = DEMO_USERS[role];
    login({
      id:
        mode === "signup" && role !== "volunteer"
          ? `${role === "mahal_manager" ? "MGR" : "NGO"}-TN-${Math.floor(1000 + Math.random() * 9000)}`
          : baseDemo.id,
      role,
      roleLabel: baseDemo.roleLabel,
      name: mode === "signup" && role !== "volunteer" ? fullName.trim() : baseDemo.name,
      email: trimmedEmail,
      organizationId: baseDemo.organizationId,
      organizationName:
        mode === "signup" && role !== "volunteer"
          ? orgName.trim()
          : baseDemo.organizationName,
      district: mode === "signup" && role !== "volunteer" ? district : baseDemo.district,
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
    <div className="mx-auto max-w-6xl space-y-8 px-4 py-10 sm:px-6 sm:py-12">
      {/* Step 1: Who Are You? Role Prompt (NO Admin shown publicly) */}
      <div className="rounded-2xl border border-emerald-200 bg-gradient-to-r from-emerald-950 via-emerald-900 to-emerald-800 p-6 text-white shadow-sm">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-amber-300">
            <HelpCircle className="h-4 w-4" />
            Who Are You? Partner Login
          </div>
          <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
            Sign In as Mahal, NGO, or NGO Volunteer
          </h1>
          <p className="text-xs text-emerald-100/90 sm:text-sm">
            Donating surplus food from a home or family function? No login required—go
            straight to{" "}
            <Link href="/donate-food" className="font-bold text-amber-300 underline">
              Individual Food Donations
            </Link>
            .
          </p>
        </div>
      </div>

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
                        if (tabItem.id === "volunteer") setMode("signin");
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
                          : "Create a demo partner profile"}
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
                    {mode === "signup" && role !== "volunteer" && (
                      <>
                        <div className="space-y-1.5">
                          <label
                            htmlFor="login-fullname"
                            className="text-xs font-bold text-slate-700"
                          >
                            Coordinator Full Name *
                          </label>
                          <Input
                            id="login-fullname"
                            placeholder="e.g., Karthikeyan Sundaram"
                            value={fullName}
                            onChange={(e) => setFullName(e.target.value)}
                          />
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
                              placeholder={
                                role === "mahal_manager"
                                  ? "Sri Karpagam Mandapam"
                                  : "Annadhanam Karunai Trust"
                              }
                              value={orgName}
                              onChange={(e) => setOrgName(e.target.value)}
                            />
                          </div>
                          <div className="space-y-1.5">
                            <label
                              htmlFor="login-district"
                              className="text-xs font-bold text-slate-700"
                            >
                              District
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
                        <button
                          type="button"
                          onClick={() => setMode("forgot")}
                          className="text-xs font-semibold text-emerald-700 hover:underline cursor-pointer"
                        >
                          Forgot Password?
                        </button>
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

                    <Button type="submit" className="w-full" size="lg">
                      <LogIn className="h-4 w-4" />
                      Sign In as {DEMO_USERS[role].roleLabel}
                    </Button>
                  </form>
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
