"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import {
  INITIAL_AGREEMENT_HISTORY,
  INITIAL_AUDIT_LOGS,
  INITIAL_ISSUE_REPORTS,
  INITIAL_MAHAL_APPLICATIONS,
  INITIAL_MAHAL_EVENTS,
  INITIAL_NGO_VOLUNTEERS,
  INITIAL_NOTIFICATIONS,
  INITIAL_POLL_RESPONSES,
  MOCK_NGOS,
} from "@/lib/mock-data";
import type {
  AppNotification,
  ApprovedNgo,
  AuditLogEntry,
  IndividualDonationReport,
  IssueReport,
  MahalEventRecord,
  MahalVenueApplication,
  MetricPreviewState,
  MockUserSession,
  NgoAllocationRecord,
  NgoVolunteer,
  SignedAgreementRecord,
  VolunteerPollEntry,
} from "@/lib/types";
import { formatISTTimestamp, generateFormattedEventId } from "@/lib/utils";

interface AuthContextValue {
  hydrated: boolean;
  session: MockUserSession | null;
  signedAgreement: SignedAgreementRecord | null;
  ngoSignedAgreement: SignedAgreementRecord | null;
  agreementHistory: SignedAgreementRecord[];
  metricPreviewState: MetricPreviewState;
  ngos: ApprovedNgo[];
  mahalApplications: MahalVenueApplication[];
  mahalEvents: MahalEventRecord[];
  ngoVolunteers: NgoVolunteer[];
  pollResponses: VolunteerPollEntry[];
  issueReports: IssueReport[];
  auditLogs: AuditLogEntry[];
  notifications: AppNotification[];
  toastMessage: { id: string; title: string; detail: string } | null;
  individualReports: IndividualDonationReport[];
  login: (user: MockUserSession) => void;
  logout: () => void;
  updateProfile: (updates: Partial<Pick<MockUserSession, "name" | "email" | "district">>) => void;
  dismissToast: () => void;
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
  saveSignedAgreement: (record: SignedAgreementRecord) => void;
  changeMahalManager: (newManagerName: string, newManagerEmail: string) => void;
  setMetricPreviewState: (state: MetricPreviewState) => void;
  // Mahal Manager Event Workflow
  addMahalEvent: (event: MahalEventRecord) => void;
  signClientEventAgreement: (
    recordId: string,
    signatureDataUrl: string,
    integrityHash: string
  ) => void;
  declineClientEventAgreement: (recordId: string) => void;
  sendPreEventAlert: (recordId: string) => void;
  submitEventSurplusReport: (
    recordId: string,
    data: {
      foodItems: string;
      estimatedMeals: number;
      foodPrepTime: string;
      storageCondition: string;
      collectionReadiness: "Ready for collection" | "Not yet ready";
      collectionDeadline: string;
      remarks: string;
    }
  ) => void;
  submitNoSurplusReport: (recordId: string) => void;
  submitManualSurplusReport: (data: {
    mahalName: string;
    district: string;
    foodItems: string;
    estimatedMeals: number;
    foodPrepTime: string;
    storageCondition: string;
    collectionReadiness: "Ready for collection" | "Not yet ready";
    collectionDeadline: string;
    remarks: string;
  }) => string;
  // Blind Email-only OTP + Partial Collection + No-Show
  initiateEmailOtp: (recordId: string, allocationId: string) => void;
  verifyManagerOtpAndHandover: (
    recordId: string,
    allocationId: string,
    enteredOtp: string,
    handedOverQuantity: number
  ) => { ok: boolean; message: string };
  releaseNoShowAllocation: (recordId: string, allocationId: string) => void;
  // NGO Operational Workflow
  addNgoVolunteer: (volunteer: NgoVolunteer) => void;
  toggleVolunteerStatus: (volunteerId: string) => void;
  sendAvailabilityPoll: (
    eventId: string,
    eventTitle: string,
    eventDate: string,
    location: string
  ) => void;
  updatePollResponse: (
    pollId: string,
    availability: VolunteerPollEntry["availability"],
    note?: string,
    serviceArea?: string
  ) => void;
  acceptAndAssignNgo: (
    recordId: string,
    allocation: Omit<NgoAllocationRecord, "allocationId" | "otpInitiated" | "otpVerified">
  ) => void;
  updateVolunteerActivityStatus: (
    recordId: string,
    allocationId: string,
    activityStatus: NonNullable<NgoAllocationRecord["volunteerActivityStatus"]>
  ) => void;
  recordInspectionAndDistribution: (
    recordId: string,
    allocationId: string,
    outcome: "Suitable (Accepted)" | "Refused (Unsuitable)",
    inspectionNote: string,
    destination: string
  ) => void;
  toggleCurrentNgoPublicConsent: (ngoId: string) => void;
  // Admin Workflow
  decideNgoApplication: (
    ngoId: string,
    decision: ApprovedNgo["status"],
    remarks: string
  ) => void;
  decideMahalApplication: (
    mahalId: string,
    decision: MahalVenueApplication["status"],
    remarks: string
  ) => void;
  toggleNgoDirectoryConsent: (ngoId: string) => void;
  awardRecognition: (
    type: "ngo" | "mahal",
    orgId: string,
    badgeTitle: string
  ) => void;
  updateIssueStatus: (
    issueId: string,
    status: IssueReport["status"],
    adminRemarks: string
  ) => void;
  submitIssueReport: (
    issue: Omit<IssueReport, "issueId" | "submittedAtIST" | "status">
  ) => string;
  // Individual / Home Donations
  addIndividualReport: (report: IndividualDonationReport) => void;
  verifyIndividualReportOtp: (reportId: string) => void;
  // Full Registration Flows (/join-mahal & /join-ngo)
  submitMahalRegistration: (app: MahalVenueApplication, agreementRecord?: SignedAgreementRecord) => void;
  submitNgoRegistration: (ngo: ApprovedNgo, agreementRecord?: SignedAgreementRecord) => void;
}

