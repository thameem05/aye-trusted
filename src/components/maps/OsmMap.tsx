"use client";

import React, { useEffect, useRef, useState } from "react";
import { MapPin, Navigation } from "lucide-react";
import type { ApprovedNgo, MahalEventRecord } from "@/lib/types";
import { TAMIL_NADU_DISTRICTS } from "@/lib/mock-data";

interface OsmMapProps {
  mode: "directory" | "picker" | "events";
  ngos?: ApprovedNgo[];
  events?: MahalEventRecord[];
  selectedLat?: number;
  selectedLng?: number;
  onSelectLocation?: (lat: number, lng: number) => void;
  heightClassName?: string;
}

export function OsmMap({
  mode,
  ngos = [],
  events = [],
  selectedLat = 13.0827,
  selectedLng = 80.2707,
  onSelectLocation,
  heightClassName = "h-80 sm:h-96",
}: OsmMapProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<import("leaflet").Map | null>(null);
  const layerGroupRef = useRef<import("leaflet").LayerGroup | null>(null);
  const onSelectRef = useRef(onSelectLocation);
  const initialCenterRef = useRef<[number, number]>(
    mode === "picker" ? [selectedLat, selectedLng] : [10.85, 78.65]
  );
  const [tileError, setTileError] = useState(false);

  useEffect(() => {
    onSelectRef.current = onSelectLocation;
  }, [onSelectLocation]);

  useEffect(() => {
    let cancelled = false;

    async function initMap() {
      if (!containerRef.current || mapRef.current) return;
      const L = await import("leaflet");
      if (cancelled || !containerRef.current) return;

      const center = initialCenterRef.current;
      const zoom = mode === "picker" ? 13 : 7;

      const map = L.map(containerRef.current, {
        center,
        zoom,
        scrollWheelZoom: false,
      });

      const tileLayer = L.tileLayer(
        "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",
        {
          attribution:
            '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
          maxZoom: 18,
        }
      );

      tileLayer.on("tileerror", () => {
        setTileError(true);
      });

      tileLayer.addTo(map);
      const group = L.layerGroup().addTo(map);

      if (mode === "picker") {
        map.on("click", (e: import("leaflet").LeafletMouseEvent) => {
          onSelectRef.current?.(
            Number(e.latlng.lat.toFixed(5)),
            Number(e.latlng.lng.toFixed(5))
          );
        });
      }

      mapRef.current = map;
      layerGroupRef.current = group;
    }

    initMap();

    return () => {
      cancelled = true;
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
        layerGroupRef.current = null;
      }
    };
  }, [mode]);

  // Sync markers whenever props change
  useEffect(() => {
    let active = true;

    async function syncMarkers() {
      const map = mapRef.current;
      const group = layerGroupRef.current;
      if (!map || !group) return;
      const L = await import("leaflet");
      if (!active) return;

      group.clearLayers();

      const createPinIcon = (colorHex: string) =>
        L.divIcon({
          className: "aye-custom-pin",
          html: `<div style="width:26px;height:26px;border-radius:9999px;background:${colorHex};border:3px solid #ffffff;box-shadow:0 2px 8px rgba(0,0,0,0.3);display:flex;align-items:center;justify-content:center;"><div style="width:8px;height:8px;border-radius:9999px;background:#ffffff;"></div></div>`,
          iconSize: [26, 26],
          iconAnchor: [13, 13],
          popupAnchor: [0, -14],
        });

      if (mode === "directory") {
        ngos.forEach((ngo) => {
          const marker = L.marker([ngo.lat, ngo.lng], {
            icon: createPinIcon("#047857"),
          });
          marker.bindPopup(
            `<div style="min-width:190px;font-family:system-ui,sans-serif;">
              <strong style="color:#064e3b;font-size:13px;">${ngo.name}</strong>
              <div style="font-size:11px;color:#475569;margin-top:2px;">${ngo.town}, ${ngo.district}</div>
              <div style="font-size:11px;color:#047857;margin-top:4px;font-weight:600;">Capacity: ~${ngo.capacityMealsPerDay} meals/day • ${ngo.activeVolunteers} volunteers</div>
              <div style="font-size:11px;color:#64748b;margin-top:2px;">Response: ${ngo.responseWindow}</div>
            </div>`
          );
          marker.addTo(group);
        });
      } else if (mode === "events") {
        events.forEach((ev) => {
          const color =
            ev.status === "Closed"
              ? "#047857"
              : ev.clientAgreementStatus === "declined_no_event_id"
              ? "#d97706"
              : "#0284c7";
          const marker = L.marker([ev.lat, ev.lng], {
            icon: createPinIcon(color),
          });
          marker.bindPopup(
            `<div style="min-width:200px;font-family:system-ui,sans-serif;">
              <strong style="color:#0f172a;font-size:13px;">${ev.mahalName}</strong>
              <div style="font-size:11px;color:#475569;margin-top:2px;">${ev.eventTitle}</div>
              <div style="font-size:11px;color:#047857;margin-top:4px;font-weight:600;">Ref: ${ev.eventId ?? ev.surplusReportId ?? ev.id}</div>
              <div style="font-size:11px;color:#64748b;margin-top:2px;">Status: ${ev.status}</div>
            </div>`
          );
          marker.addTo(group);
        });
      } else {
        const marker = L.marker([selectedLat, selectedLng], {
          icon: createPinIcon("#d97706"),
        });
        marker.bindPopup(
          `<div style="font-size:12px;font-family:system-ui,sans-serif;">
            <strong>Selected Pickup Pin</strong><br/>
            Lat: ${selectedLat.toFixed(4)}, Lng: ${selectedLng.toFixed(4)}
          </div>`
        );
        marker.addTo(group);
        map.setView([selectedLat, selectedLng], map.getZoom(), { animate: true });
      }
    }

    syncMarkers();
    return () => {
      active = false;
    };
  }, [mode, ngos, events, selectedLat, selectedLng]);

  return (
    <div className="space-y-2">
      <div className="relative overflow-hidden rounded-2xl border border-slate-200 bg-slate-100">
        <div ref={containerRef} className={`w-full ${heightClassName}`} />
        {tileError && (
          <div className="pointer-events-none absolute inset-x-3 bottom-3 z-20 rounded-lg border border-amber-200 bg-amber-50/95 px-3 py-2 text-xs text-amber-900 shadow-sm">
            OpenStreetMap tiles could not load in offline preview mode; interactive
            coordinates &amp; pin markers remain active.
          </div>
        )}
      </div>

      {mode === "picker" && onSelectLocation && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs">
          <div className="flex items-center gap-1.5 font-medium text-slate-700">
            <MapPin className="h-3.5 w-3.5 text-amber-600" />
            <span>
              Pinned Coordinates:{" "}
              <code className="font-mono font-semibold text-slate-900">
                {selectedLat.toFixed(4)}, {selectedLng.toFixed(4)}
              </code>
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-1">
            <span className="mr-1 inline-flex items-center gap-1 text-slate-500">
              <Navigation className="h-3 w-3" /> Quick jump:
            </span>
            {TAMIL_NADU_DISTRICTS.slice(0, 4).map((d) => (
              <button
                key={d.name}
                type="button"
                onClick={() => onSelectLocation(d.lat, d.lng)}
                className="rounded-md border border-slate-200 bg-white px-2 py-0.5 text-[11px] font-semibold text-slate-700 hover:border-emerald-400 hover:text-emerald-800 cursor-pointer"
              >
                {d.name}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
