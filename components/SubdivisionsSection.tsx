"use client";

import React from "react";
import { getGpsDirectionsUrl, peso } from "@/data/negros-properties";
import { Property, Subdivision } from "@/types/real-estate";
import { Icon } from "./Icons";
import NegrosMap from "./NegrosMap";

interface SubdivisionsSectionProps {
  subdivisions: Subdivision[];
  properties: Property[];
  selectedSubdivision: Subdivision | null;
  onSelectSubdivision: (s: Subdivision | null) => void;
  onSelectProperty: (p: Property) => void;
}

export default function SubdivisionsSection({
  subdivisions,
  properties,
  selectedSubdivision,
  onSelectSubdivision,
  onSelectProperty,
}: SubdivisionsSectionProps) {
  if (selectedSubdivision) {
    const s = selectedSubdivision;
    const communityListings = properties.filter((p) => p.subdivisionId === s.id);
    return (
      <div className="page-enter space-y-6 p-4 sm:p-6">
        <button
          type="button"
          onClick={() => onSelectSubdivision(null)}
          className="inline-flex items-center gap-1.5 rounded-xl border border-gray-300 bg-white px-3 py-1.5 text-xs font-semibold text-gray-800 hover:bg-gray-50"
        >
          <Icon.ChevronLeft className="h-4 w-4" />
          <span>Back to All Subdivisions</span>
        </button>

        <div className="overflow-hidden rounded-3xl border border-gray-200 bg-white shadow-sm">
          <div className="relative h-64 sm:h-80 w-full">
            <img
              src={s.bannerImage}
              alt={s.name}
              className="h-full w-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/30 to-transparent" />
            <div className="absolute bottom-5 left-6 right-6 flex flex-wrap items-end justify-between gap-3 text-white">
              <div>
                <div className="text-xs font-semibold uppercase tracking-widest text-green-300">
                  {s.developer}
                </div>
                <h2 className="font-serif text-3xl sm:text-4xl">{s.name}</h2>
                <p className="text-xs text-gray-200">
                  Barangay {s.barangay}, {s.city}, Negros Occidental · GPS:{" "}
                  <span className="font-mono">
                    {s.lat.toFixed(4)}°N, {s.lng.toFixed(4)}°E
                  </span>
                </p>
              </div>
              <a
                href={getGpsDirectionsUrl(s.lat, s.lng)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-xl bg-green-800 px-4 py-2 text-xs font-semibold text-white hover:bg-green-700"
              >
                <Icon.Navigation className="h-3.5 w-3.5" />
                <span>Get Directions</span>
              </a>
            </div>
          </div>

          <div className="grid gap-6 p-6 lg:grid-cols-3">
            <div className="space-y-4 lg:col-span-2">
              <div>
                <h3 className="text-sm font-bold uppercase tracking-wider text-gray-500">
                  Community Overview
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-gray-700">
                  {s.description}
                </p>
              </div>
              <div>
                <h3 className="mb-2 text-sm font-bold uppercase tracking-wider text-gray-500">
                  Shared Community Amenities
                </h3>
                <div className="flex flex-wrap gap-2">
                  {s.amenities.map((a) => (
                    <span
                      key={a}
                      className="inline-flex items-center gap-1.5 rounded-full border border-green-800/20 bg-green-100 px-3 py-1 text-xs font-semibold text-green-900"
                    >
                      <Icon.Check className="h-3.5 w-3.5" />
                      {a}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <div className="h-56 overflow-hidden rounded-2xl border border-gray-200">
              <NegrosMap
                properties={communityListings}
                hoveredPropertyId={null}
                selectedPropertyId={null}
                onHoverProperty={() => {}}
                onSelectProperty={onSelectProperty}
                focusPoint={{ x: s.mapX, y: s.mapY }}
                initialZoom={1.9}
                embedded
              />
            </div>
          </div>
        </div>

        <div>
          <h3 className="font-serif text-2xl text-gray-900">
            Available Listings in {s.name} ({communityListings.length})
          </h3>
          {communityListings.length === 0 ? (
            <div className="mt-3 rounded-2xl border border-dashed border-gray-300 bg-white p-8 text-center text-xs text-gray-500">
              No active listings are currently linked to {s.name}. Admins can assign
              properties from the Admin Dashboard.
            </div>
          ) : (
            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {communityListings.map((p) => (
                <div
                  key={p.id}
                  onClick={() => onSelectProperty(p)}
                  className="cursor-pointer overflow-hidden rounded-2xl border border-gray-200 bg-white transition hover:border-green-800 hover:shadow-md"
                >
                  <img
                    src={p.images[0]}
                    alt={p.title}
                    className="h-44 w-full object-cover"
                  />
                  <div className="p-4">
                    <div className="text-lg font-bold text-green-900">
                      {peso(p.price)}
                      {p.mode === "rent" ? "/mo" : ""}
                    </div>
                    <div className="truncate text-sm font-semibold text-gray-900">
                      {p.title}
                    </div>
                    <div className="mt-1 text-xs text-gray-500">
                      {p.beds > 0 ? `${p.beds} bd · ${p.baths} ba · ` : ""}
                      {p.floorSqm > 0 ? `${p.floorSqm} sqm` : `${p.lotSqm} sqm lot`}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="page-enter space-y-5 p-4 sm:p-6">
      <div>
        <h2 className="font-serif text-2xl text-gray-900">
          Negros Occidental Subdivisions &amp; Estates
        </h2>
        <p className="text-xs text-gray-500">
          Browse master-planned communities in Bacolod, Talisay, and Silay. Standalone
          properties remain available in the main Catalog.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {subdivisions.map((s) => {
          const count = properties.filter((p) => p.subdivisionId === s.id).length;
          return (
            <article
              key={s.id}
              onClick={() => onSelectSubdivision(s)}
              className="group cursor-pointer overflow-hidden rounded-2xl border border-gray-200 bg-white transition hover:border-green-800 hover:shadow-lg"
            >
              <div className="relative h-48 overflow-hidden">
                <img
                  src={s.bannerImage}
                  alt={s.name}
                  className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                />
                <span className="absolute right-3 top-3 rounded-full bg-white/95 px-2.5 py-0.5 text-[11px] font-bold text-green-900 shadow-xs">
                  {count} {count === 1 ? "Listing" : "Listings"}
                </span>
              </div>
              <div className="p-4">
                <div className="text-[11px] font-semibold uppercase tracking-wider text-green-800">
                  {s.developer}
                </div>
                <h3 className="font-serif text-2xl text-gray-900">{s.name}</h3>
                <p className="text-xs text-gray-500">
                  Barangay {s.barangay}, {s.city}
                </p>
                <p className="mt-2 line-clamp-2 text-xs text-gray-600">
                  {s.description}
                </p>
                <div className="mt-3 flex flex-wrap gap-1">
                  {s.amenities.slice(0, 3).map((a) => (
                    <span
                      key={a}
                      className="rounded-md bg-beige-100 px-2 py-0.5 text-[10px] font-semibold text-gray-700"
                    >
                      {a}
                    </span>
                  ))}
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
