"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  HeartHandshake,
  Users,
  Bell,
  CheckCircle2,
  XCircle,
  AlertCircle,
  MailCheck,
  UserPlus,
  PenTool,
  FileCheck2,
  Truck,
  ClipboardList,
  ShieldCheck,
  Eye,
  EyeOff,
  Award,
  LayoutDashboard,
  Clock,
  ArrowRight,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { InteractiveTabBar, type InteractiveTabItem } from "@/components/ui/InteractiveTabBar";
import { cn } from "@/lib/utils";

type NgoTab =
  | "overview"
  | "pre_alerts"
  | "food_alerts"
  | "volunteer_roster"
  | "volunteer_polling"
  | "allocation"
  | "collection"
  | "distribution"
  | "agreement";

export function NgoDashboard() {
  const {
    session,
    ngoSignedAgreement,
    ngos,
    mahalEvents,
    ngoVolunteers,
    pollResponses,
    addNgoVolunteer,
    toggleVolunteerStatus,
    sendAvailabilityPoll,
    updatePollResponse,
    acceptAndAssignNgo,
    recordInspectionAndDistribution,
    toggleCurrentNgoPublicConsent,
  } = useAuth();

  const [tab, setTab] = useState<NgoTab>("overview");

  // Volunteer form
  const [volName, setVolName] = useState("");
  const [volContact, setVolContact] = useState("");
  const [volEmail, setVolEmail] = useState("");
  const [volArea, setVolArea] = useState("");
  const [volVehicle, setVolVehicle] = useState("");
  const [volIdStatus, setVolIdStatus] = useState<"Verified by NGO" | "Pending Check">(
    "Verified by NGO"
  );
  const [volEmerContact, setVolEmerContact] = useState("");

  // Allocation form state
  const [assignMap, setAssignMap] = useState<
    Record<
      string,
      {
        ngoContact: string;
        allocatedQuantity: string;
        volunteerHeadName: string;
        volunteerHeadEmail: string;
        volunteerHeadMobile: string;
        teamCount: string;
        arrivalTime: string;
      }
    >
  >({});

  // Inspection / distribution state
  const [inspectMap, setInspectMap] = useState<
    Record<
      string,
      { outcome: "Suitable (Accepted)" | "Refused (Unsuitable)"; note: string; dest: string }
    >
  >({});

  const currentNgo = useMemo(
    () =>
      ngos.find((n) => n.id === session?.organizationId) ??
      ngos.find((n) => n.id === "NGO-MDU-002") ??
      ngos[1],
    [ngos, session]
  );

  // Pre-food readiness alerts (advance indication ONLY — separate from actual surplus)
  const preFoodAlerts = useMemo(
    () =>
      mahalEvents.filter(
        (ev) => ev.eventId && ev.preAlertStatus === "Sent" && ev.surplusStatus === "Pending"
      ),
    [mahalEvents]
  );

  // Surplus reports that have food available and are not yet fully collected
  const availableReports = useMemo(
    () =>
      mahalEvents.filter(
        (ev) =>
          ev.surplusStatus === "Available" ||
          ev.status === "Collection Request Published"
      ),
    [mahalEvents]
  );

  // Reports this NGO has already accepted/assigned
  const myAllocations = useMemo(
    () =>
      mahalEvents.filter((ev) =>
        ev.allocations.some((a) => a.ngoId === currentNgo?.id || a.ngoName === session?.organizationName)
      ),
    [mahalEvents, currentNgo, session]
  );

  // Allocations pending OTP or collection
  const pendingCollection = useMemo(
    () =>
      myAllocations.filter((ev) =>
        ev.allocations.some(
          (a) =>
            (a.ngoId === currentNgo?.id || a.ngoName === session?.organizationName) &&
            !a.otpVerified
        )
      ),
    [myAllocations, currentNgo, session]
  );

  // Allocations with OTP verified but distribution not acknowledged
  const pendingDistribution = useMemo(
    () =>
      myAllocations.filter((ev) =>
        ev.allocations.some(
          (a) =>
            (a.ngoId === currentNgo?.id || a.ngoName === session?.organizationName) &&
            a.otpVerified &&
            !a.distributionAcknowledged
        )
      ),
    [myAllocations, currentNgo, session]
  );

  const activeVolunteers = ngoVolunteers.filter((v) => v.status === "Active");

  const TABS: InteractiveTabItem<NgoTab>[] = [
    {
      id: "overview",
      label: "Overview",
      icon: LayoutDashboard,
      description: "Organization status, active volunteers, incoming alerts, and public directory toggle.",
    },
    {
      id: "pre_alerts",
      label: "Pre-Food Alerts",
      icon: Clock,
      count: preFoodAlerts.length,
      pulse: preFoodAlerts.length > 0,
      description: "Preliminary 30-min notices from Mahals before service concludes (prepare team readiness).",
    },
    {
      id: "food_alerts",
      label: "Actual Surplus Alerts",
      icon: Bell,
      count: availableReports.length,
      pulse: availableReports.length > 0,
      description: "Confirmed available surplus reports from Mahals ready for NGO review.",
    },
    {
      id: "volunteer_roster",
      label: "Volunteer Roster",
      icon: Users,
      count: activeVolunteers.length,
      description: "Onboard, verify identity checks, and manage active volunteers within your NGO.",
    },
    {
      id: "volunteer_polling",
      label: "Availability Polling",
      icon: ClipboardList,
      description: "Poll volunteers on availability, preferred areas, and transport before accepting food.",
    },
    {
      id: "allocation",
      label: "Allocation & Assignment",
      icon: Truck,
      description: "Accept partial or full meal quantities and assign a Volunteer Head & arrival ETA.",
    },
    {
      id: "collection",
      label: "Collection Tracking",
      icon: MailCheck,
      count: pendingCollection.length,
      pulse: pendingCollection.length > 0,
      description: "Monitor pickup progress and Email OTP confirmation with the Mahal Manager.",
    },
    {
      id: "distribution",
      label: "Distribution",
      icon: CheckCircle2,
      count: pendingDistribution.length,
      pulse: pendingDistribution.length > 0,
      description: "Record food inspection outcomes, handed-over quantities, and recipient acknowledgements.",
    },
    {
      id: "agreement",
      label: "NGO Agreement",
      icon: FileCheck2,
      description: "View your signed NGO Participation Agreement or update digital authorization.",
    },
  ];

  const handleAddVolunteer = (e: React.FormEvent) => {
    e.preventDefault();
    if (!volName.trim()) return;
    addNgoVolunteer({
      id: `VOL-${session?.organizationId ?? "MDU"}-${Math.floor(10 + Math.random() * 89)}`,
      ngoId: session?.organizationId ?? "NGO-MDU-002",
      name: volName.trim(),
      contact: volContact.trim() || "+91 00000 00000",
      email: volEmail.trim() || `vol${Math.floor(100 + Math.random() * 900)}@ngo.org`,
      identityCheckStatus: volIdStatus,
      preferredAreas: volArea.trim() || (session?.district ?? "Madurai"),
      vehicle: volVehicle.trim() || "Two-Wheeler + Thermal Box",
      emergencyContact: volEmerContact.trim() || "+91 00000 00001",
      status: "Active",
    });
    setVolName("");
    setVolContact("");
    setVolEmail("");
    setVolArea("");
    setVolVehicle("");
    setVolEmerContact("");
  };

  const handleAssign = (recordId: string) => {
    const f = assignMap[recordId];
    if (!f?.volunteerHeadName.trim()) return;
    acceptAndAssignNgo(recordId, {
      ngoId: session?.organizationId ?? "NGO-MDU-002",
      ngoName: session?.organizationName ?? "Annadhanam Karunai Trust",
      ngoContact: f.ngoContact.trim() || (currentNgo?.emailMask ?? "ngo@example.org"),
      allocatedQuantity: Number(f.allocatedQuantity) || 50,
      volunteerHeadName: f.volunteerHeadName.trim(),
      volunteerHeadEmail: f.volunteerHeadEmail.trim() || "vol@ngo.org",
      volunteerHeadMobile: f.volunteerHeadMobile.trim() || "+91 00000 00000",
      teamMemberCount: Number(f.teamCount) || 2,
      expectedArrivalTime: f.arrivalTime.trim() || "Within 30 mins",
    });
    setAssignMap((prev) => {
      const next = { ...prev };
      delete next[recordId];
      return next;
    });
  };

  return (
    <div className="space-y-6">
      {/* NGO Agreement Status Banner */}
      <Card
        className={
          ngoSignedAgreement
            ? "border-emerald-200 bg-emerald-50/40"
            : "border-amber-300 bg-amber-50/60"
        }
      >
        <CardContent className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            {ngoSignedAgreement ? (
              <CheckCircle2 className="mt-0.5 h-6 w-6 shrink-0 text-emerald-700" />
            ) : (
              <AlertCircle className="mt-0.5 h-6 w-6 shrink-0 text-amber-700" />
            )}
            <div className="space-y-1 text-sm">
              <p className="font-bold text-slate-900">
                NGO Platform Agreement:{" "}
                {ngoSignedAgreement ? "Signed & Active" : "Signature Required"}
              </p>
              <p className="text-xs text-slate-600">
                {ngoSignedAgreement
                  ? `${ngoSignedAgreement.agreementId} (${ngoSignedAgreement.version}) signed on ${ngoSignedAgreement.signedAtIST}.`
                  : "Complete your NGO Digital Agreement at /agreement before accepting food allocations."}
              </p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link href="/agreement?scope=ngo_trust">
              <Button size="sm" variant={ngoSignedAgreement ? "outline" : "default"}>
                <FileCheck2 className="h-4 w-4" />
                {ngoSignedAgreement ? "View Agreement" : "Sign NGO Agreement"}
              </Button>
            </Link>
            {currentNgo && (
              <Button
                size="sm"
                variant="secondary"
                onClick={() => toggleCurrentNgoPublicConsent(currentNgo.id)}
              >
                {currentNgo.publicListingConsent ? (
                  <>
                    <EyeOff className="h-4 w-4" /> Hide Public Listing
                  </>
                ) : (
                  <>
                    <Eye className="h-4 w-4" /> Enable Public Listing
                  </>
                )}
              </Button>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Tab Navigation */}
      <InteractiveTabBar
        items={TABS}
        activeId={tab}
        onChange={setTab}
        ariaLabel="NGO workspace sections"
      />

      {/* ───────────────── OVERVIEW ───────────────── */}
      {tab === "overview" && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                label: "Total Volunteers",
                value: ngoVolunteers.length,
                valueColor: "text-emerald-700",
                note: `${activeVolunteers.length} active`,
                targetTab: "volunteer_roster" as NgoTab,
              },
              {
                label: "Incoming Alerts",
                value: availableReports.length,
                valueColor: "text-amber-600",
                note: "Awaiting NGO response",
                targetTab: "food_alerts" as NgoTab,
              },
              {
                label: "Pending Collection",
                value: pendingCollection.length,
                valueColor: "text-slate-900",
                note: "OTP not yet verified",
                targetTab: "collection" as NgoTab,
              },
              {
                label: "Pending Distribution",
                value: pendingDistribution.length,
                valueColor: "text-slate-900",
                note: "OTP verified, awaiting dispatch",
                targetTab: "distribution" as NgoTab,
              },
            ].map((kpi) => (
              <button
                key={kpi.label}
                type="button"
                onClick={() => setTab(kpi.targetTab)}
                className="group text-left rounded-2xl border border-slate-200/85 bg-white/95 p-5 shadow-xs transition-all hover:-translate-y-0.5 hover:border-emerald-300 hover:shadow-md cursor-pointer active:scale-[0.99]"
              >
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs font-bold uppercase text-slate-500">{kpi.label}</p>
                  <ArrowRight className="h-3.5 w-3.5 text-slate-300 transition-all group-hover:translate-x-0.5 group-hover:text-emerald-700" />
                </div>
                <p className={cn("mt-1.5 tabular-nums text-3xl font-extrabold", kpi.valueColor)}>
                  {kpi.value}
                </p>
                <p className="mt-1 text-[11px] text-slate-500">{kpi.note}</p>
              </button>
            ))}
          </div>

          {/* NGO Profile Card */}
          {currentNgo && (
            <Card>
              <CardHeader>
                <div className="flex items-center gap-2">
                  <HeartHandshake className="h-5 w-5 text-emerald-700" />
                  <CardTitle>NGO Profile</CardTitle>
                </div>
              </CardHeader>
              <CardContent className="grid grid-cols-1 gap-4 text-sm sm:grid-cols-2 lg:grid-cols-3">
                <div className="space-y-0.5">
                  <p className="text-xs text-slate-500">Organisation</p>
                  <p className="font-bold text-slate-900">{currentNgo.name}</p>
                  <p className="text-xs text-slate-600">{currentNgo.registrationType}</p>
                </div>
                <div className="space-y-0.5">
                  <p className="text-xs text-slate-500">District & Town</p>
                  <p className="font-semibold text-slate-900">
                    {currentNgo.district} — {currentNgo.town}
                  </p>
                </div>
                <div className="space-y-0.5">
                  <p className="text-xs text-slate-500">Capacity & Response</p>
                  <p className="font-semibold text-slate-900">
                    ~{currentNgo.capacityMealsPerDay} meals/day
                  </p>
                  <p className="text-xs text-slate-600">
                    Response window: {currentNgo.responseWindow}
                  </p>
                </div>
                <div className="space-y-0.5">
                  <p className="text-xs text-slate-500">Status</p>
                  <div className="flex flex-wrap gap-1.5">
                    <Badge variant={currentNgo.approved ? "emerald" : "amber"}>
                      {currentNgo.status}
                    </Badge>
                    <Badge variant={currentNgo.publicListingConsent ? "slate" : "rose"}>
                      {currentNgo.publicListingConsent ? "Publicly Listed" : "Private"}
                    </Badge>
                    <Badge variant={currentNgo.ngoAgreementSigned ? "solidEmerald" : "amber"}>
                      {currentNgo.ngoAgreementSigned ? "Agreement Signed" : "Unsigned"}
                    </Badge>
                  </div>
                </div>
                <div className="space-y-0.5">
                  <p className="text-xs text-slate-500">Trust Score</p>
                  <p className="text-2xl font-extrabold text-emerald-700">
                    {currentNgo.trustScore}/100
                  </p>
                </div>
                {currentNgo.recognitions.length > 0 && (
                  <div className="space-y-1">
                    <p className="text-xs text-slate-500">Recognitions</p>
                    <div className="flex flex-wrap gap-1.5">
                      {currentNgo.recognitions.map((r) => (
                        <Badge key={r} variant="amber" className="text-[10px]">
                          <Award className="h-3 w-3" />
                          {r}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          )}
        </div>
      )}

      {/* ───────────────── PRE-FOOD ALERTS (SEPARATE FROM ACTUAL SURPLUS) ───────────────── */}
      {tab === "pre_alerts" && (
        <div className="space-y-4">
          <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-950">
            <strong>Advance Readiness Notice Only:</strong> Pre-food alerts sent 30+
            minutes before event closure indicate an event is concluding—surplus food is{" "}
            <strong>not yet confirmed</strong>. Poll volunteer availability, then wait for
            the actual surplus report before assigning.
          </div>
          {preFoodAlerts.length === 0 ? (
            <Card>
              <CardContent className="py-10 text-center text-sm text-slate-500">
                No pre-food readiness alerts active right now.
              </CardContent>
            </Card>
          ) : (
            preFoodAlerts.map((ev) => (
              <Card key={ev.id}>
                <CardContent className="p-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div className="space-y-1 text-xs">
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-bold text-emerald-800">
                        {ev.eventId}
                      </span>
                      <Badge variant="amber">Pre-Food Alert Sent (Surplus Unconfirmed)</Badge>
                    </div>
                    <p className="text-sm font-bold text-slate-900">{ev.eventTitle}</p>
                    <p className="text-slate-600">
                      {ev.mahalName}, {ev.district} • Expected closing:{" "}
                      {ev.expectedClosingTime} IST
                    </p>
                  </div>
                  <Button
                    size="sm"
                    onClick={() => {
                      sendAvailabilityPoll(
                        ev.eventId ?? ev.id,
                        ev.eventTitle,
                        ev.eventDate,
                        `${ev.mahalName}, ${ev.district}`
                      );
                      setTab("volunteer_polling");
                    }}
                  >
                    <Bell className="h-4 w-4" />
                    Poll Volunteers
                  </Button>
                </CardContent>
              </Card>
            ))
          )}
        </div>
      )}

      {/* ───────────────── FOOD ALERTS ───────────────── */}
      {tab === "food_alerts" && (
        <div className="space-y-4">
          <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-950">
            <strong>Important:</strong> These are Actual Surplus Food Availability
            reports — separate from pre-event alerts. Accept only after confirming your
            NGO can dispatch a volunteer team to collect within the stated collection
            window.
          </div>

          {availableReports.length === 0 && (
            <Card>
              <CardContent className="py-10 text-center text-sm text-slate-500">
                <Bell className="mx-auto mb-2 h-8 w-8 text-slate-400" />
                No surplus food reports available right now. Check back after a Mahal
                Manager publishes a collection request.
              </CardContent>
            </Card>
          )}

          {availableReports.map((ev) => {
            const f = assignMap[ev.id] ?? {
              ngoContact: "",
              allocatedQuantity: String(ev.estimatedMeals),
              volunteerHeadName: "",
              volunteerHeadEmail: "",
              volunteerHeadMobile: "",
              teamCount: "2",
              arrivalTime: "",
            };
            const alreadyAccepted = ev.allocations.some(
              (a) =>
                a.ngoId === currentNgo?.id ||
                a.ngoName === session?.organizationName
            );
            const isFormOpen = assignMap[ev.id] !== undefined;

            return (
              <Card key={ev.id}>
                <CardContent className="p-5 space-y-4">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-xs font-bold text-emerald-800">
                          {ev.eventId ?? ev.surplusReportId ?? ev.id}
                        </span>
                        <Badge variant={ev.status === "Closed" ? "emerald" : "amber"}>
                          {ev.status}
                        </Badge>
                      </div>
                      <h3 className="text-base font-bold text-slate-900">
                        {ev.eventTitle}
                      </h3>
                      <p className="text-xs text-slate-600">
                        {ev.mahalName} • {ev.district} • {ev.eventDate}
                      </p>
                    </div>
                    <div className="text-right text-xs space-y-1">
                      <p className="font-bold text-emerald-800">
                        ~{ev.estimatedMeals} meals (Estimated)
                      </p>
                      {ev.collectionDeadline && (
                        <p className="text-slate-500">
                          Collection deadline: {ev.collectionDeadline}
                        </p>
                      )}
                    </div>
                  </div>

                  {ev.foodItems && (
                    <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs space-y-1">
                      <p>
                        <strong>Food Items:</strong> {ev.foodItems}
                      </p>
                      {ev.storageCondition && (
                        <p>
                          <strong>Storage:</strong> {ev.storageCondition}
                        </p>
                      )}
                      {ev.collectionReadiness && (
                        <p>
                          <strong>Readiness:</strong> {ev.collectionReadiness}
                        </p>
                      )}
                      {ev.remarks && (
                        <p>
                          <strong>Remarks:</strong> {ev.remarks}
                        </p>
                      )}
                    </div>
                  )}

                  {alreadyAccepted ? (
                    <div className="flex items-center gap-2 text-xs font-semibold text-emerald-800">
                      <CheckCircle2 className="h-4 w-4" />
                      Your NGO has accepted this allocation. See Collection Tracking tab.
                    </div>
                  ) : !isFormOpen ? (
                    <Button
                      size="sm"
                      onClick={() =>
                        setAssignMap((prev) => ({
                          ...prev,
                          [ev.id]: {
                            ngoContact: currentNgo?.emailMask ?? "",
                            allocatedQuantity: String(ev.estimatedMeals),
                            volunteerHeadName: "",
                            volunteerHeadEmail: "",
                            volunteerHeadMobile: "",
                            teamCount: "2",
                            arrivalTime: "Within 30 mins",
                          },
                        }))
                      }
                    >
                      <HeartHandshake className="h-4 w-4" />
                      Accept &amp; Assign Volunteer Head
                    </Button>
                  ) : (
                    <div className="rounded-xl border border-emerald-200 bg-emerald-50/40 p-4 space-y-3">
                      <p className="text-xs font-bold text-emerald-900">
                        Accept Allocation — Assign Volunteer Head
                      </p>
                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                        <div className="space-y-1">
                          <label className="text-[11px] font-bold text-slate-700">
                            Volunteer Head Name *
                          </label>
                          <select
                            className="flex min-h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-xs"
                            value={f.volunteerHeadName}
                            onChange={(e) =>
                              setAssignMap((prev) => ({
                                ...prev,
                                [ev.id]: { ...f, volunteerHeadName: e.target.value },
                              }))
                            }
                          >
                            <option value="">Select from roster...</option>
                            {activeVolunteers.map((v) => (
                              <option key={v.id} value={v.name}>
                                {v.name} ({v.vehicle})
                              </option>
                            ))}
                          </select>
                        </div>
                        <Input
                          placeholder="Volunteer Head Email *"
                          className="text-xs"
                          value={f.volunteerHeadEmail}
                          onChange={(e) =>
                            setAssignMap((prev) => ({
                              ...prev,
                              [ev.id]: { ...f, volunteerHeadEmail: e.target.value },
                            }))
                          }
                        />
                        <Input
                          placeholder="Volunteer Head Mobile"
                          className="text-xs"
                          value={f.volunteerHeadMobile}
                          onChange={(e) =>
                            setAssignMap((prev) => ({
                              ...prev,
                              [ev.id]: { ...f, volunteerHeadMobile: e.target.value },
                            }))
                          }
                        />
                        <Input
                          type="number"
                          placeholder="Allocated Quantity (Meals)"
                          className="text-xs"
                          value={f.allocatedQuantity}
                          onChange={(e) =>
                            setAssignMap((prev) => ({
                              ...prev,
                              [ev.id]: { ...f, allocatedQuantity: e.target.value },
                            }))
                          }
                        />
                        <Input
                          placeholder="Team Member Count"
                          type="number"
                          className="text-xs"
                          value={f.teamCount}
                          onChange={(e) =>
                            setAssignMap((prev) => ({
                              ...prev,
                              [ev.id]: { ...f, teamCount: e.target.value },
                            }))
                          }
                        />
                        <Input
                          placeholder="Expected Arrival Time"
                          className="text-xs"
                          value={f.arrivalTime}
                          onChange={(e) =>
                            setAssignMap((prev) => ({
                              ...prev,
                              [ev.id]: { ...f, arrivalTime: e.target.value },
                            }))
                          }
                        />
                      </div>
                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          disabled={!f.volunteerHeadName}
                          onClick={() => handleAssign(ev.id)}
                        >
                          Confirm Accept &amp; Assign
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() =>
                            setAssignMap((prev) => {
                              const next = { ...prev };
                              delete next[ev.id];
                              return next;
                            })
                          }
                        >
                          Cancel
                        </Button>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      {/* ───────────────── VOLUNTEER ROSTER ───────────────── */}
      {tab === "volunteer_roster" && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Roster List */}
          <div className="lg:col-span-7 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-slate-900">
                NGO Volunteer Roster ({ngoVolunteers.length})
              </h2>
              <Badge variant="emerald">NGO-Only Management</Badge>
            </div>

            {ngoVolunteers.length === 0 && (
              <Card>
                <CardContent className="py-8 text-center text-sm text-slate-500">
                  <Users className="mx-auto mb-2 h-7 w-7 text-slate-400" />
                  No volunteers registered yet. Use the form to add your first volunteer.
                </CardContent>
              </Card>
            )}

            {ngoVolunteers.map((v) => (
              <Card key={v.id}>
                <CardContent className="flex flex-col justify-between gap-3 p-4 sm:flex-row sm:items-center">
                  <div className="space-y-1 text-xs">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-bold text-slate-900 text-sm">{v.name}</span>
                      <Badge
                        variant={
                          v.status === "Active"
                            ? "emerald"
                            : v.status === "On Pickup"
                            ? "amber"
                            : "slate"
                        }
                      >
                        {v.status}
                      </Badge>
                      <Badge
                        variant={
                          v.identityCheckStatus === "Verified by NGO" ? "solidEmerald" : "amber"
                        }
                      >
                        {v.identityCheckStatus}
                      </Badge>
                    </div>
                    <p className="text-slate-600">
                      {v.preferredAreas} • {v.vehicle}
                    </p>
                    <p className="text-slate-500">
                      {v.contact} • {v.email}
                    </p>
                  </div>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => toggleVolunteerStatus(v.id)}
                  >
                    {v.status === "Active" ? "Deactivate" : "Activate"}
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Add Volunteer Form */}
          <Card className="lg:col-span-5">
            <CardHeader>
              <div className="flex items-center gap-2">
                <UserPlus className="h-5 w-5 text-emerald-700" />
                <CardTitle>Register New Volunteer</CardTitle>
              </div>
              <CardDescription>
                Only this NGO can create and manage its volunteers. Volunteers do not
                independently register.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleAddVolunteer} className="space-y-3">
                <Input
                  required
                  placeholder="Full Name *"
                  value={volName}
                  onChange={(e) => setVolName(e.target.value)}
                />
                <div className="grid grid-cols-2 gap-3">
                  <Input
                    placeholder="Mobile"
                    value={volContact}
                    onChange={(e) => setVolContact(e.target.value)}
                  />
                  <Input
                    type="email"
                    placeholder="Email (for OTP)"
                    value={volEmail}
                    onChange={(e) => setVolEmail(e.target.value)}
                  />
                  <Input
                    placeholder="Service Area(s)"
                    value={volArea}
                    onChange={(e) => setVolArea(e.target.value)}
                  />
                  <Input
                    placeholder="Vehicle / Equipment"
                    value={volVehicle}
                    onChange={(e) => setVolVehicle(e.target.value)}
                  />
                </div>
                <Input
                  placeholder="Emergency Contact"
                  value={volEmerContact}
                  onChange={(e) => setVolEmerContact(e.target.value)}
                />
                <select
                  value={volIdStatus}
                  onChange={(e) =>
                    setVolIdStatus(
                      e.target.value as "Verified by NGO" | "Pending Check"
                    )
                  }
                  className="flex min-h-11 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm"
                >
                  <option value="Verified by NGO">Verified by NGO</option>
                  <option value="Pending Check">Pending Check</option>
                </select>
                <Button type="submit" className="w-full" size="sm">
                  <UserPlus className="h-4 w-4" />
                  Add Volunteer to Roster
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>
      )}

      {/* ───────────────── VOLUNTEER AVAILABILITY POLLING ───────────────── */}
      {tab === "volunteer_polling" && (
        <div className="space-y-4">
          <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-xs text-emerald-950">
            <strong>Workflow:</strong> When a pre-food alert or actual surplus alert
            arrives, poll your active volunteers to gauge availability before making
            final assignments. Do not automatically assign at this stage.
          </div>

          {availableReports.map((ev) => (
            <Card key={ev.id}>
              <CardHeader>
                <CardTitle className="text-sm">
                  {ev.eventTitle}
                  <span className="ml-2 font-mono text-xs font-normal text-slate-500">
                    {ev.eventId ?? ev.surplusReportId ?? ev.id}
                  </span>
                </CardTitle>
                <CardDescription>
                  {ev.mahalName} • {ev.district} • {ev.eventDate}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <Button
                  size="sm"
                  onClick={() =>
                    sendAvailabilityPoll(
                      ev.eventId ?? ev.id,
                      ev.eventTitle,
                      ev.eventDate,
                      `${ev.mahalName}, ${ev.district}`
                    )
                  }
                >
                  <Bell className="h-4 w-4" />
                  Send Availability Poll to Active Volunteers
                </Button>

                {pollResponses.filter(
                  (p) =>
                    p.eventRef === (ev.eventId ?? ev.id)
                ).length > 0 && (
                  <div className="space-y-2">
                    <p className="text-xs font-bold text-slate-700">Poll Responses</p>
                    {pollResponses
                      .filter((p) => p.eventRef === (ev.eventId ?? ev.id))
                      .map((poll) => (
                        <div
                          key={poll.pollId}
                          className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs"
                        >
                          <div>
                            <p className="font-bold text-slate-900">
                              {poll.volunteerName}
                            </p>
                            <p className="text-slate-500">
                              {poll.serviceArea}
                              {poll.note && ` • ${poll.note}`}
                            </p>
                          </div>
                          <div className="flex items-center gap-2">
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
                            <select
                              className="h-8 rounded-md border border-slate-300 bg-white px-2 text-[11px] font-semibold"
                              value={poll.availability}
                              onChange={(e) =>
                                updatePollResponse(
                                  poll.pollId,
                                  e.target.value as
                                    | "Available"
                                    | "Not Available"
                                    | "No Response"
                                )
                              }
                            >
                              <option value="Available">Available</option>
                              <option value="Not Available">Not Available</option>
                              <option value="No Response">No Response</option>
                            </select>
                          </div>
                        </div>
                      ))}
                  </div>
                )}
              </CardContent>
            </Card>
          ))}

          {availableReports.length === 0 && (
            <Card>
              <CardContent className="py-10 text-center text-sm text-slate-500">
                No active surplus reports to poll for. Availability polls are sent when
                a food collection opportunity arrives.
              </CardContent>
            </Card>
          )}
        </div>
      )}

      {/* ───────────────── ALLOCATION & ASSIGNMENT ───────────────── */}
      {tab === "allocation" && (
        <div className="space-y-4">
          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 text-xs text-slate-700">
            <strong>Allocation Rule:</strong> NGO assignment happens only after actual
            surplus is confirmed. Review volunteer availability, then independently
            select and assign — no automatic assignment.
          </div>

          {myAllocations.length === 0 && (
            <Card>
              <CardContent className="py-10 text-center text-sm text-slate-500">
                <ClipboardList className="mx-auto mb-2 h-8 w-8 text-slate-400" />
                No allocations yet. Accept a food alert first from the Food Alerts tab.
              </CardContent>
            </Card>
          )}

          {myAllocations.map((ev) =>
            ev.allocations
              .filter(
                (a) =>
                  a.ngoId === currentNgo?.id ||
                  a.ngoName === session?.organizationName
              )
              .map((alloc) => (
                <Card key={alloc.allocationId}>
                  <CardContent className="p-5 space-y-3">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <p className="font-mono text-xs font-bold text-emerald-800">
                          {ev.eventId ?? ev.surplusReportId ?? ev.id}
                        </p>
                        <p className="font-bold text-slate-900 text-sm">{ev.eventTitle}</p>
                        <p className="text-xs text-slate-600">
                          {ev.mahalName} • {ev.district}
                        </p>
                      </div>
                      <Badge variant={alloc.otpVerified ? "solidEmerald" : "amber"}>
                        {alloc.otpVerified ? "OTP Verified" : "Awaiting OTP"}
                      </Badge>
                    </div>
                    <div className="grid grid-cols-1 gap-2 text-xs sm:grid-cols-3">
                      <div>
                        <p className="text-slate-500">Volunteer Head</p>
                        <p className="font-bold text-slate-900">
                          {alloc.volunteerHeadName}
                        </p>
                        <p className="text-slate-600">{alloc.volunteerHeadEmail}</p>
                      </div>
                      <div>
                        <p className="text-slate-500">Team & ETA</p>
                        <p className="font-bold text-slate-900">
                          {alloc.teamMemberCount} members
                        </p>
                        <p className="text-slate-600">ETA: {alloc.expectedArrivalTime}</p>
                      </div>
                      <div>
                        <p className="text-slate-500">Allocated Qty</p>
                        <p className="font-bold text-emerald-800">
                          {alloc.allocatedQuantity} meals
                        </p>
                        {alloc.handedOverQuantity !== undefined && (
                          <p className="text-slate-600">
                            Handed over: {alloc.handedOverQuantity}
                          </p>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))
          )}
        </div>
      )}

      {/* ───────────────── COLLECTION TRACKING ───────────────── */}
      {tab === "collection" && (
        <div className="space-y-4">
          {pendingCollection.length === 0 && (
            <Card>
              <CardContent className="py-10 text-center text-sm text-slate-500">
                <Truck className="mx-auto mb-2 h-8 w-8 text-slate-400" />
                No pending collections. Accept a food alert and await OTP from the
                Mahal Manager.
              </CardContent>
            </Card>
          )}

          {pendingCollection.map((ev) =>
            ev.allocations
              .filter(
                (a) =>
                  (a.ngoId === currentNgo?.id ||
                    a.ngoName === session?.organizationName) &&
                  !a.otpVerified
              )
              .map((alloc) => (
                <Card key={alloc.allocationId}>
                  <CardContent className="p-5 space-y-4">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <p className="font-mono text-xs font-bold text-emerald-800">
                          {ev.eventId ?? ev.surplusReportId ?? ev.id}
                        </p>
                        <p className="font-bold text-slate-900">{ev.eventTitle}</p>
                        <p className="text-xs text-slate-600">
                          {ev.mahalName} • {ev.district} • {ev.eventDate}
                        </p>
                      </div>
                      <Badge variant="amber">
                        {alloc.otpInitiated ? "OTP Sent — Awaiting Handover" : "Awaiting Manager OTP"}
                      </Badge>
                    </div>

                    <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs space-y-1">
                      <p>
                        <strong>Volunteer Head:</strong> {alloc.volunteerHeadName} (
                        {alloc.volunteerHeadEmail})
                      </p>
                      <p>
                        <strong>Allocated:</strong> {alloc.allocatedQuantity} meals
                      </p>
                      <p>
                        <strong>ETA:</strong> {alloc.expectedArrivalTime}
                      </p>
                      {ev.remarks && (
                        <p>
                          <strong>Gate/Pickup Remarks:</strong> {ev.remarks}
                        </p>
                      )}
                    </div>

                    <div className="rounded-xl border border-amber-200 bg-amber-50/50 p-3 text-xs text-amber-950">
                      <MailCheck className="mb-1 h-4 w-4 text-amber-700" />
                      <p>
                        The Mahal Manager generates and sends the Email OTP to
                        the Volunteer Head&apos;s registered email. The volunteer
                        presents this OTP at pickup. Verification is recorded on the
                        Manager&apos;s screen.
                      </p>
                    </div>
                  </CardContent>
                </Card>
              ))
          )}
        </div>
      )}

      {/* ───────────────── DISTRIBUTION ───────────────── */}
      {tab === "distribution" && (
        <div className="space-y-4">
          {pendingDistribution.length === 0 && (
            <Card>
              <CardContent className="py-10 text-center text-sm text-slate-500">
                <ShieldCheck className="mx-auto mb-2 h-8 w-8 text-slate-400" />
                No distributions pending acknowledgement. OTP-verified collections will
                appear here.
              </CardContent>
            </Card>
          )}

          {pendingDistribution.map((ev) =>
            ev.allocations
              .filter(
                (a) =>
                  (a.ngoId === currentNgo?.id ||
                    a.ngoName === session?.organizationName) &&
                  a.otpVerified &&
                  !a.distributionAcknowledged
              )
              .map((alloc) => {
                const iKey = `${ev.id}-${alloc.allocationId}`;
                const ins = inspectMap[iKey] ?? {
                  outcome: "Suitable (Accepted)" as const,
                  note: "",
                  dest: "",
                };
                return (
                  <Card key={alloc.allocationId}>
                    <CardContent className="p-5 space-y-4">
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div>
                          <p className="font-mono text-xs font-bold text-emerald-800">
                            {ev.eventId ?? ev.surplusReportId ?? ev.id}
                          </p>
                          <p className="font-bold text-slate-900">{ev.eventTitle}</p>
                          <p className="text-xs text-slate-600">
                            {ev.mahalName} • Handed over: {alloc.handedOverQuantity}{" "}
                            meals
                          </p>
                        </div>
                        <Badge variant="emerald">OTP Verified — Ready to Distribute</Badge>
                      </div>

                      <div className="space-y-3">
                        <div className="flex items-center gap-4">
                          <label className="flex items-center gap-2 text-xs font-semibold cursor-pointer">
                            <input
                              type="radio"
                              name={`outcome-${iKey}`}
                              checked={ins.outcome === "Suitable (Accepted)"}
                              onChange={() =>
                                setInspectMap((prev) => ({
                                  ...prev,
                                  [iKey]: { ...ins, outcome: "Suitable (Accepted)" },
                                }))
                              }
                            />
                            <CheckCircle2 className="h-4 w-4 text-emerald-700" />
                            Suitable — Accept
                          </label>
                          <label className="flex items-center gap-2 text-xs font-semibold cursor-pointer">
                            <input
                              type="radio"
                              name={`outcome-${iKey}`}
                              checked={ins.outcome === "Refused (Unsuitable)"}
                              onChange={() =>
                                setInspectMap((prev) => ({
                                  ...prev,
                                  [iKey]: { ...ins, outcome: "Refused (Unsuitable)" },
                                }))
                              }
                            />
                            <XCircle className="h-4 w-4 text-rose-700" />
                            Refused — Unsuitable
                          </label>
                        </div>
                        <Textarea
                          placeholder="Inspection note (freshness, temperature, container hygiene...)"
                          className="min-h-16 text-xs"
                          value={ins.note}
                          onChange={(e) =>
                            setInspectMap((prev) => ({
                              ...prev,
                              [iKey]: { ...ins, note: e.target.value },
                            }))
                          }
                        />
                        {ins.outcome === "Suitable (Accepted)" && (
                          <Input
                            placeholder="Distribution destination (e.g., Railway Shelter, Elder Home)"
                            className="text-xs"
                            value={ins.dest}
                            onChange={(e) =>
                              setInspectMap((prev) => ({
                                ...prev,
                                [iKey]: { ...ins, dest: e.target.value },
                              }))
                            }
                          />
                        )}
                        <Button
                          size="sm"
                          onClick={() => {
                            recordInspectionAndDistribution(
                              ev.id,
                              alloc.allocationId,
                              ins.outcome,
                              ins.note || "Inspection confirmed by NGO",
                              ins.dest || "Distribution destination confirmed"
                            );
                            setInspectMap((prev) => {
                              const next = { ...prev };
                              delete next[iKey];
                              return next;
                            });
                          }}
                        >
                          <PenTool className="h-4 w-4" />
                          Submit Inspection &amp; Distribution Acknowledgement
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                );
              })
          )}
        </div>
      )}

      {/* ───────────────── AGREEMENT ───────────────── */}
      {tab === "agreement" && (
        <Card className="max-w-2xl">
          <CardHeader>
            <div className="flex items-center gap-2">
              <FileCheck2 className="h-5 w-5 text-emerald-700" />
              <CardTitle>NGO Platform Agreement</CardTitle>
            </div>
            <CardDescription>
              The NGO agreement is separate from any Mahal Manager agreement. It
              authorises this organisation to receive surplus alerts and manage
              volunteers on AYE TRUSTED.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {ngoSignedAgreement ? (
              <div className="space-y-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-xs">
                <div className="flex items-center gap-2 font-bold text-emerald-900">
                  <CheckCircle2 className="h-5 w-5" />
                  NGO Agreement Signed &amp; Active
                </div>
                <p>
                  <strong>Agreement ID:</strong>{" "}
                  <code className="font-mono">{ngoSignedAgreement.agreementId}</code>
                </p>
                <p>
                  <strong>Version:</strong> {ngoSignedAgreement.version}
                </p>
                <p>
                  <strong>Signed By:</strong> {ngoSignedAgreement.signerName}
                </p>
                <p>
                  <strong>Organisation:</strong> {ngoSignedAgreement.organizationName}
                </p>
                <p>
                  <strong>Signed On:</strong> {ngoSignedAgreement.signedAtIST}
                </p>
                <p className="font-mono text-[11px] text-slate-600 break-all">
                  <strong>Hash:</strong> {ngoSignedAgreement.integrityHash}
                </p>
              </div>
            ) : (
              <div className="space-y-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-900">
                <AlertCircle className="h-5 w-5" />
                <p className="font-bold">Agreement not yet signed.</p>
                <p>
                  Your NGO must sign the Platform Agreement before accepting food
                  allocations. Navigate to the Agreement page to review and sign.
                </p>
              </div>
            )}
            <Link href="/agreement">
              <Button size="sm" variant={ngoSignedAgreement ? "outline" : "default"}>
                <PenTool className="h-4 w-4" />
                {ngoSignedAgreement ? "View / Re-Sign Agreement" : "Go to NGO Agreement"}
              </Button>
            </Link>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
