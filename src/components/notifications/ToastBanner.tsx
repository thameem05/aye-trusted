"use client";

import React from "react";
import { CheckCircle2, X } from "lucide-react";
import { useAuth } from "@/context/AuthContext";

export function ToastBanner() {
  const { toastMessage, dismissToast } = useAuth();

  if (!toastMessage) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-4 right-4 z-50 max-w-sm rounded-2xl border border-emerald-300 bg-emerald-950 p-4 text-white shadow-2xl"
    >
      <div className="flex items-start gap-3">
        <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-amber-300" />
        <div className="min-w-0 flex-1 space-y-0.5">
          <p className="text-xs font-bold text-white">{toastMessage.title}</p>
          <p className="text-[11px] leading-snug text-emerald-100">
            {toastMessage.detail}
          </p>
        </div>
        <button
          type="button"
          onClick={dismissToast}
          aria-label="Dismiss toast"
          className="rounded p-1 text-emerald-200 hover:bg-emerald-900 cursor-pointer"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
