/**
 * AYE TRUSTED — Frontend API Integration Layer
 * ------------------------------------------------------------------
 * Prepared for seamless integration with the Express + Supabase backend.
 * Currently operates in frontend-only demo mode using client state/localStorage
 * without exposing any backend service-role keys or SMTP secrets.
 */

export const API_ENDPOINTS = {
  auth: {
    login: "/api/auth/login",
    registerMahal: "/api/auth/register/mahal",
    registerNgo: "/api/auth/register/ngo",
    sendEmailOtp: "/api/auth/email-otp/send",
    verifyEmailOtp: "/api/auth/email-otp/verify",
    forgotPassword: "/api/auth/forgot-password",
    resetPassword: "/api/auth/reset-password",
    logout: "/api/auth/logout",
  },
  public: {
    impactMetrics: "/api/public/impact-metrics",
    ngoDirectory: "/api/public/ngo-directory",
    individualDonation: "/api/public/individual-donations",
  },
  admin: {
    pendingMahals: "/api/admin/mahals/pending",
    pendingNgos: "/api/admin/ngos/pending",
    ocrReview: "/api/admin/ocr-reviews",
    issues: "/api/admin/issues",
    trustRecognition: "/api/admin/trust-recognition",
    liveEvents: "/api/admin/events",
  },
  mahal: {
    events: "/api/mahal/events",
    preFoodAlert: "/api/mahal/events/:eventId/pre-alert",
    surplusReport: "/api/mahal/events/:eventId/surplus",
    manualSurplus: "/api/mahal/manual-surplus",
    initiatePickupOtp: "/api/mahal/allocations/:allocationId/otp/send",
    verifyPickupOtp: "/api/mahal/allocations/:allocationId/otp/verify",
  },
  ngo: {
    volunteers: "/api/ngo/volunteers",
    availabilityPolls: "/api/ngo/polls",
    foodResponses: "/api/ngo/responses",
    assignments: "/api/ngo/assignments",
    distributions: "/api/ngo/distributions",
  },
  notifications: {
    list: "/api/notifications",
    markRead: "/api/notifications/:id/read",
    markAllRead: "/api/notifications/read-all",
  },
} as const;

export const BACKEND_INTEGRATION_STATUS = {
  mode: "Frontend Demo Mode (localStorage)",
  supabaseConfigured: Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL),
  expressBaseUrl: process.env.NEXT_PUBLIC_API_BASE_URL ?? "Not connected (Mock active)",
};
