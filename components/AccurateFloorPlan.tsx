"use client";

import React from "react";
import { Property } from "@/types/real-estate";

interface AccurateFloorPlanProps {
  property: Property;
}

export default function AccurateFloorPlan({ property: p }: AccurateFloorPlanProps) {
  const hasPool = p.amenities.includes("Pool");
  const hasBalcony = p.amenities.includes("Balcony");
  const hasGarage = p.amenities.includes("Parking");

  // Lot / Land Survey Plan
  if (p.type === "Lot/Land") {
    const frontage = Math.round(Math.sqrt(p.lotSqm * 0.67));
    const depth = Math.round(p.lotSqm / Math.max(1, frontage));
    return (
      <div className="flex h-72 sm:h-96 flex-col justify-between rounded-2xl bg-[#f7f5ef] p-4 sm:p-5 text-gray-900">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-gray-300 pb-2 text-xs">
          <div>
            <span className="font-bold text-green-900">LOT SURVEY PLAN</span> ·{" "}
            <span className="font-semibold">{p.title}</span>
          </div>
          <div className="font-mono text-[11px] text-gray-600">
            Lot Area: {p.lotSqm} sqm · Est. {frontage}m × {depth}m
          </div>
        </div>

        <svg viewBox="0 0 600 240" className="my-auto h-48 sm:h-60 w-full">
          {/* Road */}
          <rect x="40" y="195" width="520" height="32" fill="#e4e2de" rx="4" />
          <text x="300" y="215" textAnchor="middle" fontSize="11" fontWeight="700" fill="#4a4844">
            CONCRETE BARANGAY / HIGHWAY ACCESS ({frontage}m FRONTAGE)
          </text>

          {/* Lot Boundary */}
          <rect
            x="130"
            y="25"
            width="340"
            height="160"
            fill="#eef4ee"
            stroke="#2c4a2e"
            strokeWidth="3"
          />
          {/* Setback dashed */}
          <rect
            x="150"
            y="42"
            width="300"
            height="126"
            fill="none"
            stroke="#4a8a4c"
            strokeWidth="1.5"
            strokeDasharray="6 4"
          />

          <text x="300" y="95" textAnchor="middle" fontSize="15" fontWeight="700" fill="#1a2f1a">
            TITLED LOT — {p.lotSqm} SQM
          </text>
          <text x="300" y="116" textAnchor="middle" fontSize="11" fill="#4a4844">
            Buildable Envelope (2m Side &amp; 3m Front Setbacks)
          </text>
          <text x="300" y="136" textAnchor="middle" fontSize="10.5" fontWeight="600" fill="#2c4a2e">
            GPS: {p.lat.toFixed(4)}°N, {p.lng.toFixed(4)}°E
          </text>

          {/* Depth Label */}
          <text x="485" y="108" fontSize="11" fontWeight="700" fill="#2c4a2e">
            {depth}m
          </text>
          {/* Compass */}
          <circle cx="72" cy="52" r="18" fill="#ffffff" stroke="#2c4a2e" strokeWidth="1.5" />
          <text x="72" y="48" textAnchor="middle" fontSize="10" fontWeight="700" fill="#2c4a2e">
            N
          </text>
          <polygon points="72,36 68,43 76,43" fill="#2c4a2e" />
        </svg>
      </div>
    );
  }

  // Condo Floor Plan (1BR / 2BR / 3BR accurate layout)
  if (p.type === "Condo") {
    const livingW = Math.max(4.0, +(Math.sqrt(p.floorSqm) * 0.55).toFixed(1));
    const livingL = Math.max(4.5, +(p.floorSqm / (livingW * 2.2)).toFixed(1));
    const bedCount = Math.max(1, p.beds);

    return (
      <div className="flex h-72 sm:h-96 flex-col justify-between rounded-2xl bg-[#f7f5ef] p-4 sm:p-5 text-gray-900">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-gray-300 pb-2 text-xs">
          <div>
            <span className="font-bold text-green-900">CONDO UNIT PLAN</span> ·{" "}
            <span className="font-semibold">{p.title}</span>
          </div>
          <div className="font-mono text-[11px] text-gray-600">
            Floor: {p.floorSqm} sqm ({p.floorSqft} sqft) · {p.beds} Bed · {p.baths} Bath
          </div>
        </div>

        <svg viewBox="0 0 620 250" className="my-auto h-52 sm:h-64 w-full">
          {/* Outer Walls */}
          <rect x="30" y="20" width="560" height="205" fill="#ffffff" stroke="#1e1c1a" strokeWidth="3.5" />

          {/* Living + Dining + Kitchen */}
          <rect x="30" y="20" width="240" height="145" fill="#faf8f3" stroke="#2c4a2e" strokeWidth="2" />
          <text x="150" y="82" textAnchor="middle" fontSize="12" fontWeight="700" fill="#1a2f1a">
            Living &amp; Dining
          </text>
          <text x="150" y="99" textAnchor="middle" fontSize="10" fill="#4a4844">
            {livingW}m × {livingL}m
          </text>

          {/* Kitchenette / Kitchen */}
          <rect x="30" y="165" width="160" height="60" fill="#f0efec" stroke="#2c4a2e" strokeWidth="2" />
          <text x="110" y="198" textAnchor="middle" fontSize="11" fontWeight="600" fill="#1e1c1a">
            Kitchen &amp; Entry
          </text>

          {/* Balcony if applicable */}
          {hasBalcony ? (
            <>
              <rect x="190" y="165" width="80" height="60" fill="#eef4ee" stroke="#2c4a2e" strokeWidth="2" strokeDasharray="4 2" />
              <text x="230" y="198" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#2c4a2e">
                Balcony
              </text>
            </>
          ) : (
            <>
              <rect x="190" y="165" width="80" height="60" fill="#f8f8f7" stroke="#2c4a2e" strokeWidth="2" />
              <text x="230" y="198" textAnchor="middle" fontSize="10" fontWeight="600" fill="#4a4844">
                Utility
              </text>
            </>
          )}

          {/* Bedrooms & Bathrooms on right */}
          {Array.from({ length: bedCount }).map((_, idx) => {
            const boxW = 320 / bedCount;
            const xPos = 270 + idx * boxW;
            const label = idx === 0 ? "Primary Bedroom" : `Bedroom ${idx + 1}`;
            return (
              <g key={idx}>
                <rect x={xPos} y="20" width={boxW} height="145" fill="#faf8f3" stroke="#2c4a2e" strokeWidth="2" />
                <text x={xPos + boxW / 2} y="88" textAnchor="middle" fontSize="11" fontWeight="700" fill="#1a2f1a">
                  {label}
                </text>
                <text x={xPos + boxW / 2} y="104" textAnchor="middle" fontSize="9.5" fill="#4a4844">
                  {(3.2 + (idx === 0 ? 0.6 : 0)).toFixed(1)}m × 3.4m
                </text>
              </g>
            );
          })}

          {/* Baths */}
          {Array.from({ length: Math.max(1, p.baths) }).map((_, idx) => {
            const bathCount = Math.max(1, p.baths);
            const boxW = 320 / bathCount;
            const xPos = 270 + idx * boxW;
            return (
              <g key={idx}>
                <rect x={xPos} y="165" width={boxW} height="60" fill="#e8f0f2" stroke="#2c4a2e" strokeWidth="2" />
                <text x={xPos + boxW / 2} y="198" textAnchor="middle" fontSize="10.5" fontWeight="600" fill="#1e1c1a">
                  T&amp;B {idx + 1} (2.2m × 1.8m)
                </text>
              </g>
            );
          })}
        </svg>
      </div>
    );
  }

  // House / Townhouse Two-Zone Architectural Plan (Ground + Second Level)
  const isTwoStory = p.beds >= 3 || p.floorSqm >= 130;
  const upperBeds = isTwoStory ? p.beds : p.beds;

  return (
    <div className="flex h-72 sm:h-96 flex-col justify-between rounded-2xl bg-[#f7f5ef] p-4 sm:p-5 text-gray-900">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-gray-300 pb-2 text-xs">
        <div>
          <span className="font-bold text-green-900">
            {isTwoStory ? "2-STOREY FLOOR PLAN" : "SINGLE-LEVEL FLOOR PLAN"}
          </span>{" "}
          · <span className="font-semibold">{p.title}</span>
        </div>
        <div className="font-mono text-[11px] text-gray-600">
          Floor: {p.floorSqm} sqm · Lot: {p.lotSqm} sqm · {p.beds} Bed · {p.baths} Bath
        </div>
      </div>

      <svg viewBox="0 0 640 250" className="my-auto h-52 sm:h-64 w-full">
        {/* GROUND FLOOR */}
        <text x="155" y="16" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#2c4a2e">
          GROUND FLOOR (~{Math.round(p.floorSqm * (isTwoStory ? 0.52 : 1))} sqm)
        </text>
        <rect x="20" y="24" width="270" height="205" fill="#ffffff" stroke="#1e1c1a" strokeWidth="3" />

        {/* Living & Dining */}
        <rect x="20" y="24" width="165" height="125" fill="#faf8f3" stroke="#2c4a2e" strokeWidth="1.8" />
        <text x="102" y="82" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#1a2f1a">
          Living &amp; Dining
        </text>
        <text x="102" y="98" textAnchor="middle" fontSize="9.5" fill="#4a4844">
          5.2m × 4.5m
        </text>

        {/* Kitchen + Service */}
        <rect x="185" y="24" width="105" height="125" fill="#f0efec" stroke="#2c4a2e" strokeWidth="1.8" />
        <text x="237" y="82" textAnchor="middle" fontSize="11" fontWeight="600" fill="#1e1c1a">
          Kitchen &amp;
        </text>
        <text x="237" y="97" textAnchor="middle" fontSize="10" fill="#4a4844">
          Service Area
        </text>

        {/* Carport / Garage */}
        <rect x="20" y="149" width="135" height="80" fill="#e8e0cc" stroke="#2c4a2e" strokeWidth="1.8" />
        <text x="87" y="192" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#1e1c1a">
          {hasGarage ? "Covered Carport" : "Front Porch"}
        </text>

        {/* Lanai / Pool / Powder */}
        <rect x="155" y="149" width="135" height="80" fill={hasPool ? "#dbeafe" : "#eef4ee"} stroke="#2c4a2e" strokeWidth="1.8" />
        <text x="222" y="192" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#1a2f1a">
          {hasPool ? "Lanai & Pool Deck" : "Lanai & Powder Rm"}
        </text>

        {/* SECOND FLOOR / BEDROOM WING */}
        <text x="475" y="16" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#2c4a2e">
          {isTwoStory
            ? `SECOND FLOOR (~${Math.round(p.floorSqm * 0.48)} sqm)`
            : "BEDROOM & BATH WING"}
        </text>
        <rect x="330" y="24" width="290" height="205" fill="#ffffff" stroke="#1e1c1a" strokeWidth="3" />

        {/* Primary Suite */}
        <rect x="330" y="24" width="150" height="125" fill="#faf8f3" stroke="#2c4a2e" strokeWidth="1.8" />
        <text x="405" y="82" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#1a2f1a">
          Primary Suite
        </text>
        <text x="405" y="98" textAnchor="middle" fontSize="9.5" fill="#4a4844">
          4.4m × 3.8m · En-Suite
        </text>

        {/* Additional Bedrooms */}
        <rect x="480" y="24" width="140" height="125" fill="#faf8f3" stroke="#2c4a2e" strokeWidth="1.8" />
        <text x="550" y="82" textAnchor="middle" fontSize="11" fontWeight="700" fill="#1a2f1a">
          Bedrooms 2–{Math.max(2, upperBeds)}
        </text>
        <text x="550" y="98" textAnchor="middle" fontSize="9.5" fill="#4a4844">
          ({Math.max(1, upperBeds - 1)} Rooms · 3.4m × 3.2m)
        </text>

        {/* Baths & Hallway / Balcony */}
        <rect x="330" y="149" width="150" height="80" fill="#e8f0f2" stroke="#2c4a2e" strokeWidth="1.8" />
        <text x="405" y="192" textAnchor="middle" fontSize="10.5" fontWeight="600" fill="#1e1c1a">
          {p.baths} Bathrooms &amp; Hall
        </text>

        <rect x="480" y="149" width="140" height="80" fill="#eef4ee" stroke="#2c4a2e" strokeWidth="1.8" />
        <text x="550" y="192" textAnchor="middle" fontSize="10.5" fontWeight="600" fill="#2c4a2e">
          {hasBalcony ? "Upper Balcony" : "Family Den / Loft"}
        </text>
      </svg>
    </div>
  );
}
