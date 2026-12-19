export type UserRole = "admin" | "mahal_manager" | "ngo_trust" | "volunteer";

export type MetricPreviewState = "live" | "zero_events" | "loading" | "unavailable";

export interface ImpactMetric {
  metric_key: string;
  label: string;
  metric_value: number;
  unit?: string;
  as_of_timestamp: string;
  timezone: "Asia/Kolkata";
  formatted_ist: string;
  definition: string;
  category: "primary" | "extended";
  subtext?: string;
}

export interface MockUserSession {
  id: string;
  role: UserRole;
  roleLabel: string;
  name: string;
  email: string;
  organizationId: string;
  organizationName: string;
  district: string;
  isDemo: boolean;
  loggedInAt: string;
}

export interface SignedAgreementRecord {
  agreementId: string;
  roleType: "mahal_manager" | "ngo_trust";
  version: string;
  signerId: string;
  signerName: string;
  organizationId: string;
  organizationName: string;
  acceptedTermsAt: string;
  signedAt: string;
  signedAtIST: string;
  signatureDataUrl: string;
  integrityHash: string;
  status: "Signed" | "Superseded";
}

export interface OcrVerificationInfo {
  documentName: string;
  processingStatus: "Processed" | "Requires Manual Review" | "Pending";
  extractionConfidence: number; // % confidence
  fieldMatchPercentage: number; // % agreement with applicant fields (distinct metric)
  mismatches: string[];
  extractedSummary: {
    orgName: string;
    regNumber: string;
    address: string;
  };
  verifierRemarks?: string;
  reviewedAtIST?: string;
}

export interface UploadedDocMeta {
  label: string;
  fileName: string;
  required: boolean;
}

export interface ApprovedNgo {
  id: string;
  name: string;
  registrationType: string;
  registrationNumber?: string;
  registrationDate?: string;
  district: string;
  town: string;
  pinCode?: string;
  serviceAreas: string[];
  capacityMealsPerDay: number;
  transportFacilities?: string;
  activeVolunteers: number;
  approved: boolean;
  status: "Approved" | "Pending Verification" | "Correction Required" | "Suspended";
  publicListingConsent: boolean;
  ngoAgreementSigned: boolean;
  emailMask: string;
  contactPhone?: string;
  representativeName?: string;
  representativeDesignation?: string;
  representativeEmail?: string;
  representativePhone?: string;
  responseWindow: string;
  lat: number;
  lng: number;
  description: string;
  trustScore: number;
  recognitions: string[];
  uploadedDocuments?: UploadedDocMeta[];
  ocr: OcrVerificationInfo;
}

export interface MahalVenueApplication {
  id: string;
  mahalName: string;
  registrationNumber?: string;
  managerName: string;
  designation?: string;
  ownerName?: string;
  ownerEmail?: string;
  ownerPhone?: string;
  district: string;
  town: string;
  pinCode?: string;
  email: string;
  phone?: string;
  capacitySeats: number;
  lat: number;
  lng: number;
  status: "Pending Verification" | "Correction Required" | "Approved" | "Suspended";
  submittedAtIST: string;
  trustScore: number;
  recognitions: string[];
  photoNames?: string[];
  uploadedDocuments?: UploadedDocMeta[];
  ocr: OcrVerificationInfo;
}

export type ClientAgreementStatus =
  | "pending_client_signature"
  | "signed_event_created"
  | "declined_no_event_id";

export interface NgoAllocationRecord {
  allocationId: string;
  ngoId: string;
  ngoName: string;
  ngoContact: string;
  allocatedQuantity: number;
  volunteerHeadName: string;
  volunteerHeadEmail: string;
  volunteerHeadMobile: string;
  teamMemberCount: number;
  expectedArrivalTime: string;
  otpInitiated: boolean;
  otpCodeHashHint?: string; // Never exposed to Manager; visible in NGO/Leader inbox
  otpPlainForLeaderInbox?: string;
  otpVerified: boolean;
  volunteerActivityStatus?:
    | "Assignment received"
    | "Collection started"
    | "Food collected"
    | "Food handover completed"
    | "Distribution completed";
  foodInspectionOutcome?: "Suitable (Accepted)" | "Refused (Unsuitable)";
  inspectionNote?: string;
  handedOverQuantity?: number;
  distributionDestination?: string;
  distributionAcknowledged?: boolean;
}

