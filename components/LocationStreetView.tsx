"use client";

import React, { useState } from "react";

interface LocationStreetViewProps {
  latitude: number;
  longitude: number;
  title: string;
  address?: string;
}

export default function LocationStreetView({
  latitude,
  longitude,
  title,
  address,
}: LocationStreetViewProps) {
  const [view, setView] = useState<"map" | "street">("map");

  const mapEmbedUrl = `https://maps.google.com/maps?q=${latitude},${longitude}&z=16&output=embed`;
  const streetEmbedUrl = `https://www.google.com/maps?q=${latitude},${longitude}&layer=c&cbll=${latitude},${longitude}&cbp=12,0,0,0,0&output=svembed`;
  const fullStreetViewUrl = `https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=${latitude},${longitude}`;
  const directionsUrl = `https://www.google.com/maps/dir/?api=1&destination=${latitude},${longitude}`;

  return (
    <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white">
      {/* Header with Map View / Street View Toggle */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-gray-200 bg-beige-50 px-4 py-3">
        <div className="min-w-0">
          <div className="text-xs font-bold uppercase tracking-wider text-green-900">
            Location &amp; Street View
          </div>
          {address && (
            <div className="truncate text-[11px] text-gray-500">{address}</div>
          )}
        </div>

        <div className="inline-flex rounded-xl border border-gray-300 bg-white p-0.5 text-xs font-semibold">
          <button
            type="button"
            onClick={() => setView("map")}
            className={`rounded-lg px-3 py-1 transition ${
              view === "map"
                ? "bg-green-800 text-white shadow-xs"
                : "text-gray-700 hover:text-gray-900"
            }`}
          >
            Map View
          </button>
          <button
            type="button"
            onClick={() => setView("street")}
            className={`rounded-lg px-3 py-1 transition ${
              view === "street"
                ? "bg-green-800 text-white shadow-xs"
                : "text-gray-700 hover:text-gray-900"
            }`}
          >
            Street View
          </button>
        </div>
      </div>

      {/* Embedded iframe */}
      <div className="relative h-72 w-full bg-gray-100 sm:h-80">
        <iframe
          key={view}
          title={`${title} — ${view === "map" ? "Google Maps" : "Google Street View"}`}
          src={view === "map" ? mapEmbedUrl : streetEmbedUrl}
          className="h-full w-full border-0"
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          allowFullScreen
        />
      </div>

      {/* Coordinates & External Links */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-gray-200 bg-beige-50/70 px-4 py-2.5 text-xs">
        <span className="font-mono text-[11px] text-gray-600">
          {latitude.toFixed(6)}, {longitude.toFixed(6)}
        </span>
        <div className="flex flex-wrap items-center gap-3 font-semibold">
          <a
            href={fullStreetViewUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-green-800 hover:underline"
          >
            Open Full Street View ↗
          </a>
          <a
            href={directionsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-lg bg-green-800 px-3 py-1 text-white hover:bg-green-900"
          >
            Get Directions ↗
          </a>
        </div>
      </div>
    </div>
  );
}
