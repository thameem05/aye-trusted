import React from "react";
import Link from "next/link";
import { Leaf, Mail, ShieldCheck, PhoneCall, MapPin } from "lucide-react";

export function Footer() {
  return (
    <footer className="mt-auto border-t border-slate-200 bg-slate-900 text-slate-300">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-4">
          {/* Brand & Mission */}
          <div className="space-y-3">
            <div className="flex items-center gap-2.5 text-white">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-600 text-white">
                <Leaf className="h-4 w-4" />
              </span>
              <span className="text-base font-extrabold tracking-tight">
                AYE TRUSTED
              </span>
            </div>
            <p className="text-sm leading-relaxed text-slate-400">
              A civic surplus-food rescue network connecting wedding halls (Mahals),
              organised functions, and families with verified charitable NGOs across
              Tamil Nadu, India.
            </p>
            <div className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-950/60 px-3 py-1 text-xs font-medium text-emerald-300">
              <MapPin className="h-3.5 w-3.5" />
              Tamil Nadu Civic Food-Rescue Initiative
            </div>
          </div>

          {/* Platform Links */}
          <div className="space-y-3">
            <h4 className="text-sm font-bold uppercase tracking-wider text-white">
              Platform Flows
            </h4>
            <ul className="space-y-2 text-sm">
              <li>
                <Link href="/donate-food" className="hover:text-emerald-300 transition-colors">
                  Donate Surplus Food (Family / Individual)
                </Link>
              </li>
              <li>
                <Link href="/how-it-works" className="hover:text-emerald-300 transition-colors">
                  How It Works &amp; Dual Workflow
                </Link>
              </li>
              <li>
                <Link href="/ngo-directory" className="hover:text-emerald-300 transition-colors">
                  Public NGO Directory
                </Link>
              </li>
              <li>
                <Link href="/our-impact" className="hover:text-emerald-300 transition-colors">
                  Our Impact &amp; Definitions
                </Link>
              </li>
              <li>
                <Link href="/agreement" className="hover:text-emerald-300 transition-colors">
                  Manager Agreement &amp; Signature
                </Link>
              </li>
            </ul>
          </div>

          {/* Governance & Safety */}
          <div className="space-y-3">
            <h4 className="text-sm font-bold uppercase tracking-wider text-white">
              Privacy, Terms &amp; Safety
            </h4>
            <ul className="space-y-2.5 text-sm text-slate-400">
              <li id="privacy-notice">
                <span className="font-semibold text-slate-200">Privacy Notice:</span>{" "}
                Donor mobile numbers &amp; private emails are never publicly displayed;
                only approved NGOs with explicit listing consent appear in the public
                directory.
              </li>
              <li id="food-safety">
                <span className="font-semibold text-slate-200">Food-Safety Guidance:</span>{" "}
                Accepts only unserved, freshly prepared food stored in clean covered
                vessels. Handovers are confirmed via Email (SMTP) OTP.
              </li>
              <li>
                <Link href="/agreement" className="text-emerald-300 hover:underline">
                  View Platform Terms &amp; Conditions
                </Link>
              </li>
            </ul>
          </div>

          {/* Project Contacts */}
          <div className="space-y-3">
            <h4 className="text-sm font-bold uppercase tracking-wider text-white">
              Project Contacts
            </h4>
            <ul className="space-y-2.5 text-sm text-slate-400">
              <li className="flex items-start gap-2">
                <Mail className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                <span>
                  Coordination Desk:{" "}
                  <a
                    href="mailto:support@ayetrusted.org"
                    className="text-slate-200 hover:text-emerald-300"
                  >
                    support@ayetrusted.org
                  </a>
                </span>
              </li>
              <li className="flex items-start gap-2">
                <PhoneCall className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                <span>Tamil Nadu Surplus Helpdesk: +91 44 4012 8890 (Demo)</span>
              </li>
              <li className="flex items-start gap-2">
                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
                <span>
                  Frontend-only interactive demonstration. All figures shown are
                  mock/demo records.
                </span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-3 border-t border-slate-800 pt-6 text-xs text-slate-500 sm:flex-row sm:items-center">
          <p>© 2026 AYE TRUSTED — Surplus Food Rescue Network, Tamil Nadu.</p>
          <p>Timezone Standard: Asia/Kolkata (IST) • Email (SMTP) OTP Verification</p>
        </div>
      </div>
    </footer>
  );
}