export interface MahalEventRecord {
  id: string; // Internal booking/request ref (NOT an Event ID)
  mahalId: string;
  mahalName: string;
  district: string;
  lat: number;
  lng: number;
  eventType: string;
  eventTitle: string;
  eventDate: string;
  startTime: string;
  expectedClosingTime: string;
  catererDetails?: string;
  clientName: string;
  clientMobile: string;
  clientEmail: string;
  clientConsent: "pending" | "agreed" | "declined";
  clientAgreementStatus: ClientAgreementStatus;
  clientSignatureDataUrl?: string;
  clientSignedAtIST?: string;
  clientIntegrityHash?: string;
  eventId: string | null; // ONLY when client signed
  surplusReportId: string | null; // ONLY for manual surplus-only route
  preAlertStatus: "Not Applicable" | "Pending" | "Sent" | "Alert Overdue";
  preAlertSentAtIST?: string;
  surplusStatus: "Pending" | "Available" | "No Surplus";
  foodItems?: string;
  estimatedMeals: number; // Collected at surplus report stage, not registration
  foodPrepTime?: string;
  storageCondition?: string;
  collectionReadiness?: "Ready for collection" | "Not yet ready";
  collectionDeadline?: string;
  remarks?: string;
  status:
    | "Agreement Awaiting Client"
    | "Client Declined"
    | "Confirmed"
    | "NGO Alert Sent"
    | "No Surplus Reported"
    | "Collection Request Published"
    | "NGO Assigned"
    | "Email OTP Pending"
    | "Collection Partially Completed"
    | "Closed"
    | "Manual Surplus Report Submitted";
  allocations: NgoAllocationRecord[];
}

export interface NgoVolunteer {
  id: string;
  ngoId: string;
  name: string;
  contact: string;
  email: string;
  identityCheckStatus: "Verified by NGO" | "Pending Check";
  preferredAreas: string;
  vehicle: string;
  emergencyContact: string;
  status: "Active" | "Inactive" | "On Pickup";
}

export interface VolunteerPollEntry {
  pollId: string;
  eventRef: string;
  eventTitle: string;
  eventDate: string;
  location: string;
  volunteerId: string;
  volunteerName: string;
  serviceArea: string;
  availability: "Available" | "Not Available" | "No Response";
  note?: string;
}

export interface IssueReport {
  issueId: string;
  reporterRole: "Mahal Manager" | "NGO" | "Volunteer";
  reporterName: string;
  relatedRef: string;
  category: string;
  description: string;
  submittedAtIST: string;
  status: "Submitted" | "Under Review" | "Action Required" | "Resolved" | "Closed";
  adminRemarks?: string;
}

export interface AuditLogEntry {
  id: string;
  actor: string;
  action: string;
  target: string;
  reason?: string;
  timestampIST: string;
}

export interface AppNotification {
  id: string;
  eventTitle: string;
  message: string;
  senderRole: string;
  recipientRole: UserRole | "all";
  relatedEventId?: string;
  targetPath: string;
  timestampIST: string;
  read: boolean;
  category:
    | "registration"
    | "pre_food_alert"
    | "surplus_report"
    | "volunteer_poll"
    | "allocation"
    | "otp"
    | "distribution"
    | "cancellation";
}

export interface IndividualDonationReport {
  reportId: string;
  donorName: string;
  contactMasked: string;
  district: string;
  locality: string;
  lat: number;
  lng: number;
  foodItems: string[];
  estimatedMeals: number;
  preparedAt: string;
  storageDeclaration: string;
  collectionWindow: string;
  notes: string;
  createdAtIST: string;
  emailOtpStatus: "Pending Email OTP" | "Verified via Email OTP";
}
