"use client";

import React, { useMemo, useState } from "react";
import {
  Search,
  MapPin,
  Users,
  List,
  Map as MapIcon,
  ShieldCheck,
  HeartHandshake,
  CheckCircle2,
  X,
  Clock,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { TAMIL_NADU_DISTRICTS } from "@/lib/mock-data";
import type { ApprovedNgo } from "@/lib/types";
import { OsmMap } from "@/components/maps/OsmMap";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

const SERVICE_AREA_OPTIONS = [
  "All Service Areas",
  "Wedding / Mahal Surplus",
  "Family Functions",
  "Night Shelters",
  "Old Age Homes",
  "Children's Homes",
];

export default function NgoDirectoryPage() {
  const { ngos } = useAuth();
  const [search, setSearch] = useState("");
  const [selectedDistrict, setSelectedDistrict] = useState("All Districts");
  const [selectedService, setSelectedService] = useState("All Service Areas");
  const [viewMode, setViewMode] = useState<"list" | "map">("list");

  // Volunteer inquiry modal
  const [contactNgo, setContactNgo] = useState<ApprovedNgo | null>(null);
  const [volunteerName, setVolunteerName] = useState("");
  const [volunteerEmail, setVolunteerEmail] = useState("");
  const [volunteerNote, setVolunteerNote] = useState("");
  const [inquirySent, setInquirySent] = useState(false);

  // Strictly enforce ONLY approved NGOs with public listing consent
  const publicApprovedNgos = useMemo(
    () => ngos.filter((ngo) => ngo.approved && ngo.publicListingConsent),
    [ngos]
  );

  const filteredNgos = useMemo(() => {
    const q = search.trim().toLowerCase();
    return publicApprovedNgos.filter((ngo) => {
      const matchesDistrict =
        selectedDistrict === "All Districts" || ngo.district === selectedDistrict;
      const matchesService =
        selectedService === "All Service Areas" ||
        ngo.serviceAreas.includes(selectedService);
      const matchesQuery =
        !q ||
        ngo.name.toLowerCase().includes(q) ||
        ngo.district.toLowerCase().includes(q) ||
        ngo.town.toLowerCase().includes(q) ||
        ngo.description.toLowerCase().includes(q);
      return matchesDistrict && matchesService && matchesQuery;
    });
  }, [publicApprovedNgos, search, selectedDistrict, selectedService]);

  const handleVolunteerSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!volunteerName.trim() || !volunteerEmail.trim()) return;
    setInquirySent(true);
  };

  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 py-10 sm:px-6 sm:py-12">
      {/* Header */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-3xl space-y-2.5">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="emerald">
              <ShieldCheck className="h-3.5 w-3.5" />
              Approved &amp; Publicly Consented NGOs Only
            </Badge>
            <Badge variant="slate">Tamil Nadu</Badge>
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
            Public NGO Directory
          </h1>
          <p className="text-sm leading-relaxed text-slate-600 sm:text-base">
            Browse verified charitable trusts and NGOs across Tamil Nadu that have
            explicitly opted into public listing. Unapproved applicants and private
            shelters without listing consent are automatically excluded.
          </p>
        </div>

        {/* List / Map Toggle */}
        <div className="inline-flex self-start rounded-xl border border-slate-200 bg-white p-1 shadow-xs">
          <button
            type="button"
            onClick={() => setViewMode("list")}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-bold transition-colors cursor-pointer ${
              viewMode === "list"
                ? "bg-emerald-700 text-white"
                : "text-slate-600 hover:bg-slate-100"
            }`}
          >
            <List className="h-4 w-4" />
            List View ({filteredNgos.length})
          </button>
          <button
            type="button"
            onClick={() => setViewMode("map")}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-bold transition-colors cursor-pointer ${
              viewMode === "map"
                ? "bg-emerald-700 text-white"
                : "text-slate-600 hover:bg-slate-100"
            }`}
          >
            <MapIcon className="h-4 w-4" />
            Map View (OSM)
          </button>
        </div>
      </div>

      {/* Filters Bar */}
      <Card>
        <CardContent className="grid grid-cols-1 gap-3 p-4 sm:grid-cols-3 sm:p-5">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <Input
              aria-label="Search NGOs by name or town"
              placeholder="Search NGO name, town, or focus..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9"
            />
          </div>

          <select
            aria-label="Filter by District or Town"
            value={selectedDistrict}
            onChange={(e) => setSelectedDistrict(e.target.value)}
            className="flex min-h-11 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600"
          >
            <option value="All Districts">All Tamil Nadu Districts</option>
            {TAMIL_NADU_DISTRICTS.map((d) => (
              <option key={d.name} value={d.name}>
                {d.name}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by Service Area"
            value={selectedService}
            onChange={(e) => setSelectedService(e.target.value)}
            className="flex min-h-11 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600"
          >
            {SERVICE_AREA_OPTIONS.map((area) => (
              <option key={area} value={area}>
                {area}
              </option>
            ))}
          </select>
        </CardContent>
      </Card>

      {/* Content View: Map or List */}
      {viewMode === "map" ? (
        <div className="space-y-4">
          <OsmMap
            mode="directory"
            ngos={filteredNgos}
            heightClassName="h-[460px] sm:h-[520px]"
          />
          <p className="text-xs text-slate-500">
            Showing {filteredNgos.length} approved NGO(s) with public listing consent on
            OpenStreetMap. Tap any green marker for capacity and response window.
          </p>
        </div>
      ) : filteredNgos.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center space-y-3">
            <p className="font-bold text-slate-900">
              No public NGOs match your current filters
            </p>
            <p className="text-sm text-slate-600">
              Try clearing the search query or selecting &ldquo;All Tamil Nadu
              Districts&rdquo;.
            </p>
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setSearch("");
                setSelectedDistrict("All Districts");
                setSelectedService("All Service Areas");
              }}
            >
              Reset Filters
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {filteredNgos.map((ngo) => (
            <Card key={ngo.id} className="flex flex-col justify-between">
              <CardHeader className="space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <Badge variant="emerald">Approved • Public Consent</Badge>
                  <span className="font-mono text-[11px] text-slate-500">
                    {ngo.id}
                  </span>
                </div>
                <CardTitle className="text-lg">{ngo.name}</CardTitle>
                <CardDescription className="text-xs">
                  {ngo.registrationType}
                </CardDescription>
              </CardHeader>

              <CardContent className="flex flex-1 flex-col justify-between space-y-4">
                <div className="space-y-3">
                  <p className="text-xs leading-relaxed text-slate-600">
                    {ngo.description}
                  </p>

                  <div className="space-y-1.5 text-xs text-slate-700">
                    <div className="flex items-center gap-1.5">
                      <MapPin className="h-3.5 w-3.5 text-emerald-700" />
                      <span>
                        <strong>{ngo.district}</strong> ({ngo.town})
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Users className="h-3.5 w-3.5 text-emerald-700" />
                      <span>
                        {ngo.activeVolunteers} volunteers • ~{ngo.capacityMealsPerDay}{" "}
                        meals/day
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Clock className="h-3.5 w-3.5 text-amber-600" />
                      <span>Typical response: {ngo.responseWindow}</span>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    {ngo.serviceAreas.map((area) => (
                      <Badge key={area} variant="slate" className="text-[11px]">
                        {area}
                      </Badge>
                    ))}
                  </div>
                </div>

                <Button
                  type="button"
                  variant="outline"
                  className="w-full"
                  onClick={() => {
                    setContactNgo(ngo);
                    setInquirySent(false);
                  }}
                >
                  <HeartHandshake className="h-4 w-4" />
                  Contact NGO to Volunteer
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Volunteer Contact Modal */}
      {contactNgo && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="volunteer-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs"
        >
          <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
              <div>
                <h2 id="volunteer-modal-title" className="text-base font-bold text-slate-900">
                  Contact NGO to Volunteer
                </h2>
                <p className="text-xs text-slate-500">
                  {contactNgo.name} ({contactNgo.district})
                </p>
              </div>
              <button
                type="button"
                onClick={() => setContactNgo(null)}
                aria-label="Close modal"
                className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="p-5">
              {inquirySent ? (
                <div className="space-y-4 text-center py-4">
                  <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-700" />
                  <div className="space-y-1">
                    <p className="font-bold text-slate-900">
                      Volunteer Inquiry Sent (Demo)
                    </p>
                    <p className="text-xs text-slate-600">
                      Your interest has been routed to {contactNgo.name} (
                      {contactNgo.emailMask}). Their coordinator will reach out via
                      email.
                    </p>
                  </div>
                  <Button className="w-full" onClick={() => setContactNgo(null)}>
                    Done
                  </Button>
                </div>
              ) : (
                <form onSubmit={handleVolunteerSubmit} className="space-y-3.5">
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-700">
                      Your Full Name *
                    </label>
                    <Input
                      required
                      placeholder="e.g., Priya Dharshini"
                      value={volunteerName}
                      onChange={(e) => setVolunteerName(e.target.value)}
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-700">
                      Your Email Address *
                    </label>
                    <Input
                      type="email"
                      required
                      placeholder="priya@example.com"
                      value={volunteerEmail}
                      onChange={(e) => setVolunteerEmail(e.target.value)}
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-700">
                      Availability &amp; Vehicle Info (Optional)
                    </label>
                    <Textarea
                      placeholder="e.g., Available weekend evenings with two-wheeler in Madurai."
                      value={volunteerNote}
                      onChange={(e) => setVolunteerNote(e.target.value)}
                    />
                  </div>
                  <div className="flex gap-2 pt-1">
                    <Button
                      type="button"
                      variant="ghost"
                      className="flex-1"
                      onClick={() => setContactNgo(null)}
                    >
                      Cancel
                    </Button>
                    <Button type="submit" className="flex-1">
                      Send Inquiry
                    </Button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
