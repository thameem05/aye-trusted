import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatISTTimestamp(isoDate?: string): string {
  const date = isoDate ? new Date(isoDate) : new Date();
  return new Intl.DateTimeFormat("en-IN", {
    timeZone: "Asia/Kolkata",
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  }).format(date);
}

export function generateFormattedEventId(
  eventType: string,
  mahalCode = "SK14",
  eventDate = "2026-12-20"
): string {
  const words = eventType
    .trim()
    .toUpperCase()
    .replace(/[^A-Z\s]/g, "")
    .split(/\s+/)
    .filter(Boolean);
  const prefix =
    words.length >= 2
      ? `${words[0][0]}${words[1][0]}`
      : words.length === 1 && words[0].length >= 2
      ? words[0].slice(0, 2)
      : "EV";
  const parts = eventDate.split("-");
  const ddmmyy =
    parts.length === 3
      ? `${parts[2]}${parts[1]}${parts[0].slice(2)}`
      : "201226";
  const seq = String(Math.floor(100 + Math.random() * 899));
  return `${prefix}-${mahalCode}-${ddmmyy}-${seq}`;
}

export async function generateDocumentHash(payload: string): Promise<string> {
  if (typeof window !== "undefined" && window.crypto?.subtle) {
    const encoder = new TextEncoder();
    const data = encoder.encode(payload);
    const hashBuffer = await window.crypto.subtle.digest("SHA-256", data);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    return hashArray.map((b) => b.toString(16).padStart(2, "0")).join("");
  }
  // Deterministic fallback if crypto.subtle is unavailable
  let h = 2166136261;
  for (let i = 0; i < payload.length; i++) {
    h ^= payload.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return `sha256-mock-${(h >>> 0).toString(16).padStart(8, "0")}a9e4c17f8b2d`;
}
