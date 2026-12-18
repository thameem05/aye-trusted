"use client";

import React from "react";
import Link from "next/link";
import { AlertCircle, LogIn } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { AdminDashboard } from "@/components/dashboards/AdminDashboard";
import { MahalDashboard } from "@/components/dashboards/MahalDashboard";
import { NgoDashboard } from "@/components/dashboards/NgoDashboard";
import { VolunteerDashboard } from "@/components/dashboards/VolunteerDashboard";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export default function DashboardPage() {
  const { hydrated, session } = useAuth();

  if (!hydrated) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-12 text-sm text-slate-500">
        Loading workspace...
      </div>
    );
  }

  if (!session) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center">
        <Card>
          <CardContent className="space-y-4 p-8">
            <AlertCircle className="mx-auto h-10 w-10 text-amber-600" />
            <h1 className="text-xl font-bold text-slate-900">
              Sign In to Access Your Workspace
            </h1>
            <p className="text-sm text-slate-600">
              Select Marriage Hall (Mahal Manager), NGO / Trust, or NGO Volunteer login
              to open your workspace.
            </p>
            <Link href="/login">
              <Button>
                <LogIn className="h-4 w-4" />
                Choose Login Module
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6">
      {/* Workspace Header + Breadcrumbs + Profile Settings */}
      <div className="space-y-3 border-b border-slate-200 pb-5">
        <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs text-slate-500">
          <Link href="/" className="hover:text-emerald-700 font-medium">
            Home
          </Link>
          <span>/</span>
          <span className="font-semibold text-slate-800">{session.roleLabel} Dashboard</span>
        </nav>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant={session.role === "admin" ? "solidEmerald" : "emerald"}>
                {session.roleLabel}
              </Badge>
              <Badge variant="slate">{session.district}, Tamil Nadu</Badge>
              {session.isDemo && <Badge variant="amber">Demo Account</Badge>}
            </div>
            <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
              {session.organizationName}
            </h1>
            <p className="text-sm text-slate-600">
              Signed in as <strong>{session.name}</strong> ({session.email})
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link href="/notifications">
              <Button size="sm" variant="outline">
                Notification History
              </Button>
            </Link>
            <Link href="/profile">
              <Button size="sm" variant="secondary">
                Profile &amp; Settings
              </Button>
            </Link>
          </div>
        </div>
      </div>

      {/* Role-routed Dashboard */}
      {session.role === "admin" && <AdminDashboard />}
      {session.role === "mahal_manager" && <MahalDashboard />}
      {session.role === "ngo_trust" && <NgoDashboard />}
      {session.role === "volunteer" && <VolunteerDashboard />}
    </div>
  );
}
