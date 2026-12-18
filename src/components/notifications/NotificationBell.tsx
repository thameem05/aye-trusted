"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Bell, CheckCheck, Circle, ArrowRight } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { cn } from "@/lib/utils";

export function NotificationBell() {
  const router = useRouter();
  const {
    session,
    notifications,
    markNotificationRead,
    markAllNotificationsRead,
  } = useAuth();
  const [open, setOpen] = useState(false);

  const visibleNotifications = useMemo(() => {
    if (!session) return [];
    return notifications.filter(
      (n) => n.recipientRole === session.role || n.recipientRole === "all"
    );
  }, [notifications, session]);

  const unreadCount = useMemo(
    () => visibleNotifications.filter((n) => !n.read).length,
    [visibleNotifications]
  );

  if (!session) return null;

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-label={`Notifications (${unreadCount} unread)`}
        aria-expanded={open}
        className="relative inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 cursor-pointer"
      >
        <Bell className="h-4 w-4" />
        {unreadCount > 0 && (
          <span className="absolute -right-1.5 -top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-amber-500 px-1 text-[10px] font-extrabold text-slate-950">
            {unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div
          role="dialog"
          aria-label="Recent notifications"
          className="fixed inset-x-3 top-16 sm:absolute sm:inset-auto sm:right-0 sm:mt-2 sm:w-96 rounded-2xl border border-slate-200 bg-white shadow-xl z-50"
        >
          <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3">
            <div>
              <p className="text-xs font-extrabold text-slate-900">
                Notifications ({unreadCount} unread)
              </p>
              <p className="text-[11px] text-slate-500">{session.roleLabel} Inbox</p>
            </div>
            {unreadCount > 0 && (
              <button
                type="button"
                onClick={markAllNotificationsRead}
                className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-bold text-emerald-700 hover:bg-emerald-50 cursor-pointer"
              >
                <CheckCheck className="h-3.5 w-3.5" />
                Mark all read
              </button>
            )}
          </div>

          <div className="max-h-80 overflow-y-auto divide-y divide-slate-100">
            {visibleNotifications.length === 0 ? (
              <p className="px-4 py-6 text-center text-xs text-slate-500">
                No notifications for this role yet.
              </p>
            ) : (
              visibleNotifications.slice(0, 8).map((n) => (
                <button
                  key={n.id}
                  type="button"
                  onClick={() => {
                    markNotificationRead(n.id);
                    setOpen(false);
                    router.push(n.targetPath);
                  }}
                  className={cn(
                    "w-full text-left px-4 py-3 transition-colors hover:bg-slate-50 cursor-pointer",
                    !n.read && "bg-emerald-50/40"
                  )}
                >
                  <div className="flex items-start gap-2.5">
                    <Circle
                      className={cn(
                        "mt-1 h-2 w-2 shrink-0",
                        n.read
                          ? "fill-slate-300 text-slate-300"
                          : "fill-emerald-600 text-emerald-600"
                      )}
                    />
                    <div className="min-w-0 flex-1 space-y-0.5">
                      <div className="flex items-center justify-between gap-2">
                        <p className="truncate text-xs font-bold text-slate-900">
                          {n.eventTitle}
                        </p>
                        {n.relatedEventId && (
                          <span className="shrink-0 font-mono text-[10px] text-emerald-700">
                            {n.relatedEventId}
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] leading-snug text-slate-600">
                        {n.message}
                      </p>
                      <p className="text-[10px] text-slate-400">{n.timestampIST}</p>
                    </div>
                  </div>
                </button>
              ))
            )}
          </div>

          <div className="border-t border-slate-200 bg-slate-50 px-4 py-2.5 rounded-b-2xl">
            <Link
              href="/notifications"
              onClick={() => setOpen(false)}
              className="flex items-center justify-between text-xs font-bold text-emerald-700 hover:text-emerald-800"
            >
              <span>View Full Notification History</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
