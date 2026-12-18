"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import { CheckCircle2, LogIn, Home, ShieldCheck } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export default function LogoutPage() {
  const { session, logout } = useAuth();

  useEffect(() => {
    if (session) {
      logout();
    }
  }, [session, logout]);

  return (
    <div className="mx-auto flex max-w-xl items-center justify-center px-4 py-16 sm:px-6 sm:py-24">
      <Card className="w-full border-emerald-200 shadow-md">
        <CardContent className="space-y-6 p-6 text-center sm:p-10">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-700">
            <CheckCircle2 className="h-8 w-8" />
          </div>

          <div className="space-y-2">
            <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">
              You have been securely logged out of AYE TRUSTED
            </h1>
            <p className="text-sm leading-relaxed text-slate-600">
              Your local session and active role badge have been cleared from this
              browser. Thank you for helping rescue surplus food across Tamil Nadu.
            </p>
          </div>

          <div className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-xs text-slate-600">
            <ShieldCheck className="h-4 w-4 text-emerald-700" />
            <span>Active role state revoked • Mock session cleared</span>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:justify-center">
            <Link href="/login" className="w-full sm:w-auto">
              <Button className="w-full">
                <LogIn className="h-4 w-4" />
                Sign In Again
              </Button>
            </Link>
            <Link href="/" className="w-full sm:w-auto">
              <Button variant="outline" className="w-full">
                <Home className="h-4 w-4" />
                Return to Home
              </Button>
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
