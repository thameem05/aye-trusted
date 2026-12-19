"use client";

import React from "react";
import { FileUp, CheckCircle2, X } from "lucide-react";
import { Badge } from "@/components/ui/badge";

interface DocumentUploadFieldProps {
  id: string;
  label: string;
  requirement: "Required" | "Conditional" | "Optional";
  hint?: string;
  accept?: string;
  multiple?: boolean;
  fileNames: string[];
  onFilesChange: (names: string[]) => void;
}

export function DocumentUploadField({
  id,
  label,
  requirement,
  hint,
  accept = ".pdf,.jpg,.jpeg,.png",
  multiple = false,
  fileNames,
  onFilesChange,
}: DocumentUploadFieldProps) {
  const hasFiles = fileNames.length > 0;

  return (
    <div
      className={`rounded-xl border p-3.5 transition-colors ${
        hasFiles
          ? "border-emerald-300 bg-emerald-50/40"
          : "border-slate-200 bg-slate-50/70"
      }`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <label htmlFor={id} className="text-xs font-bold text-slate-900">
          {label}
          {requirement === "Required" && <span className="text-rose-600"> *</span>}
        </label>
        <Badge
          variant={
            requirement === "Required"
              ? "rose"
              : requirement === "Conditional"
              ? "amber"
              : "slate"
          }
          className="text-[10px]"
        >
          {requirement}
        </Badge>
      </div>

      {hint && <p className="mt-0.5 text-[11px] text-slate-500">{hint}</p>}

      <div className="mt-2.5 flex flex-wrap items-center gap-2">
        <label
          htmlFor={id}
          className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 cursor-pointer"
        >
          <FileUp className="h-3.5 w-3.5 text-emerald-700" />
          <span>{hasFiles ? "Replace File(s)" : "Choose File(s)"}</span>
        </label>
        <input
          id={id}
          type="file"
          accept={accept}
          multiple={multiple}
          className="sr-only"
          onChange={(e) => {
            const files = Array.from(e.target.files ?? []);
            if (files.length > 0) {
              onFilesChange(files.map((f) => f.name));
            }
          }}
        />

        {hasFiles && (
          <div className="flex flex-wrap items-center gap-1.5">
            {fileNames.map((fn) => (
              <span
                key={fn}
                className="inline-flex items-center gap-1 rounded-md border border-emerald-200 bg-white px-2 py-1 font-mono text-[11px] text-emerald-900"
              >
                <CheckCircle2 className="h-3 w-3 text-emerald-700" />
                <span className="max-w-[180px] truncate">{fn}</span>
              </span>
            ))}
            <button
              type="button"
              onClick={() => onFilesChange([])}
              aria-label={`Clear ${label}`}
              className="rounded p-1 text-slate-400 hover:bg-slate-200 hover:text-slate-700 cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
