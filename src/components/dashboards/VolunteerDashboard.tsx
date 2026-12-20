"use client";

import React, { useMemo, useState } from "react";
import {
  Users,
  Bell,
  Truck,
  CheckCircle2,
  MailCheck,
  MapPin,
  Clock,
  ArrowRight,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { InteractiveTabBar, type InteractiveTabItem } from "@/components/ui/InteractiveTabBar";
import { cn } from "@/lib/utils";

type VolunteerTab = "overview" | "polls" | "assignments" | "history";

export function VolunteerDashboard() {
  const {
    session,
    mahalEvents,
    pollResponses,
    ngoVolunteers,
    updatePollResponse,
    updateVolunteerActivityStatus,
  } = useAuth();

  const [tab, setTab] = useState<VolunteerTab>("overview");
  const [pollAreaMap, setPollAreaMap] = useState<Record<string, string>>({});
  const [pollRemarkMap, setPollRemarkMap] = useState<Record<string, string>>({});

  const volunteerRecord = useMemo(
    () =>
      ngoVolunteers.find((v) => v.name === session?.name) ?? ngoVolunteers[0],
    [ngoVolunteers, session?.name]
  );

  const myPolls = useMemo(
    () =>
      pollResponses.filter(
        (p) =>
          p.volunteerName === (session?.name ?? volunteerRecord?.name) ||
          p.volunteerId === volunteerRecord?.id
      ),
    [pollResponses, session?.name, volunteerRecord]
  );

  const myAssignedEvents = useMemo(
    () =>
      mahalEvents.filter((ev) =>
        ev.allocations.some(
          (a) =>
            a.volunteerHeadName === (session?.name ?? volunteerRecord?.name)
        )
      ),
    [mahalEvents, session?.name, volunteerRecord]
  );

  const activeAssignments = myAssignedEvents.filter((ev) =>
    ev.allocations.some(
      (a) =>
        a.volunteerHeadName === (session?.name ?? volunteerRecord?.name) &&
        !a.distributionAcknowledged
    )
  );

  const completedAssignments = myAssignedEvents.filter((ev) =>
    ev.allocations.some(
      (a) =>
        a.volunteerHeadName === (session?.name ?? volunteerRecord?.name) &&
        Boolean(a.distributionAcknowledged)
    )
  );

  const TABS: InteractiveTabItem<VolunteerTab>[] = [
    {
      id: "overview",
      label: "Volunteer Profile",
      icon: Users,
      description: "Your NGO-verified volunteer credentials, preferred service zone, and transport details.",
    },
    {
      id: "polls",
      label: "NGO Availability Polls",
      icon: Bell,
      count: myPolls.length,
      pulse: myPolls.length > 0,
      description: "Respond to availability checks from your NGO coordinator before pickup dispatch.",
    },
    {
      id: "assignments",
      label: "Assigned Pickups & OTP",
      icon: Truck,
      count: activeAssignments.length,
      pulse: activeAssignments.length > 0,
      description: "Track active collection assignments and read your single-use Email pickup OTP.",
    },
    {
      id: "history",
      label: "Collection & Distribution History",
      icon: CheckCircle2,
      count: completedAssignments.length,
      description: "Review completed rescue collections and verified recipient distribution logs.",
    },
  ];

  return (
    <div className="space-y-6">
      {/* Governance Boundary Notice */}
      <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4 text-xs text-emerald-950">
        <strong>NGO-Managed Volunteer Portal:</strong> Registered and verified
        exclusively by <strong>{session?.organizationName}</strong>. Volunteers cannot
        self-register independently or self-assign to events.
      </div>

      {/* Sub-tabs */}
      <InteractiveTabBar
        items={TABS}
        activeId={tab}
        onChange={setTab}
        ariaLabel="Volunteer workspace sections"
      />

      {/* 1. PROFILE & OVERVIEW */}
      {tab === "overview" && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <Card className="lg:col-span-6">
            <CardHeader>
              <div className="flex items-center gap-2">
                <Users className="h-5 w-5 text-emerald-700" />
                <CardTitle>Volunteer Profile</CardTitle>
              </div>
              <CardDescription>Managed by {session?.organizationName}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4">
                <div>
                  <span className="text-slate-500">Full Name</span>
                  <p className="font-bold text-slate-900">
                    {volunteerRecord?.name ?? session?.name}
                  </p>
                </div>
                <div>
                  <span className="text-slate-500">Volunteer ID</span>
                  <p className="font-mono font-bold text-emerald-800">
                    {volunteerRecord?.id ?? session?.id}
                  </p>
                </div>
                <div>
                  <span className="text-slate-500">Associated NGO</span>
                  <p className="font-bold text-slate-900">{session?.organizationName}</p>
                </div>
                <div>
                  <span className="text-slate-500">Identity Check</span>
                  <Badge variant="emerald">
                    {volunteerRecord?.identityCheckStatus ?? "Verified by NGO"}
                  </Badge>
                </div>
                <div>
                  <span className="text-slate-500">Preferred Areas</span>
                  <p className="font-medium text-slate-800">
                    {volunteerRecord?.preferredAreas ?? session?.district}
                  </p>
                </div>
                <div>
                  <span className="text-slate-500">Vehicle / Gear</span>
                  <p className="font-medium text-slate-800">
                    {volunteerRecord?.vehicle ?? "Thermal Carrier"}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 lg:col-span-6">
            <button
              type="button"
              onClick={() => setTab("polls")}
              className="group text-left rounded-2xl border border-slate-200/85 bg-white/95 p-5 shadow-xs transition-all hover:-translate-y-0.5 hover:border-emerald-300 hover:shadow-md cursor-pointer"
            >
              <div className="flex items-center justify-between">
                <p className="text-xs font-bold uppercase text-slate-500">
                  Availability Polls
                </p>
                <ArrowRight className="h-3.5 w-3.5 text-slate-300 group-hover:text-emerald-700" />
              </div>
              <p className="mt-1.5 tabular-nums text-3xl font-extrabold text-amber-600">
                {myPolls.length}
              </p>
              <p className="mt-1 text-[11px] text-slate-500">From your NGO</p>
            </button>
            <button
              type="button"
              onClick={() => setTab("assignments")}
              className="group text-left rounded-2xl border border-slate-200/85 bg-white/95 p-5 shadow-xs transition-all hover:-translate-y-0.5 hover:border-emerald-300 hover:shadow-md cursor-pointer"
            >
              <div className="flex items-center justify-between">
                <p className="text-xs font-bold uppercase text-slate-500">
                  Active Assignments
                </p>
                <ArrowRight className="h-3.5 w-3.5 text-slate-300 group-hover:text-emerald-700" />
              </div>
              <p className="mt-1.5 tabular-nums text-3xl font-extrabold text-emerald-700">
                {activeAssignments.length}
              </p>
              <p className="mt-1 text-[11px] text-slate-500">Ready for pickup</p>
            </button>
            <button
              type="button"
              onClick={() => setTab("history")}
              className="group text-left rounded-2xl border border-slate-200/85 bg-white/95 p-5 shadow-xs transition-all hover:-translate-y-0.5 hover:border-emerald-300 hover:shadow-md cursor-pointer"
            >
              <div className="flex items-center justify-between">
                <p className="text-xs font-bold uppercase text-slate-500">
                  Completed Runs
                </p>
                <ArrowRight className="h-3.5 w-3.5 text-slate-300 group-hover:text-emerald-700" />
              </div>
              <p className="mt-1.5 tabular-nums text-3xl font-extrabold text-slate-900">
                {completedAssignments.length}
              </p>
              <p className="mt-1 text-[11px] text-slate-500">Distributions logged</p>
            </button>
          </div>
        </div>
      )}

      {/* 2. AVAILABILITY POLLS */}
      {tab === "polls" && (
        <div className="space-y-4">
          {myPolls.length === 0 ? (
            <Card>
              <CardContent className="py-10 text-center text-sm text-slate-500">
                <Bell className="mx-auto mb-2 h-8 w-8 text-slate-400" />
                No NGO availability polls received right now.
              </CardContent>
            </Card>
          ) : (
            myPolls.map((poll) => (
              <Card key={poll.pollId}>
                <CardContent className="p-5 space-y-4">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs font-bold text-emerald-800">
                          {poll.eventRef}
                        </span>
                        <Badge
                          variant={
                            poll.availability === "Available"
                              ? "emerald"
                              : poll.availability === "Not Available"
                              ? "rose"
                              : "amber"
                          }
                        >
                          {poll.availability}
                        </Badge>
                      </div>
                      <h3 className="text-base font-bold text-slate-900">
                        {poll.eventTitle}
                      </h3>
                      <p className="text-xs text-slate-600">
                        <MapPin className="inline h-3.5 w-3.5 mr-1 text-emerald-700" />
                        {poll.location} • Date: {poll.eventDate}
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <Input
                      placeholder="Available service area (e.g., KK Nagar)"
                      value={pollAreaMap[poll.pollId] ?? poll.serviceArea}
                      onChange={(e) =>
                        setPollAreaMap((prev) => ({
                          ...prev,
                          [poll.pollId]: e.target.value,
                        }))
                      }
                      className="text-xs"
                    />
                    <Input
                      placeholder="Optional remarks / expected response time"
                      value={pollRemarkMap[poll.pollId] ?? poll.note ?? ""}
                      onChange={(e) =>
                        setPollRemarkMap((prev) => ({
                          ...prev,
                          [poll.pollId]: e.target.value,
                        }))
                      }
                      className="text-xs"
                    />
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <Button
                      size="sm"
                      onClick={() =>
                        updatePollResponse(
                          poll.pollId,
                          "Available",
                          pollRemarkMap[poll.pollId] ?? poll.note,
                          pollAreaMap[poll.pollId] ?? poll.serviceArea
                        )
                      }
                    >
                      <CheckCircle2 className="h-4 w-4" />
                      Respond Available
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() =>
                        updatePollResponse(
                          poll.pollId,
                          "Not Available",
                          pollRemarkMap[poll.pollId] ?? poll.note,
                          pollAreaMap[poll.pollId] ?? poll.serviceArea
                        )
                      }
                    >
                      Respond Unavailable
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </div>
      )}

      {/* 3. ASSIGNED PICKUPS, EMAIL OTP INBOX & ACTIVITY STATUSES */}
      {tab === "assignments" && (
        <div className="space-y-4">
          {activeAssignments.length === 0 ? (
            <Card>
              <CardContent className="py-10 text-center text-sm text-slate-500">
                <Truck className="mx-auto mb-2 h-8 w-8 text-slate-400" />
                No active pickup assignments right now.
              </CardContent>
            </Card>
          ) : (
            activeAssignments.map((ev) =>
              ev.allocations
                .filter(
                  (a) =>
                    a.volunteerHeadName ===
                      (session?.name ?? volunteerRecord?.name) &&
                    !a.distributionAcknowledged
                )
                .map((alloc) => (
                  <Card key={alloc.allocationId}>
                    <CardContent className="p-5 space-y-4">
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div>
                          <span className="font-mono text-xs font-bold text-emerald-800">
                            {ev.eventId ?? ev.surplusReportId ?? ev.id}
                          </span>
                          <h3 className="text-base font-bold text-slate-900">
                            {ev.eventTitle}
                          </h3>
                          <p className="text-xs text-slate-600">
                            {ev.mahalName}, {ev.district} • ETA:{" "}
                            {alloc.expectedArrivalTime} • Allocated:{" "}
                            {alloc.allocatedQuantity} meals
                          </p>
                        </div>
                        <Badge variant="amber">
                          {alloc.volunteerActivityStatus ?? "Assignment received"}
                        </Badge>
                      </div>

                      {/* Leader Email OTP Inbox */}
                      <div className="rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-xs">
                        <div className="flex items-center gap-2 font-bold text-amber-950">
                          <MailCheck className="h-4 w-4 text-amber-700" />
                          Volunteer Leader Email OTP Inbox
                        </div>
                        {alloc.otpInitiated && alloc.otpPlainForLeaderInbox ? (
                          <p className="mt-1 text-amber-900">
                            Your single-use pickup OTP (sent to{" "}
                            <code className="font-mono">{alloc.volunteerHeadEmail}</code>
                            ):{" "}
                            <span className="ml-1 rounded bg-white px-2 py-0.5 font-mono text-sm font-extrabold text-emerald-800 border border-amber-300">
                              {alloc.otpPlainForLeaderInbox}
                            </span>{" "}
                            — Share this code with the Mahal Manager on arrival.
                          </p>
                        ) : (
                          <p className="mt-1 text-amber-900/90">
                            OTP not initiated yet. When you arrive at {ev.mahalName},
                            ask the Mahal Manager to click &ldquo;Generate / Send Email
                            OTP&rdquo;.
                          </p>
                        )}
                      </div>

                      {/* Authorized Volunteer Activity Status Controls */}
                      <div className="space-y-2">
                        <p className="text-xs font-bold text-slate-700">
                          Update Authorised Activity Status:
                        </p>
                        <div className="flex flex-wrap gap-2">
                          {(
                            [
                              "Assignment received",
                              "Collection started",
                              "Food collected",
                            ] as const
                          ).map((st) => (
                            <Button
                              key={st}
                              size="sm"
                              variant={
                                alloc.volunteerActivityStatus === st
                                  ? "default"
                                  : "outline"
                              }
                              onClick={() =>
                                updateVolunteerActivityStatus(
                                  ev.id,
                                  alloc.allocationId,
                                  st
                                )
                              }
                            >
                              {st}
                            </Button>
                          ))}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))
            )
          )}
        </div>
      )}

      {/* 4. COLLECTION & DISTRIBUTION HISTORY */}
      {tab === "history" && (
        <div className="space-y-3">
          {completedAssignments.length === 0 ? (
            <Card>
              <CardContent className="py-10 text-center text-sm text-slate-500">
                <Clock className="mx-auto mb-2 h-8 w-8 text-slate-400" />
                No completed distribution runs yet.
              </CardContent>
            </Card>
          ) : (
            completedAssignments.map((ev) =>
              ev.allocations
                .filter(
                  (a) =>
                    a.volunteerHeadName ===
                      (session?.name ?? volunteerRecord?.name) &&
                    a.distributionAcknowledged
                )
                .map((alloc) => (
                  <Card key={alloc.allocationId}>
                    <CardContent className="p-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between text-xs">
                      <div>
                        <p className="font-bold text-slate-900 text-sm">
                          {ev.eventTitle} ({ev.eventId ?? ev.surplusReportId})
                        </p>
                        <p className="text-slate-600">
                          {ev.mahalName} → {alloc.distributionDestination} •{" "}
                          {alloc.handedOverQuantity ?? alloc.allocatedQuantity} meals
                        </p>
                      </div>
                      <Badge variant="emerald">Distribution completed</Badge>
                    </CardContent>
                  </Card>
                ))
            )
          )}
        </div>
      )}
    </div>
  );
}