const STORAGE_KEYS = {
  session: "aye_trusted_session_v4",
  signedAgreement: "aye_trusted_signed_agreement_v4",
  ngoAgreement: "aye_trusted_ngo_agreement_v4",
  agreementHistory: "aye_trusted_agreement_history_v4",
  ngos: "aye_trusted_ngos_v4",
  mahalApps: "aye_trusted_mahal_apps_v4",
  mahalEvents: "aye_trusted_mahal_events_v4",
  ngoVolunteers: "aye_trusted_ngo_volunteers_v4",
  polls: "aye_trusted_polls_v4",
  issues: "aye_trusted_issues_v4",
  audit: "aye_trusted_audit_v4",
  notifications: "aye_trusted_notifications_v4",
  individualReports: "aye_trusted_individual_reports_v4",
};

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

function persist(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore quota errors
  }
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [hydrated, setHydrated] = useState(false);
  const [session, setSession] = useState<MockUserSession | null>(null);
  const [signedAgreement, setSignedAgreement] = useState<SignedAgreementRecord | null>(
    null
  );
  const [ngoSignedAgreement, setNgoSignedAgreement] =
    useState<SignedAgreementRecord | null>(null);
  const [agreementHistory, setAgreementHistory] = useState<SignedAgreementRecord[]>(
    INITIAL_AGREEMENT_HISTORY
  );
  const [metricPreviewState, setMetricPreviewState] =
    useState<MetricPreviewState>("live");
  const [ngos, setNgos] = useState<ApprovedNgo[]>(MOCK_NGOS);
  const [mahalApplications, setMahalApplications] = useState<MahalVenueApplication[]>(
    INITIAL_MAHAL_APPLICATIONS
  );
  const [mahalEvents, setMahalEvents] =
    useState<MahalEventRecord[]>(INITIAL_MAHAL_EVENTS);
  const [ngoVolunteers, setNgoVolunteers] = useState<NgoVolunteer[]>(
    INITIAL_NGO_VOLUNTEERS
  );
  const [pollResponses, setPollResponses] =
    useState<VolunteerPollEntry[]>(INITIAL_POLL_RESPONSES);
  const [issueReports, setIssueReports] =
    useState<IssueReport[]>(INITIAL_ISSUE_REPORTS);
  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>(INITIAL_AUDIT_LOGS);
  const [notifications, setNotifications] =
    useState<AppNotification[]>(INITIAL_NOTIFICATIONS);
  const [toastMessage, setToastMessage] = useState<{
    id: string;
    title: string;
    detail: string;
  } | null>(null);
  const [individualReports, setIndividualReports] = useState<
    IndividualDonationReport[]
  >([]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        const read = <T,>(k: string): T | null => {
          const raw = localStorage.getItem(k);
          return raw ? (JSON.parse(raw) as T) : null;
        };
        const s = read<MockUserSession>(STORAGE_KEYS.session);
        if (s) setSession(s);
        const a = read<SignedAgreementRecord>(STORAGE_KEYS.signedAgreement);
        if (a) setSignedAgreement(a);
        const na = read<SignedAgreementRecord>(STORAGE_KEYS.ngoAgreement);
        if (na) setNgoSignedAgreement(na);
        const h = read<SignedAgreementRecord[]>(STORAGE_KEYS.agreementHistory);
        if (h) setAgreementHistory(h);
        const n = read<ApprovedNgo[]>(STORAGE_KEYS.ngos);
        if (n) setNgos(n);
        const m = read<MahalVenueApplication[]>(STORAGE_KEYS.mahalApps);
        if (m) setMahalApplications(m);
        const ev = read<MahalEventRecord[]>(STORAGE_KEYS.mahalEvents);
        if (ev) setMahalEvents(ev);
        const vol = read<NgoVolunteer[]>(STORAGE_KEYS.ngoVolunteers);
        if (vol) setNgoVolunteers(vol);
        const p = read<VolunteerPollEntry[]>(STORAGE_KEYS.polls);
        if (p) setPollResponses(p);
        const iss = read<IssueReport[]>(STORAGE_KEYS.issues);
        if (iss) setIssueReports(iss);
        const aud = read<AuditLogEntry[]>(STORAGE_KEYS.audit);
        if (aud) setAuditLogs(aud);
        const ntf = read<AppNotification[]>(STORAGE_KEYS.notifications);
        if (ntf) setNotifications(ntf);
        const rep = read<IndividualDonationReport[]>(STORAGE_KEYS.individualReports);
        if (rep) setIndividualReports(rep);
      } catch {
        // Ignore parse errors
      } finally {
        setHydrated(true);
      }
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  const showToast = (title: string, detail: string) => {
    const id = String(Date.now());
    setToastMessage({ id, title, detail });
    window.setTimeout(() => {
      setToastMessage((curr) => (curr?.id === id ? null : curr));
    }, 4500);
  };

  const pushNotification = (
    input: Omit<AppNotification, "id" | "timestampIST" | "read">
  ) => {
    const item: AppNotification = {
      ...input,
      id: `NTF-${Math.floor(100 + Math.random() * 899)}`,
      timestampIST: `${formatISTTimestamp()} IST`,
      read: false,
    };
    setNotifications((prev) => {
      const next = [item, ...prev];
      persist(STORAGE_KEYS.notifications, next);
      return next;
    });
    showToast(input.eventTitle, input.message);
  };

  const appendAudit = (actor: string, action: string, target: string, reason?: string) => {
    const entry: AuditLogEntry = {
      id: `AUD-${Math.floor(100 + Math.random() * 900)}`,
      actor,
      action,
      target,
      reason,
      timestampIST: `${formatISTTimestamp()} IST`,
    };
    setAuditLogs((prev) => {
      const next = [entry, ...prev];
      persist(STORAGE_KEYS.audit, next);
      return next;
    });
  };

  const login = (user: MockUserSession) => {
    setSession(user);
    persist(STORAGE_KEYS.session, user);
  };

  const logout = () => {
    setSession(null);
    try {
      localStorage.removeItem(STORAGE_KEYS.session);
    } catch {
      // Ignore
    }
  };

  const updateProfile = (
    updates: Partial<Pick<MockUserSession, "name" | "email" | "district">>
  ) => {
    if (!session) return;
    const next = { ...session, ...updates };
    setSession(next);
    persist(STORAGE_KEYS.session, next);
    showToast("Profile Updated", "Account settings saved to your session.");
  };

  const markNotificationRead = (id: string) => {
    const next = notifications.map((n) => (n.id === id ? { ...n, read: true } : n));
    setNotifications(next);
    persist(STORAGE_KEYS.notifications, next);
  };

  const markAllNotificationsRead = () => {
    const next = notifications.map((n) => ({ ...n, read: true }));
    setNotifications(next);
    persist(STORAGE_KEYS.notifications, next);
  };

  const saveSignedAgreement = (record: SignedAgreementRecord) => {
    if (record.roleType === "ngo_trust") {
      let nextHist = [...agreementHistory];
      if (ngoSignedAgreement && ngoSignedAgreement.agreementId !== record.agreementId) {
        nextHist = [{ ...ngoSignedAgreement, status: "Superseded" }, ...nextHist];
      }
      setNgoSignedAgreement(record);
      setAgreementHistory(nextHist);
      persist(STORAGE_KEYS.ngoAgreement, record);
      persist(STORAGE_KEYS.agreementHistory, nextHist);
      const nextNgos = ngos.map((n) =>
        n.id === record.organizationId ? { ...n, ngoAgreementSigned: true } : n
      );
      setNgos(nextNgos);
      persist(STORAGE_KEYS.ngos, nextNgos);
      appendAudit(record.signerName, "Signed NGO Digital Agreement", record.agreementId);
      showToast("NGO Agreement Signed", `${record.agreementId} stored with hash.`);
      return;
    }

    let updatedHistory = [...agreementHistory];
    if (signedAgreement && signedAgreement.agreementId !== record.agreementId) {
      updatedHistory = [{ ...signedAgreement, status: "Superseded" }, ...updatedHistory];
    }
    setSignedAgreement(record);
    setAgreementHistory(updatedHistory);
    persist(STORAGE_KEYS.signedAgreement, record);
    persist(STORAGE_KEYS.agreementHistory, updatedHistory);
    appendAudit(record.signerName, "Signed Manager Platform Agreement", record.agreementId);
    showToast("Manager Agreement Signed", `${record.agreementId} stored with hash.`);
  };

  const changeMahalManager = (newManagerName: string, newManagerEmail: string) => {
    if (signedAgreement) {
      const superseded: SignedAgreementRecord = {
        ...signedAgreement,
        status: "Superseded",
      };
      const updatedHistory = [superseded, ...agreementHistory];
      setAgreementHistory(updatedHistory);
      persist(STORAGE_KEYS.agreementHistory, updatedHistory);
      setSignedAgreement(null);
      try {
        localStorage.removeItem(STORAGE_KEYS.signedAgreement);
      } catch {
        // Ignore
      }
    }
    if (session && session.role === "mahal_manager") {
      const updatedSession: MockUserSession = {
        ...session,
        id: `MGR-TN-${Math.floor(2100 + Math.random() * 7000)}`,
        name: newManagerName,
        email: newManagerEmail,
      };
      setSession(updatedSession);
      persist(STORAGE_KEYS.session, updatedSession);
    }
    appendAudit(
      session?.name ?? "Mahal Manager",
      "Initiated Change Manager (Previous Agreement Marked Superseded)",
      newManagerName
    );
    showToast("Manager Change Started", "Incoming Manager must sign a new Agreement.");
  };

  const addMahalEvent = (event: MahalEventRecord) => {
    const next = [event, ...mahalEvents];
    setMahalEvents(next);
    persist(STORAGE_KEYS.mahalEvents, next);
    appendAudit(session?.name ?? "Mahal Manager", "Registered Booking Request", event.id);
    pushNotification({
      eventTitle: "New Event Registration Logged",
      message: `${event.eventTitle} (${event.id}) awaiting Event Client Digital Signature.`,
      senderRole: "Mahal Manager",
      recipientRole: "admin",
      relatedEventId: event.id,
      targetPath: "/dashboard",
      category: "registration",
    });
  };

  const signClientEventAgreement = (
    recordId: string,
    signatureDataUrl: string,
    integrityHash: string
  ) => {
    const signedAtIST = `${formatISTTimestamp()} IST`;
    let createdEventId = "";
    const next = mahalEvents.map((ev) => {
      if (ev.id !== recordId) return ev;
      createdEventId =
        ev.eventId ??
        generateFormattedEventId(ev.eventType, "SK14", ev.eventDate);
      return {
        ...ev,
        clientConsent: "agreed" as const,
        clientAgreementStatus: "signed_event_created" as const,
        clientSignatureDataUrl: signatureDataUrl,
        clientSignedAtIST: signedAtIST,
        clientIntegrityHash: integrityHash,
        eventId: createdEventId,
        surplusReportId: null,
        preAlertStatus: "Pending" as const,
        status: "Confirmed" as const,
      };
    });
    setMahalEvents(next);
    persist(STORAGE_KEYS.mahalEvents, next);
    appendAudit("Event Client", "Signed Client Event Agreement", createdEventId || recordId);
    pushNotification({
      eventTitle: "Client Signed — Event ID Issued",
      message: `Client consent recorded. Unique Event ID ${createdEventId} generated.`,
      senderRole: "Event Client",
      recipientRole: "mahal_manager",
      relatedEventId: createdEventId,
      targetPath: "/dashboard",
      category: "registration",
    });
  };

  const declineClientEventAgreement = (recordId: string) => {
    const next = mahalEvents.map((ev) =>
      ev.id === recordId
        ? {
            ...ev,
            clientConsent: "declined" as const,
            clientAgreementStatus: "declined_no_event_id" as const,
            clientSignatureDataUrl: undefined,
            clientSignedAtIST: undefined,
            clientIntegrityHash: undefined,
            eventId: null,
            preAlertStatus: "Not Applicable" as const,
            status: "Client Declined" as const,
          }
        : ev
    );
    setMahalEvents(next);
    persist(STORAGE_KEYS.mahalEvents, next);
    appendAudit("Event Client", "Declined Client Event Agreement (No Event ID)", recordId);
    showToast("Client Declined", "No Event ID created. Manual surplus-only route available.");
  };

  const sendPreEventAlert = (recordId: string) => {
    const sentAt = `${formatISTTimestamp()} IST`;
    let targetEv: MahalEventRecord | undefined;
    const next = mahalEvents.map((ev) => {
      if (ev.id === recordId && ev.eventId) {
        targetEv = ev;
        return {
          ...ev,
          preAlertStatus: "Sent" as const,
          preAlertSentAtIST: sentAt,
          status: "NGO Alert Sent" as const,
        };
      }
      return ev;
    });
    setMahalEvents(next);
    persist(STORAGE_KEYS.mahalEvents, next);
    appendAudit(session?.name ?? "Mahal Manager", "Sent Pre-Event NGO Readiness Alert", recordId);
    pushNotification({
      eventTitle: "Pre-Food Readiness Alert",
      message: `${targetEv?.mahalName ?? "Mahal"} closing at ${
        targetEv?.expectedClosingTime ?? "10:30 PM"
      }. Surplus not yet confirmed — prepare volunteer poll.`,
      senderRole: "Mahal Manager",
      recipientRole: "ngo_trust",
      relatedEventId: targetEv?.eventId ?? recordId,
      targetPath: "/dashboard",
      category: "pre_food_alert",
    });
  };

  const submitEventSurplusReport = (
    recordId: string,
    data: {
      foodItems: string;
      estimatedMeals: number;
      foodPrepTime: string;
      storageCondition: string;
      collectionReadiness: "Ready for collection" | "Not yet ready";
      collectionDeadline: string;
      remarks: string;
    }
  ) => {
    let refId = recordId;
    const next = mahalEvents.map((ev) => {
      if (ev.id === recordId) {
        refId = ev.eventId ?? ev.id;
        return {
          ...ev,
          surplusStatus: "Available" as const,
          ...data,
          status: "Collection Request Published" as const,
        };
      }
      return ev;
    });
    setMahalEvents(next);
    persist(STORAGE_KEYS.mahalEvents, next);
    appendAudit(
      session?.name ?? "Mahal Manager",
      "Submitted Manager-Declared Surplus Report",
      refId
    );
    pushNotification({
      eventTitle: "Actual Surplus Food Reported",
      message: `${refId}: ~${data.estimatedMeals} meals (${data.foodItems}) available for collection.`,
      senderRole: "Mahal Manager",
      recipientRole: "ngo_trust",
      relatedEventId: refId,
      targetPath: "/dashboard",
      category: "surplus_report",
    });
  };

  const submitNoSurplusReport = (recordId: string) => {
    let refId = recordId;
    const next = mahalEvents.map((ev) => {
      if (ev.id === recordId) {
        refId = ev.eventId ?? ev.id;
        return {
          ...ev,
          surplusStatus: "No Surplus" as const,
          estimatedMeals: 0,
          status: "No Surplus Reported" as const,
        };
      }
      return ev;
    });
    setMahalEvents(next);
    persist(STORAGE_KEYS.mahalEvents, next);
    appendAudit(session?.name ?? "Mahal Manager", "Submitted No Surplus Report", refId);
    pushNotification({
      eventTitle: "No Surplus Food — Collection Cancelled",
      message: `${refId}: Mahal reported no surplus food. Notify polled volunteers to resume other work.`,
      senderRole: "Mahal Manager",
      recipientRole: "ngo_trust",
      relatedEventId: refId,
      targetPath: "/dashboard",
      category: "cancellation",
    });
  };

  const submitManualSurplusReport = (data: {
    mahalName: string;
    district: string;
    foodItems: string;
    estimatedMeals: number;
    foodPrepTime: string;
    storageCondition: string;
    collectionReadiness: "Ready for collection" | "Not yet ready";
    collectionDeadline: string;
    remarks: string;
  }) => {
    const msrId = `MSR-TN-${Math.floor(1000 + Math.random() * 9000)}`;
    const newRecord: MahalEventRecord = {
      id: `REQ-${Math.floor(2000 + Math.random() * 7000)}`,
      mahalId: session?.organizationId ?? "MHL-MDU-0114",
      mahalName: data.mahalName,
      district: data.district,
      lat: 9.9195,
      lng: 78.0975,
      eventType: "Manual Surplus-Only (Client Declined)",
      eventTitle: `Manual Surplus Report (${msrId})`,
      eventDate: new Date().toISOString().slice(0, 10),
      startTime: "—",
      expectedClosingTime: "—",
      clientName: "Confidential (Declined)",
      clientMobile: "Hidden",
      clientEmail: "Hidden",
      clientConsent: "declined",
      clientAgreementStatus: "declined_no_event_id",
      eventId: null,
      surplusReportId: msrId,
      preAlertStatus: "Not Applicable",
      surplusStatus: "Available",
      foodItems: data.foodItems,
      estimatedMeals: data.estimatedMeals,
      foodPrepTime: data.foodPrepTime,
      storageCondition: data.storageCondition,
      collectionReadiness: data.collectionReadiness,
      collectionDeadline: data.collectionDeadline,
      remarks: data.remarks,
      status: "Manual Surplus Report Submitted",
      allocations: [],
    };
    const next = [newRecord, ...mahalEvents];
    setMahalEvents(next);
    persist(STORAGE_KEYS.mahalEvents, next);
    appendAudit(
      session?.name ?? "Mahal Manager",
      "Created Manual Surplus-Only Report (No Event ID)",
      msrId
    );
    pushNotification({
      eventTitle: "Manual Surplus Food Reported",
      message: `${msrId} (${data.mahalName}): ~${data.estimatedMeals} meals available (no client identity shared).`,
      senderRole: "Mahal Manager",
      recipientRole: "ngo_trust",
      relatedEventId: msrId,
      targetPath: "/dashboard",
      category: "surplus_report",
    });
    return msrId;
  };

  const initiateEmailOtp = (recordId: string, allocationId: string) => {
    const generatedOtp = String(Math.floor(100000 + Math.random() * 900000));
    let leaderEmail = "volunteer@ngo.org";
    const next = mahalEvents.map((ev) => {
      if (ev.id !== recordId) return ev;
      return {
        ...ev,
        status: "Email OTP Pending" as const,
        allocations: ev.allocations.map((a) => {
          if (a.allocationId === allocationId) {
            leaderEmail = a.volunteerHeadEmail;
            return {
              ...a,
              otpInitiated: true,
              otpPlainForLeaderInbox: generatedOtp,
              otpCodeHashHint: `sha256-hash-${generatedOtp.slice(0, 2)}****`,
            };
          }
          return a;
        }),
      };
    });
    setMahalEvents(next);
    persist(STORAGE_KEYS.mahalEvents, next);
    appendAudit(
      session?.name ?? "Mahal Manager",
      "Initiated Email (SMTP) OTP to Assigned Volunteer Leader",
      allocationId
    );
    pushNotification({
      eventTitle: "Pickup Email OTP Sent",
      message: `Single-use SMTP OTP dispatched to ${leaderEmail}. Leader provides code at pickup.`,
      senderRole: "Mahal Manager",
      recipientRole: "volunteer",
      relatedEventId: allocationId,
      targetPath: "/dashboard",
      category: "otp",
    });
  };

  const verifyManagerOtpAndHandover = (
    recordId: string,
    allocationId: string,
    enteredOtp: string,
    handedOverQuantity: number
  ) => {
    const targetEv = mahalEvents.find((e) => e.id === recordId);
    const targetAlloc = targetEv?.allocations.find(
      (a) => a.allocationId === allocationId
    );
    if (!targetEv || !targetAlloc) {
      return { ok: false, message: "Allocation not found." };
    }
    if (!targetAlloc.otpInitiated || !targetAlloc.otpPlainForLeaderInbox) {
      return { ok: false, message: "Please click Generate / Send Email OTP first." };
    }
    if (enteredOtp.trim() !== targetAlloc.otpPlainForLeaderInbox) {
      return {
        ok: false,
        message: "Invalid Email OTP. Ask the Volunteer Leader to check their email.",
      };
    }

    const updatedAllocs = targetEv.allocations.map((a) =>
      a.allocationId === allocationId
        ? {
            ...a,
            otpVerified: true,
            handedOverQuantity,
            volunteerActivityStatus: "Food handover completed" as const,
          }
        : a
    );
    const totalCollected = updatedAllocs.reduce(
      (sum, a) => sum + (a.handedOverQuantity ?? 0),
      0
    );
    const nextStatus =
      totalCollected < targetEv.estimatedMeals
        ? ("Collection Partially Completed" as const)
        : ("Closed" as const);

    const next = mahalEvents.map((ev) =>
      ev.id === recordId
        ? { ...ev, allocations: updatedAllocs, status: nextStatus }
        : ev
    );
    setMahalEvents(next);
    persist(STORAGE_KEYS.mahalEvents, next);
    appendAudit(
      session?.name ?? "Mahal Manager",
      "Verified Email OTP & Recorded Handover Quantity",
      `${allocationId} (${handedOverQuantity} meals)`
    );
    pushNotification({
      eventTitle: "Pickup OTP Verified & Food Handed Over",
      message: `${handedOverQuantity} meals handed over to ${targetAlloc.ngoName} (${targetAlloc.volunteerHeadName}).`,
      senderRole: "AYE TRUSTED System",
      recipientRole: "ngo_trust",
      relatedEventId: targetEv.eventId ?? targetEv.surplusReportId ?? recordId,
      targetPath: "/dashboard",
      category: "otp",
    });
    return {
      ok: true,
      message: `Email OTP verified! Handed over ${handedOverQuantity} meals.`,
    };
  };

  const releaseNoShowAllocation = (recordId: string, allocationId: string) => {
    const next = mahalEvents.map((ev) =>
      ev.id === recordId
        ? {
            ...ev,
            status: "Collection Request Published" as const,
            allocations: ev.allocations.filter((a) => a.allocationId !== allocationId),
          }
        : ev
    );
    setMahalEvents(next);
    persist(STORAGE_KEYS.mahalEvents, next);
    appendAudit(
      session?.name ?? "Mahal Manager",
      "Released Allocation under No-Show Policy",
      allocationId
    );
    pushNotification({
      eventTitle: "Collection Assignment Released (No-Show)",
      message: `Allocation ${allocationId} released for reassignment.`,
      senderRole: "Mahal Manager",
      recipientRole: "ngo_trust",
      relatedEventId: recordId,
      targetPath: "/dashboard",
      category: "cancellation",
    });
  };

  const addNgoVolunteer = (volunteer: NgoVolunteer) => {
    const next = [volunteer, ...ngoVolunteers];
    setNgoVolunteers(next);
    persist(STORAGE_KEYS.ngoVolunteers, next);
    showToast("Volunteer Added", `${volunteer.name} added to NGO roster.`);
  };

  const toggleVolunteerStatus = (volunteerId: string) => {
    const next = ngoVolunteers.map((v) =>
      v.id === volunteerId
        ? {
            ...v,
            status: v.status === "Active" ? ("Inactive" as const) : ("Active" as const),
          }
        : v
    );
    setNgoVolunteers(next);
    persist(STORAGE_KEYS.ngoVolunteers, next);
  };

  const sendAvailabilityPoll = (
    eventRef: string,
    eventTitle: string,
    eventDate: string,
    location: string
  ) => {
    const activeVols = ngoVolunteers.filter((v) => v.status === "Active");
    const newPolls: VolunteerPollEntry[] = activeVols.map((v) => ({
      pollId: `POLL-${Math.floor(100 + Math.random() * 900)}-${v.id}`,
      eventRef,
      eventTitle,
      eventDate,
      location,
      volunteerId: v.id,
      volunteerName: v.name,
      serviceArea: v.preferredAreas,
      availability: "Available",
      note: "Polled by NGO coordinator",
    }));
    const next = [...newPolls, ...pollResponses];
    setPollResponses(next);
    persist(STORAGE_KEYS.polls, next);
    pushNotification({
      eventTitle: "Volunteer Availability Poll Sent",
      message: `Polled ${activeVols.length} active volunteers for ${eventTitle}.`,
      senderRole: "NGO",
      recipientRole: "volunteer",
      relatedEventId: eventRef,
      targetPath: "/dashboard",
      category: "volunteer_poll",
    });
  };

  const updatePollResponse = (
    pollId: string,
    availability: VolunteerPollEntry["availability"],
    note?: string,
    serviceArea?: string
  ) => {
    let volName = "Volunteer";
    const next = pollResponses.map((p) => {
      if (p.pollId === pollId) {
        volName = p.volunteerName;
        return {
          ...p,
          availability,
          note: note !== undefined ? note : p.note,
          serviceArea: serviceArea !== undefined ? serviceArea : p.serviceArea,
        };
      }
      return p;
    });
    setPollResponses(next);
    persist(STORAGE_KEYS.polls, next);
    pushNotification({
      eventTitle: "Volunteer Availability Response",
      message: `${volName} responded "${availability}" to availability poll.`,
      senderRole: "Volunteer",
      recipientRole: "ngo_trust",
      relatedEventId: pollId,
      targetPath: "/dashboard",
      category: "volunteer_poll",
    });
  };

  const acceptAndAssignNgo = (
    recordId: string,
    allocation: Omit<NgoAllocationRecord, "allocationId" | "otpInitiated" | "otpVerified">
  ) => {
    const newAlloc: NgoAllocationRecord = {
      ...allocation,
      allocationId: `ALC-${Math.floor(100 + Math.random() * 900)}`,
      otpInitiated: false,
      otpVerified: false,
      volunteerActivityStatus: "Assignment received",
    };
    const next = mahalEvents.map((ev) =>
      ev.id === recordId
        ? {
            ...ev,
            status: "NGO Assigned" as const,
            allocations: [...ev.allocations, newAlloc],
          }
        : ev
    );
    setMahalEvents(next);
    persist(STORAGE_KEYS.mahalEvents, next);
    appendAudit(
      allocation.ngoName,
      "Accepted Capability & Assigned Volunteer Head",
      `${recordId} → ${allocation.volunteerHeadName} (${allocation.allocatedQuantity} meals)`
    );
    pushNotification({
      eventTitle: "NGO Accepted & Assigned Volunteer Leader",
      message: `${allocation.ngoName} assigned ${allocation.volunteerHeadName} for ~${allocation.allocatedQuantity} meals.`,
      senderRole: "NGO",
      recipientRole: "mahal_manager",
      relatedEventId: recordId,
      targetPath: "/dashboard",
      category: "allocation",
    });
  };

  const updateVolunteerActivityStatus = (
    recordId: string,
    allocationId: string,
    activityStatus: NonNullable<NgoAllocationRecord["volunteerActivityStatus"]>
  ) => {
    const next = mahalEvents.map((ev) =>
      ev.id === recordId
        ? {
            ...ev,
            allocations: ev.allocations.map((a) =>
              a.allocationId === allocationId
                ? { ...a, volunteerActivityStatus: activityStatus }
                : a
            ),
          }
        : ev
    );
    setMahalEvents(next);
    persist(STORAGE_KEYS.mahalEvents, next);
    showToast("Activity Status Updated", activityStatus);
  };

  const recordInspectionAndDistribution = (
    recordId: string,
    allocationId: string,
    outcome: "Suitable (Accepted)" | "Refused (Unsuitable)",
    inspectionNote: string,
    destination: string
  ) => {
    const next = mahalEvents.map((ev) => {
      if (ev.id !== recordId) return ev;
      return {
        ...ev,
        status:
          outcome === "Suitable (Accepted)" &&
          ev.allocations.every((a) =>
            a.allocationId === allocationId ? true : a.distributionAcknowledged
          )
            ? ("Closed" as const)
            : ev.status,
        allocations: ev.allocations.map((a) =>
          a.allocationId === allocationId
            ? {
                ...a,
                foodInspectionOutcome: outcome,
                inspectionNote,
                distributionDestination: destination,
                distributionAcknowledged: true,
                volunteerActivityStatus: "Distribution completed" as const,
              }
            : a
        ),
      };
    });
    setMahalEvents(next);
    persist(STORAGE_KEYS.mahalEvents, next);
    appendAudit(
      session?.name ?? "NGO",
      `Recorded Food Inspection (${outcome}) & Distribution Acknowledgment`,
      allocationId
    );
    pushNotification({
      eventTitle: "Distribution Completed & Acknowledged",
      message: `${allocationId}: ${outcome} — ${destination || "Beneficiary network"}.`,
      senderRole: "NGO / Volunteer",
      recipientRole: "mahal_manager",
      relatedEventId: recordId,
      targetPath: "/dashboard",
      category: "distribution",
    });
  };

  const toggleCurrentNgoPublicConsent = (ngoId: string) => {
    const next = ngos.map((n) =>
      n.id === ngoId ? { ...n, publicListingConsent: !n.publicListingConsent } : n
    );
    setNgos(next);
    persist(STORAGE_KEYS.ngos, next);
  };

  const decideNgoApplication = (
    ngoId: string,
    decision: ApprovedNgo["status"],
    remarks: string
  ) => {
    const next = ngos.map((n) =>
      n.id === ngoId
        ? {
            ...n,
            status: decision,
            approved: decision === "Approved",
            ocr: {
              ...n.ocr,
              verifierRemarks: remarks || n.ocr.verifierRemarks,
              reviewedAtIST: `${formatISTTimestamp()} IST`,
            },
          }
        : n
    );
    setNgos(next);
    persist(STORAGE_KEYS.ngos, next);
    appendAudit(session?.name ?? "Admin", `NGO Decision: ${decision}`, ngoId, remarks);
    pushNotification({
      eventTitle: `NGO Verification Decision: ${decision}`,
      message: `Admin updated ${ngoId} to "${decision}". ${remarks}`,
      senderRole: "Admin",
      recipientRole: "ngo_trust",
      relatedEventId: ngoId,
      targetPath: "/dashboard",
      category: "registration",
    });
  };

  const decideMahalApplication = (
    mahalId: string,
    decision: MahalVenueApplication["status"],
    remarks: string
  ) => {
    const next = mahalApplications.map((m) =>
      m.id === mahalId
        ? {
            ...m,
            status: decision,
            ocr: {
              ...m.ocr,
              verifierRemarks: remarks || m.ocr.verifierRemarks,
              reviewedAtIST: `${formatISTTimestamp()} IST`,
            },
          }
        : m
    );
    setMahalApplications(next);
    persist(STORAGE_KEYS.mahalApps, next);
    appendAudit(session?.name ?? "Admin", `Mahal Decision: ${decision}`, mahalId, remarks);
    pushNotification({
      eventTitle: `Mahal Verification Decision: ${decision}`,
      message: `Admin updated ${mahalId} to "${decision}".`,
      senderRole: "Admin",
      recipientRole: "mahal_manager",
      relatedEventId: mahalId,
      targetPath: "/dashboard",
      category: "registration",
    });
  };

  const toggleNgoDirectoryConsent = (ngoId: string) => {
    toggleCurrentNgoPublicConsent(ngoId);
    appendAudit(session?.name ?? "Admin", "Toggled NGO Public Directory Visibility", ngoId);
  };

  const awardRecognition = (
    type: "ngo" | "mahal",
    orgId: string,
    badgeTitle: string
  ) => {
    if (type === "ngo") {
      const next = ngos.map((n) =>
        n.id === orgId
          ? {
              ...n,
              trustScore: Math.min(100, n.trustScore + 2),
              recognitions: [...n.recognitions, badgeTitle],
            }
          : n
      );
      setNgos(next);
      persist(STORAGE_KEYS.ngos, next);
    } else {
      const next = mahalApplications.map((m) =>
        m.id === orgId
          ? {
              ...m,
              trustScore: Math.min(100, m.trustScore + 2),
              recognitions: [...m.recognitions, badgeTitle],
            }
          : m
      );
      setMahalApplications(next);
      persist(STORAGE_KEYS.mahalApps, next);
    }
    appendAudit(session?.name ?? "Admin", `Awarded Recognition: ${badgeTitle}`, orgId);
    showToast("Recognition Awarded", `${badgeTitle} granted to ${orgId}.`);
  };

  const updateIssueStatus = (
    issueId: string,
    status: IssueReport["status"],
    adminRemarks: string
  ) => {
    const next = issueReports.map((i) =>
      i.issueId === issueId ? { ...i, status, adminRemarks } : i
    );
    setIssueReports(next);
    persist(STORAGE_KEYS.issues, next);
    appendAudit(session?.name ?? "Admin", `Updated Issue ${status}`, issueId, adminRemarks);
    showToast("Issue Updated", `${issueId} marked ${status}.`);
  };

  const submitIssueReport = (
    issue: Omit<IssueReport, "issueId" | "submittedAtIST" | "status">
  ) => {
    const issueId = `ISS-2026-${Math.floor(100 + Math.random() * 900)}`;
    const next: IssueReport[] = [
      {
        ...issue,
        issueId,
        submittedAtIST: `${formatISTTimestamp()} IST`,
        status: "Submitted",
      },
      ...issueReports,
    ];
    setIssueReports(next);
    persist(STORAGE_KEYS.issues, next);
    pushNotification({
      eventTitle: "New Issue Report Submitted",
      message: `${issue.reporterRole} submitted ${issueId}: ${issue.category}`,
      senderRole: issue.reporterRole,
      recipientRole: "admin",
      relatedEventId: issue.relatedRef,
      targetPath: "/dashboard",
      category: "registration",
    });
    return issueId;
  };

  const addIndividualReport = (report: IndividualDonationReport) => {
    const next = [report, ...individualReports];
    setIndividualReports(next);
    persist(STORAGE_KEYS.individualReports, next);
    showToast("Donation Report Created", `Report ID ${report.reportId} generated.`);
  };

  const verifyIndividualReportOtp = (reportId: string) => {
    const next = individualReports.map((r) =>
      r.reportId === reportId
        ? { ...r, emailOtpStatus: "Verified via Email OTP" as const }
        : r
    );
    setIndividualReports(next);
    persist(STORAGE_KEYS.individualReports, next);
    showToast("Email OTP Verified", `Individual report ${reportId} handover confirmed.`);
  };

  const submitMahalRegistration = (
    app: MahalVenueApplication,
    agreementRecord?: SignedAgreementRecord
  ) => {
    const next = [app, ...mahalApplications];
    setMahalApplications(next);
    persist(STORAGE_KEYS.mahalApps, next);
    if (agreementRecord) {
      saveSignedAgreement(agreementRecord);
    }
    appendAudit(
      app.managerName,
      "Submitted Mahal Registration & Supporting Documents",
      app.id
    );
    pushNotification({
      eventTitle: "New Mahal Registration Submitted",
      message: `${app.mahalName} (${app.district}) submitted ${app.uploadedDocuments?.length ?? 0} documents for Admin & OCR review.`,
      senderRole: "Mahal Manager",
      recipientRole: "admin",
      relatedEventId: app.id,
      targetPath: "/dashboard",
      category: "registration",
    });
  };

  const submitNgoRegistration = (
    ngo: ApprovedNgo,
    agreementRecord?: SignedAgreementRecord
  ) => {
    const next = [ngo, ...ngos];
    setNgos(next);
    persist(STORAGE_KEYS.ngos, next);
    if (agreementRecord) {
      saveSignedAgreement(agreementRecord);
    }
    appendAudit(
      ngo.representativeName ?? ngo.name,
      "Submitted NGO Registration & Certificates",
      ngo.id
    );
    pushNotification({
      eventTitle: "New NGO Registration Submitted",
      message: `${ngo.name} (${ngo.district}) uploaded certificates & signed agreement for Admin review.`,
      senderRole: "NGO",
      recipientRole: "admin",
      relatedEventId: ngo.id,
      targetPath: "/dashboard",
      category: "registration",
    });
  };

  return (
    <AuthContext.Provider
      value={{
        hydrated,
        session,
        signedAgreement,
        ngoSignedAgreement,
        agreementHistory,
        metricPreviewState,
        ngos,
        mahalApplications,
        mahalEvents,
        ngoVolunteers,
        pollResponses,
        issueReports,
        auditLogs,
        notifications,
        toastMessage,
        individualReports,
        login,
        logout,
        updateProfile,
        dismissToast: () => setToastMessage(null),
        markNotificationRead,
        markAllNotificationsRead,
        saveSignedAgreement,
        changeMahalManager,
        setMetricPreviewState,
        addMahalEvent,
        signClientEventAgreement,
        declineClientEventAgreement,
        sendPreEventAlert,
        submitEventSurplusReport,
        submitNoSurplusReport,
        submitManualSurplusReport,
        initiateEmailOtp,
        verifyManagerOtpAndHandover,
        releaseNoShowAllocation,
        addNgoVolunteer,
        toggleVolunteerStatus,
        sendAvailabilityPoll,
        updatePollResponse,
        acceptAndAssignNgo,
        updateVolunteerActivityStatus,
        recordInspectionAndDistribution,
        toggleCurrentNgoPublicConsent,
        decideNgoApplication,
        decideMahalApplication,
        toggleNgoDirectoryConsent,
        awardRecognition,
        updateIssueStatus,
        submitIssueReport,
        addIndividualReport,
        verifyIndividualReportOtp,
        submitMahalRegistration,
        submitNgoRegistration,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return ctx;
}
