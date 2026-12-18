"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Bell, CheckCheck, Circle, ArrowRight, LogIn } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { cn } from "@/lib/utils";

export default function NotificationsPage() {
  const router = useRouter();
  const {
    hydrated,
    session,
    notifications,
    markNotificationRead,
    markAllNotificationsRead,
  } = useAuth();
  const [filter, setFilter] = useState<"all" | "unread">("all");

  const visible = useMemo(() => {
    if (!session) return [];
    return notifications.filter((n) => {
      const roleMatch =
        n.recipientRole === session.role || n.recipientRole === "all";
      const readMatch = filter === "all" || !n.read;
      return roleMatch && readMatch;
    });
  }, [notifications, session, filter]);

  if (!hydrated) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-12 text-sm text-slate-500">
        Loading notifications...
      </div>
    );
  }

  if (!session) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center">
        <Card>
          <CardContent className="space-y-4 p-8">
            <Bell className="mx-auto h-10 w-10 text-emerald-700" />
            <h1 className="text-xl font-bold text-slate-900">
              Sign in to view your Notification History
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

  return (
    <div className="mx-auto max-w-4xl space-y-6 px-4 py-10 sm:px-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <Badge variant="emerald">{session.roleLabel} Notification Inbox</Badge>
          <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
            Notification History
          </h1>
          <p className="text-sm text-slate-600">
            Track registration approvals, pre-food alerts, surplus reports, volunteer
            polls, and Email OTP verifications.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div className="inline-flex rounded-lg border border-slate-200 bg-white p-1">
            <button
              type="button"
              onClick={() => setFilter("all")}
              className={cn(
                "rounded-md px-3 py-1.5 text-xs font-bold cursor-pointer",
                filter === "all" ? "bg-emerald-700 text-white" : "text-slate-600"
              )}
            >
              All
            </button>
            <button
              type="button"
              onClick={() => setFilter("unread")}
              className={cn(
                "rounded-md px-3 py-1.5 text-xs font-bold cursor-pointer",
                filter === "unread" ? "bg-emerald-700 text-white" : "text-slate-600"
              )}
            >
              Unread
            </button>
          </div>
          <Button size="sm" variant="outline" onClick={markAllNotificationsRead}>
            <CheckCheck className="h-4 w-4" />
            Mark All Read
          </Button>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">
            Activity Feed ({visible.length})
          </CardTitle>
          <CardDescription>
            Click any notification to mark it read and jump to the related module.
          </CardDescription>
        </CardHeader>
        <CardContent className="divide-y divide-slate-100">
          {visible.length === 0 ? (
            <p className="py-10 text-center text-sm text-slate-500">
              No notifications match this filter.
            </p>
          ) : (
            visible.map((n) => (
              <div
                key={n.id}
                className={cn(
                  "flex flex-col justify-between gap-3 py-4 sm:flex-row sm:items-center",
                  !n.read && "bg-emerald-50/30 -mx-4 px-4 rounded-xl"
                )}
              >
                <div className="flex items-start gap-3">
                  <Circle
                    className={cn(
                      "mt-1.5 h-2.5 w-2.5 shrink-0",
                      n.read
                        ? "fill-slate-300 text-slate-300"
                        : "fill-emerald-600 text-emerald-600"
                    )}
                  />
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-sm font-bold text-slate-900">
                        {n.eventTitle}
                      </p>
                      {n.relatedEventId && (
                        <Badge variant="slate" className="font-mono text-[10px]">
                          {n.relatedEventId}
                        </Badge>
                      )}
                      <Badge variant="emerald" className="text-[10px]">
                        From: {n.senderRole}
                      </Badge>
                    </div>
                    <p className="text-xs text-slate-600">{n.message}</p>
                    <p className="text-[11px] text-slate-400">{n.timestampIST}</p>
                  </div>
                </div>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    markNotificationRead(n.id);
                    router.push(n.targetPath);
                  }}
                >
                  Open
                  <ArrowRight className="h-3.5 w-3.5" />
                </Button>
              </div>
            ))
          )}
        </CardContent>
      </Card>
    </div>
  );
}
