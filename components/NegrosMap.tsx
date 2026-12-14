"use client";

import React, { useState } from "react";
import {
  compactPeso,
  getGpsDirectionsUrl,
  NEGROS_CITIES,
  NEGROS_SCHOOL_DISTRICTS,
} from "@/data/negros-properties";
import { MapLayer, Property } from "@/types/real-estate";
import { Icon } from "./Icons";

interface NegrosMapProps {
  properties: Property[];
  hoveredPropertyId: number | null;
  selectedPropertyId: number | null;
  onHoverProperty: (id: number | null) => void;
  onSelectProperty: (property: Property) => void;
  focusPoint: { x: number; y: number } | null;
  initialZoom?: number;
  embedded?: boolean;
}

const LAYER_OPTIONS: { id: MapLayer; label: string }[] = [
  { id: "street", label: "Standard Street" },
  { id: "satellite", label: "Satellite" },
  { id: "schools", label: "School Districts" },
  { id: "flood", label: "Flood Zones" },
  { id: "commute", label: "Commute Times" },
];

export default function NegrosMap({
  properties,
  hoveredPropertyId,
  selectedPropertyId,
  onHoverProperty,
  onSelectProperty,
  focusPoint,
  initialZoom = 1.15,
  embedded = false,
}: NegrosMapProps) {
  const [baseLayer, setBaseLayer] = useState<"street" | "satellite">("street");
  const [overlays, setOverlays] = useState<Set<MapLayer>>(new Set());
  const [zoom, setZoom] = useState(initialZoom);
  const [center, setCenter] = useState<{ x: number; y: number }>(
    focusPoint ?? { x: 470, y: 440 }
  );
  const [showLayerMenu, setShowLayerMenu] = useState(false);

  const activeCenter = focusPoint ?? center;

  const toggleLayer = (layer: MapLayer) => {
    if (layer === "street" || layer === "satellite") {
      setBaseLayer(layer);
      return;
    }
    setOverlays((prev) => {
      const next = new Set(prev);
      if (next.has(layer)) next.delete(layer);
      else next.add(layer);
      return next;
    });
  };

  const isSatellite = baseLayer === "satellite";

  const vbWidth = 1000 / zoom;
  const vbHeight = 1000 / zoom;
  const vbX = Math.max(0, Math.min(1000 - vbWidth, activeCenter.x - vbWidth / 2));
  const vbY = Math.max(0, Math.min(1000 - vbHeight, activeCenter.y - vbHeight / 2));

  const activePreviewProp =
    properties.find((p) => p.id === hoveredPropertyId) ??
    properties.find((p) => p.id === selectedPropertyId) ??
    (embedded && properties.length === 1 ? properties[0] : null);

  return (
    <div className="relative h-full w-full overflow-hidden bg-[#dce8ec] select-none">
      {!embedded && (
        <div className="absolute left-3 top-3 z-20 flex max-w-[calc(100%-150px)] flex-wrap gap-1.5">
          {NEGROS_CITIES.slice(0, 6).map((c) => (
            <button
              key={c.name}
              type="button"
              onClick={() => {
                setCenter({ x: c.x, y: c.y });
                setZoom(c.zoom);
              }}
              className="rounded-full border border-gray-300/80 bg-white/90 px-2.5 py-1 text-[11px] font-semibold text-gray-800 shadow-xs backdrop-blur hover:bg-green-800 hover:text-white transition"
            >
              {c.name.replace(" City", "")}
            </button>
          ))}
        </div>
      )}

      <div className="absolute right-3 top-3 z-20 flex flex-col items-end gap-2">
        <div className="relative">
          <button
            type="button"
            onClick={() => setShowLayerMenu((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-gray-300 bg-white/95 px-3 py-1.5 text-xs font-semibold text-gray-900 shadow-md backdrop-blur hover:bg-beige-50"
          >
            <Icon.Layers className="h-3.5 w-3.5 text-green-800" />
            <span>Map Layers</span>
            {overlays.size > 0 && (
              <span className="rounded-full bg-green-800 px-1.5 py-0.2 text-[10px] text-white">
                {overlays.size}
              </span>
            )}
          </button>

          {showLayerMenu && (
            <div className="absolute right-0 top-full mt-1.5 w-52 rounded-xl border border-gray-200 bg-white p-2 shadow-xl">
              <div className="px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-gray-500">
                Base Map
              </div>
              {LAYER_OPTIONS.slice(0, 2).map((opt) => {
                const active = baseLayer === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => toggleLayer(opt.id)}
                    className={`flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-xs font-medium ${
                      active
                        ? "bg-green-100 text-green-900 font-semibold"
                        : "text-gray-700 hover:bg-gray-100"
                    }`}
                  >
                    <span>{opt.label}</span>
                    {active && <Icon.Check className="h-3.5 w-3.5 text-green-800" />}
                  </button>
                );
              })}
              <div className="my-1.5 border-t border-gray-100" />
              <div className="px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-gray-500">
                Data Overlays
              </div>
              {LAYER_OPTIONS.slice(2).map((opt) => {
                const active = overlays.has(opt.id);
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => toggleLayer(opt.id)}
                    className={`flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-xs font-medium ${
                      active
                        ? "bg-green-100 text-green-900 font-semibold"
                        : "text-gray-700 hover:bg-gray-100"
                    }`}
                  >
                    <span>{opt.label}</span>
                    {active && <Icon.Check className="h-3.5 w-3.5 text-green-800" />}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        <div className="flex flex-col overflow-hidden rounded-xl border border-gray-300 bg-white/95 shadow-md">
          <button
            type="button"
            onClick={() => setZoom((z) => Math.min(2.6, +(z + 0.3).toFixed(2)))}
            className="border-b border-gray-200 px-2.5 py-1.5 text-sm font-bold text-gray-800 hover:bg-gray-100"
            title="Zoom in"
          >
            +
          </button>
          <button
            type="button"
            onClick={() => setZoom((z) => Math.max(1, +(z - 0.3).toFixed(2)))}
            className="border-b border-gray-200 px-2.5 py-1.5 text-sm font-bold text-gray-800 hover:bg-gray-100"
            title="Zoom out"
          >
            −
          </button>
          <button
            type="button"
            onClick={() => {
              setCenter(focusPoint ?? { x: 470, y: 440 });
              setZoom(initialZoom);
            }}
            className="px-2 py-1 text-[10px] font-semibold text-gray-600 hover:bg-gray-100"
            title="Reset view"
          >
            Reset
          </button>
        </div>
      </div>

      <svg
        viewBox={`${vbX} ${vbY} ${vbWidth} ${vbHeight}`}
        className="h-full w-full transition-all duration-300"
        preserveAspectRatio="xMidYMid slice"
      >
        <defs>
          <radialGradient id="kanlaonGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor={isSatellite ? "#1d4224" : "#bfd4b8"} />
            <stop offset="100%" stopColor="transparent" />
          </radialGradient>
        </defs>

        <rect
          x="0"
          y="0"
          width="1000"
          height="1000"
          fill={isSatellite ? "#102836" : "#cfe3ea"}
        />

        <text
          x="220"
          y="390"
          fill={isSatellite ? "#5d8ba1" : "#6b95a6"}
          fontSize="16"
          fontStyle="italic"
          letterSpacing="3"
        >
          GUIMARAS STRAIT
        </text>
        <text
          x="795"
          y="500"
          fill={isSatellite ? "#5d8ba1" : "#6b95a6"}
          fontSize="14"
          fontStyle="italic"
          letterSpacing="2"
          transform="rotate(-70 795 500)"
        >
          TAÑON STRAIT
        </text>

        <path
          d="M 520 120 C 570 115, 650 140, 690 190 C 730 245, 765 320, 770 400 C 772 470, 720 520, 680 570 C 640 620, 610 700, 560 770 C 500 845, 410 890, 315 885 C 245 880, 210 840, 215 790 C 225 745, 290 735, 325 695 C 355 660, 345 605, 340 555 C 335 505, 365 460, 395 415 C 415 385, 425 340, 445 300 C 468 255, 480 185, 520 120 Z"
          fill={isSatellite ? "#213d26" : "#f3efe4"}
          stroke={isSatellite ? "#3e6b46" : "#b8b2a6"}
          strokeWidth="3"
        />

        <circle cx="575" cy="495" r="95" fill="url(#kanlaonGlow)" opacity="0.7" />
        <text
          x="575"
          y="505"
          textAnchor="middle"
          fontSize="11"
          fontWeight="600"
          fill={isSatellite ? "#8ec497" : "#4e6e51"}
        >
          Mt. Kanlaon Natural Park
        </text>

        <g
          fill="none"
          stroke={isSatellite ? "#d1a354" : "#e0b36a"}
          strokeWidth={isSatellite ? "2.4" : "3"}
          strokeLinecap="round"
          opacity="0.85"
        >
          <path d="M 530 225 Q 485 280 472 295 T 455 345 T 420 400 T 372 492 T 335 760" />
          <path d="M 420 400 Q 490 430 545 450 T 748 380" />
          <path d="M 435 365 Q 455 400 448 432" strokeWidth="2" />
        </g>

        {overlays.has("flood") && (
          <g opacity="0.48">
            <ellipse cx="405" cy="402" rx="22" ry="30" fill="#3b82f6" />
            <ellipse cx="368" cy="492" rx="28" ry="20" fill="#60a5fa" />
            <ellipse cx="470" cy="285" rx="25" ry="18" fill="#60a5fa" />
            <ellipse cx="330" cy="762" rx="22" ry="16" fill="#93c5fd" />
          </g>
        )}

        {overlays.has("schools") && (
          <g>
            {NEGROS_SCHOOL_DISTRICTS.map((sd) => (
              <g key={sd.name}>
                <circle
                  cx={sd.x}
                  cy={sd.y}
                  r="34"
                  fill="#2c4a2e"
                  fillOpacity="0.14"
                  stroke="#2c4a2e"
                  strokeDasharray="4 3"
                  strokeWidth="1.5"
                />
                <rect
                  x={sd.x - 24}
                  y={sd.y - 10}
                  width="48"
                  height="16"
                  rx="8"
                  fill="#1a2f1a"
                />
                <text
                  x={sd.x}
                  y={sd.y + 1}
                  textAnchor="middle"
                  fontSize="8.5"
                  fontWeight="700"
                  fill="#ffffff"
                >
                  {sd.rating}
                </text>
              </g>
            ))}
          </g>
        )}

        {overlays.has("commute") && (
          <g fill="none" strokeWidth="1.8" strokeDasharray="5 4">
            <circle cx="418" cy="402" r="35" stroke="#16a34a" fill="#16a34a" fillOpacity="0.08" />
            <circle cx="418" cy="402" r="75" stroke="#ca8a04" fill="#ca8a04" fillOpacity="0.05" />
            <circle cx="418" cy="402" r="145" stroke="#ea580c" fill="#ea580c" fillOpacity="0.04" />
            <text x="418" y="362" textAnchor="middle" fontSize="9" fontWeight="700" fill="#15803d">
              10 min
            </text>
            <text x="418" y="322" textAnchor="middle" fontSize="9" fontWeight="700" fill="#a16207">
              20 min
            </text>
            <text x="418" y="252" textAnchor="middle" fontSize="9" fontWeight="700" fill="#c2410c">
              35 min
            </text>
          </g>
        )}

        {NEGROS_CITIES.slice(1).map((c) => (
          <g key={c.name}>
            <circle
              cx={c.x}
              cy={c.y}
              r="3.2"
              fill={isSatellite ? "#ffffff" : "#4a4844"}
            />
            <text
              x={c.x}
              y={c.y + 13}
              textAnchor="middle"
              fontSize="10.5"
              fontWeight="600"
              fill={isSatellite ? "#e5e7eb" : "#3a3834"}
            >
              {c.name.replace(" City", "")}
            </text>
          </g>
        ))}

        {properties.map((p) => {
          const isHovered = p.id === hoveredPropertyId;
          const isSelected = p.id === selectedPropertyId;
          const label =
            p.mode === "rent"
              ? `${compactPeso(p.price)}/mo`
              : compactPeso(p.price);

          const pinBg = isSelected
            ? "#1a2f1a"
            : isHovered
            ? "#dc2626"
            : p.mode === "sold"
            ? "#4a4844"
            : "#2c4a2e";

          return (
            <g
              key={p.id}
              transform={`translate(${p.mapX}, ${p.mapY})`}
              className="cursor-pointer"
              onMouseEnter={() => onHoverProperty(p.id)}
              onMouseLeave={() => onHoverProperty(null)}
              onClick={() => onSelectProperty(p)}
            >
              <g
                transform={isHovered || isSelected ? "scale(1.16)" : "scale(1)"}
                style={{ transition: "transform 150ms ease" }}
              >
                <rect
                  x="-26"
                  y="-22"
                  width="52"
                  height="20"
                  rx="10"
                  fill={pinBg}
                  stroke="#ffffff"
                  strokeWidth="1.8"
                />
                <polygon points="-4,-2 4,-2 0,4" fill={pinBg} />
                <text
                  x="0"
                  y="-9"
                  textAnchor="middle"
                  fontSize="9.5"
                  fontWeight="700"
                  fill="#ffffff"
                >
                  {label}
                </text>
              </g>
            </g>
          );
        })}
      </svg>

      {overlays.size > 0 && (
        <div className="absolute bottom-3 left-3 z-20 flex flex-wrap gap-2 rounded-xl border border-gray-200 bg-white/95 px-3 py-2 text-[11px] shadow-md backdrop-blur">
          {overlays.has("flood") && (
            <span className="inline-flex items-center gap-1.5 font-medium text-gray-800">
              <span className="h-2.5 w-2.5 rounded-full bg-blue-500" />
              Flood Risk Zones
            </span>
          )}
          {overlays.has("schools") && (
            <span className="inline-flex items-center gap-1.5 font-medium text-gray-800">
              <span className="h-2.5 w-2.5 rounded-full border border-green-900 bg-green-800/30" />
              School District Ratings
            </span>
          )}
          {overlays.has("commute") && (
            <span className="inline-flex items-center gap-1.5 font-medium text-gray-800">
              <span className="h-2.5 w-2.5 rounded-full border border-orange-500" />
              Commute from Capitol (10/20/35m)
            </span>
          )}
        </div>
      )}

      {activePreviewProp && (
        <div
          onClick={() => {
            if (!embedded) onSelectProperty(activePreviewProp);
          }}
          className={`absolute bottom-3 right-3 z-20 flex w-80 gap-2.5 rounded-2xl border border-gray-200 bg-white p-2.5 shadow-xl transition ${
            !embedded ? "cursor-pointer hover:border-green-800" : ""
          }`}
        >
          <img
            src={activePreviewProp.images[0]}
            alt={activePreviewProp.title}
            className="h-20 w-20 shrink-0 rounded-xl object-cover"
          />
          <div className="min-w-0 flex-1">
            <div className="text-sm font-bold text-green-900">
              {activePreviewProp.mode === "rent"
                ? `${compactPeso(activePreviewProp.price)}/mo`
                : compactPeso(activePreviewProp.price)}
            </div>
            <div className="truncate text-xs font-semibold text-gray-900">
              {activePreviewProp.title}
            </div>
            <div className="truncate text-[11px] text-gray-500">
              {activePreviewProp.barangay}, {activePreviewProp.city}
            </div>
            <div className="mt-1 flex items-center justify-between gap-2">
              <span className="text-[10px] font-mono text-gray-500">
                {activePreviewProp.lat.toFixed(4)}°N, {activePreviewProp.lng.toFixed(4)}°E
              </span>
              <a
                href={getGpsDirectionsUrl(activePreviewProp.lat, activePreviewProp.lng)}
                target="_blank"
                rel="noopener noreferrer"
                onClick={(e) => e.stopPropagation()}
                className="inline-flex items-center gap-1 rounded-lg bg-green-800 px-2 py-1 text-[10px] font-semibold text-white hover:bg-green-900"
              >
                <Icon.Navigation className="h-2.5 w-2.5" />
                <span>GPS Directions</span>
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
