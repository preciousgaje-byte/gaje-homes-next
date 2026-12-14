"use client";

import React, { useState } from "react";
import { peso } from "@/data/negros-properties";
import { ListingBadge, Property } from "@/types/real-estate";
import { Icon } from "./Icons";

interface PropertyCardProps {
  property: Property;
  viewMode: "grid" | "list";
  isFavorite: boolean;
  isCompared: boolean;
  isHovered: boolean;
  onToggleFavorite: (id: number) => void;
  onToggleCompare: (id: number) => void;
  onHover: (id: number | null) => void;
  onSelect: (property: Property) => void;
  onViewOnMap?: (property: Property) => void;
}

const BADGE_STYLE: Record<ListingBadge, string> = {
  New: "bg-green-800 text-white",
  "Price Drop": "bg-amber-600 text-white",
  "Open House": "bg-sky-700 text-white",
  Sold: "bg-gray-800 text-white",
};

export default function PropertyCard({
  property: p,
  viewMode,
  isFavorite,
  isCompared,
  isHovered,
  onToggleFavorite,
  onToggleCompare,
  onHover,
  onSelect,
  onViewOnMap,
}: PropertyCardProps) {
  const [imgIdx, setImgIdx] = useState(0);
  const totalImgs = p.images.length;

  const prevImg = (e: React.MouseEvent) => {
    e.stopPropagation();
    setImgIdx((i) => (i - 1 + totalImgs) % totalImgs);
  };

  const nextImg = (e: React.MouseEvent) => {
    e.stopPropagation();
    setImgIdx((i) => (i + 1) % totalImgs);
  };

  const isList = viewMode === "list";

  return (
    <article
      onMouseEnter={() => onHover(p.id)}
      onMouseLeave={() => onHover(null)}
      onClick={() => onSelect(p)}
      className={`group cursor-pointer overflow-hidden rounded-2xl border bg-white transition-all ${
        isHovered
          ? "border-green-800 shadow-lg ring-1 ring-green-800/30"
          : "border-gray-200 hover:border-gray-300 hover:shadow-md"
      } ${isList ? "flex flex-col sm:flex-row" : "flex flex-col"}`}
    >
      <div
        className={`relative overflow-hidden bg-gray-100 ${
          isList ? "h-48 sm:h-auto sm:w-64 shrink-0" : "h-48 w-full"
        }`}
      >
        <img
          src={p.images[imgIdx]}
          alt={`${p.title} photo ${imgIdx + 1}`}
          className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.02]"
        />

        <div className="absolute left-2.5 top-2.5 flex flex-wrap gap-1">
          {p.badges.map((b) => (
            <span
              key={b}
              className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide shadow-xs ${BADGE_STYLE[b]}`}
            >
              {b}
            </span>
          ))}
        </div>

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onToggleFavorite(p.id);
          }}
          aria-label={isFavorite ? "Remove from favorites" : "Save to favorites"}
          className="absolute right-2.5 top-2.5 flex h-8 w-8 items-center justify-center rounded-full bg-white/90 text-gray-800 shadow-sm backdrop-blur transition hover:scale-105 hover:bg-white"
        >
          <Icon.Heart filled={isFavorite} className="h-4 w-4" />
        </button>

        {totalImgs > 1 && (
          <>
            <button
              type="button"
              onClick={prevImg}
              aria-label="Previous photo"
              className="absolute left-2 top-1/2 -translate-y-1/2 rounded-full bg-black/50 p-1 text-white opacity-0 transition group-hover:opacity-100 hover:bg-black/75"
            >
              <Icon.ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={nextImg}
              aria-label="Next photo"
              className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full bg-black/50 p-1 text-white opacity-0 transition group-hover:opacity-100 hover:bg-black/75"
            >
              <Icon.ChevronRight className="h-4 w-4" />
            </button>
            <div className="absolute bottom-2 left-1/2 flex -translate-x-1/2 gap-1">
              {p.images.map((_, idx) => (
                <span
                  key={idx}
                  className={`h-1.5 rounded-full transition-all ${
                    idx === imgIdx ? "w-4 bg-white" : "w-1.5 bg-white/60"
                  }`}
                />
              ))}
            </div>
          </>
        )}
      </div>

      <div className="flex flex-1 flex-col justify-between p-3.5">
        <div>
          <div className="flex items-baseline justify-between gap-2">
            <div className="text-lg font-bold text-gray-900">
              {peso(p.price)}
              {p.mode === "rent" && (
                <span className="text-xs font-normal text-gray-500">/mo</span>
              )}
            </div>
            <span className="rounded-md bg-beige-100 px-2 py-0.5 text-[11px] font-semibold text-gray-700">
              {p.type}
            </span>
          </div>

          <h3 className="mt-0.5 truncate text-sm font-semibold text-gray-900">
            {p.title}
          </h3>

          <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-gray-700">
            {p.beds > 0 && (
              <span className="inline-flex items-center gap-1">
                <Icon.Bed className="h-3.5 w-3.5 text-gray-500" />
                <strong>{p.beds}</strong> bd
              </span>
            )}
            {p.baths > 0 && (
              <span className="inline-flex items-center gap-1">
                <Icon.Bath className="h-3.5 w-3.5 text-gray-500" />
                <strong>{p.baths}</strong> ba
              </span>
            )}
            <span className="inline-flex items-center gap-1">
              <Icon.Area className="h-3.5 w-3.5 text-gray-500" />
              {p.floorSqm > 0 ? (
                <>
                  <strong>{p.floorSqm}</strong> sqm ({p.floorSqft.toLocaleString()} sqft)
                </>
              ) : (
                <>
                  <strong>{p.lotSqm}</strong> sqm lot
                </>
              )}
            </span>
          </div>

          <p className="mt-1.5 flex items-center gap-1 truncate text-xs text-gray-500">
            <Icon.Pin className="h-3.5 w-3.5 shrink-0 text-green-800" />
            <span className="truncate">
              {p.address}, {p.barangay}, {p.city} {p.zip}
            </span>
          </p>
        </div>

        <div className="mt-3 flex items-center justify-between gap-2 border-t border-gray-100 pt-2.5 text-[11px]">
          <span className="text-gray-500">
            {p.mode === "sold" && p.soldDate
              ? `Sold ${p.soldDate}`
              : p.daysOnMarket === 1
              ? "Listed today"
              : `${p.daysOnMarket}d on Gaje`}
          </span>

          <div className="flex items-center gap-1.5">
            {onViewOnMap && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onViewOnMap(p);
                }}
                className="inline-flex items-center gap-1 rounded-lg border border-gray-200 bg-white px-2 py-0.5 font-semibold text-gray-700 hover:border-green-800 hover:text-green-900"
                title="View on GPS Map"
              >
                <Icon.Map className="h-3 w-3" />
                <span>Map</span>
              </button>
            )}
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onToggleCompare(p.id);
              }}
              className={`inline-flex items-center gap-1 rounded-lg border px-2 py-0.5 font-semibold transition ${
                isCompared
                  ? "border-green-800 bg-green-800 text-white"
                  : "border-gray-200 bg-beige-50 text-gray-700 hover:border-gray-300"
              }`}
            >
              <Icon.Compare className="h-3 w-3" />
              <span>{isCompared ? "Comparing" : "Compare"}</span>
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}
