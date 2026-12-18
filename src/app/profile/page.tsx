"use client";

import React, { useState } from "react";
import Link from "next/link";
import { UserCog, CheckCircle2, ArrowLeft, LogIn } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { TAMIL_NADU_DISTRICTS } from "@/lib/mock-data";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

export default function ProfilePage() {
  const { hydrated, session, updateProfile } = useAuth();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [district, setDistrict] = useState("");
  const [saved, setSaved] = useState(false);

  if (!hydrated) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-12 text-sm text-slate-500">
        Loading profile...
      </div>
    );
  }

  if (!session) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center">
        <Card>
          <CardContent className="space-y-4 p-8">
            <UserCog className="mx-auto h-10 w-10 text-emerald-700" />
            <h1 className="text-xl font-bold text-slate-900">
              Sign in to manage Profile &amp; Account Settings
            </h1>
            <Link href="/login">
              <Button>
                <LogIn className="h-4 w-4" />
                Go to Login
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateProfile({
      name: name.trim() || session.name,
      email: email.trim() || session.email,
      district: district || session.district,
    });
    setSaved(true);
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6 px-4 py-10 sm:px-6">
      <div className="flex items-center justify-between">
        <div>
          <Badge variant="emerald">{session.roleLabel}</Badge>
          <h1 className="mt-2 text-2xl font-extrabold text-slate-900">
            Profile &amp; Account Settings
          </h1>
        </div>
        <Link href="/dashboard">
          <Button size="sm" variant="outline">
            <ArrowLeft className="h-4 w-4" />
            Back to Dashboard
          </Button>
        </Link>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Authorised Account Details</CardTitle>
          <CardDescription>
            Organisation: {session.organizationName} ({session.organizationId})
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSave} className="space-y-4">
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-700">Full Name</label>
              <Input
                placeholder={session.name}
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  setSaved(false);
                }}
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-700">
                Email Address (SMTP OTP Channel)
              </label>
              <Input
                type="email"
                placeholder={session.email}
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  setSaved(false);
                }}
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-700">District</label>
              <select
                value={district || session.district}
                onChange={(e) => {
                  setDistrict(e.target.value);
                  setSaved(false);
                }}
                className="flex min-h-11 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm"
              >
                {TAMIL_NADU_DISTRICTS.map((d) => (
                  <option key={d.name} value={d.name}>
                    {d.name}
                  </option>
                ))}
              </select>
            </div>
            {saved && (
              <div className="flex items-center gap-2 text-xs font-bold text-emerald-700">
                <CheckCircle2 className="h-4 w-4" />
                Account settings updated.
              </div>
            )}
            <Button type="submit">Save Profile Changes</Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
