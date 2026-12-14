"use client";

import Link from "next/link";
import React, { useMemo, useState } from "react";
import {
  calcMonthlyMortgage,
  getGpsDirectionsUrl,
  peso,
} from "@/data/negros-properties";
import { AgentProfile, Property } from "@/types/real-estate";
import AccurateFloorPlan from "./AccurateFloorPlan";
import { Icon } from "./Icons";
import LocationStreetView from "./LocationStreetView";
import NegrosMap from "./NegrosMap";

interface PropertyDetailModalProps {
  property: Property;
  assignedAgent?: AgentProfile;
  isFavorite: boolean;
  onToggleFavorite: (id: number) => void;
  onClose: () => void;
  onScheduleTour: (
    property: Property,
    tourType: "In-Person" | "Video",
    date: string,
    timeSlot: string
  ) => void;
  onSendMessage: (
    property: Property,
    name: string,
    email: string,
    phone: string,
    text: string
  ) => void;
}

type MediaTab = "photos" | "floorplan" | "gpsmap";

export default function PropertyDetailModal({
  property: p,
  assignedAgent,
  isFavorite,
  onToggleFavorite,
  onClose,
  onScheduleTour,
  onSendMessage,
}: PropertyDetailModalProps) {
  const [mediaTab, setMediaTab] = useState<MediaTab>("photos");
  const [photoIdx, setPhotoIdx] = useState(0);

  const [dpPct, setDpPct] = useState(20);
  const [rate, setRate] = useState(6.75);
  const [years, setYears] = useState(20);
  const [monthlyTaxIns, setMonthlyTaxIns] = useState(
    Math.round((p.annualPropertyTax || 12000) / 12 + 1500)
  );

  const [commuteDest, setCommuteDest] = useState<
    "bacolodCapitol" | "airportSilay" | "upperEast" | "smBacolod"
  >("bacolodCapitol");

  const [tourType, setTourType] = useState<"In-Person" | "Video">("In-Person");
  const [tourDate, setTourDate] = useState("2026-12-16");
  const [tourTime, setTourTime] = useState("10:00 AM");
  const [tourConfirmed, setTourConfirmed] = useState(false);

  const [contactName, setContactName] = useState("");
  const [contactEmail, setContactEmail] = useState("");
  const [contactPhone, setContactPhone] = useState("");
  const [contactMsg, setContactMsg] = useState(
    `Hi ${p.agent.name.split(" ")[0]}, I'd like more details about ${p.title} in ${p.barangay}, ${p.city}.`
  );
  const [msgSent, setMsgSent] = useState(false);
  const [copiedShare, setCopiedShare] = useState(false);

  const dpAmount = Math.round((p.price * dpPct) / 100);
  const mortgage = useMemo(
    () => calcMonthlyMortgage(p.price, dpAmount, rate, years, monthlyTaxIns),
    [p.price, dpAmount, rate, years, monthlyTaxIns]
  );

  const handleShare = () => {
    const shareUrl =
      typeof window !== "undefined"
        ? `${window.location.origin}/?listing=${p.id}`
        : "";
    if (typeof navigator !== "undefined" && navigator.clipboard && shareUrl) {
      navigator.clipboard.writeText(shareUrl).catch(() => {});
    }
    setCopiedShare(true);
    setTimeout(() => setCopiedShare(false), 2200);
  };

  const handleTourSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onScheduleTour(p, tourType, tourDate, tourTime);
    setTourConfirmed(true);
    setTimeout(() => setTourConfirmed(false), 3000);
  };

  const handleAgentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSendMessage(
      p,
      contactName || "Guest Buyer",
      contactEmail || "guest@example.com",
      contactPhone || "+63 917 000 0000",
      contactMsg
    );
    setMsgSent(true);
    setTimeout(() => setMsgSent(false), 3000);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/60 p-2 sm:p-5 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="page-enter relative my-2 w-full max-w-6xl overflow-hidden rounded-3xl bg-beige-50 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="no-print sticky top-0 z-30 flex items-center justify-between border-b border-gray-200 bg-white/95 px-5 py-3 backdrop-blur">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="rounded-full bg-green-100 px-2.5 py-0.5 text-[11px] font-bold uppercase text-green-900">
                {p.mode === "buy" ? "For Sale" : p.mode === "rent" ? "For Rent" : "Sold"}
              </span>
              <span className="truncate text-sm font-semibold text-gray-900">
                {p.title}
              </span>
            </div>
            <div className="truncate text-xs text-gray-500">
              {p.address}, {p.barangay}, {p.city}, Negros Occidental {p.zip}
            </div>
          </div>

          <div className="flex items-center gap-2">
            <a
              href={getGpsDirectionsUrl(p.lat, p.lng)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-xl bg-green-800 px-3 py-1.5 text-xs font-semibold text-white hover:bg-green-900"
            >
              <Icon.Navigation className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">GPS Directions</span>
            </a>
            <button
              type="button"
              onClick={() => onToggleFavorite(p.id)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-gray-300 bg-white px-3 py-1.5 text-xs font-semibold text-gray-800 hover:bg-gray-50"
            >
              <Icon.Heart filled={isFavorite} className="h-4 w-4" />
              <span className="hidden sm:inline">{isFavorite ? "Saved" : "Save"}</span>
            </button>
            <button
              type="button"
              onClick={handleShare}
              className="inline-flex items-center gap-1.5 rounded-xl border border-gray-300 bg-white px-3 py-1.5 text-xs font-semibold text-gray-800 hover:bg-gray-50"
            >
              <Icon.Share className="h-4 w-4" />
              <span className="hidden sm:inline">
                {copiedShare ? "Link Copied!" : "Share"}
              </span>
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 rounded-xl border border-gray-300 bg-white px-3 py-1.5 text-xs font-semibold text-gray-800 hover:bg-gray-50"
            >
              <Icon.Printer className="h-4 w-4" />
              <span className="hidden sm:inline">Print Flyer</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close property detail"
              className="rounded-xl bg-gray-100 p-2 text-gray-700 hover:bg-gray-200"
            >
              <Icon.Close className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="bg-gray-900 p-4 sm:p-5 text-white">
          <div className="no-print mb-3 flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setMediaTab("photos")}
              className={`rounded-full px-3.5 py-1 text-xs font-semibold transition ${
                mediaTab === "photos"
                  ? "bg-white text-gray-900"
                  : "bg-white/10 text-white hover:bg-white/20"
              }`}
            >
              Photos ({p.images.length})
            </button>
            <button
              type="button"
              onClick={() => setMediaTab("floorplan")}
              className={`rounded-full px-3.5 py-1 text-xs font-semibold transition ${
                mediaTab === "floorplan"
                  ? "bg-white text-gray-900"
                  : "bg-white/10 text-white hover:bg-white/20"
              }`}
            >
              Floor Plans
            </button>
            <button
              type="button"
              onClick={() => setMediaTab("gpsmap")}
              className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1 text-xs font-semibold transition ${
                mediaTab === "gpsmap"
                  ? "bg-white text-gray-900"
                  : "bg-green-800 text-white hover:bg-green-700"
              }`}
            >
              <Icon.Map className="h-3.5 w-3.5" />
              <span>GPS Map</span>
            </button>
          </div>

          {mediaTab === "photos" && (
            <div className="space-y-3">
              <div className="relative h-72 sm:h-96 w-full overflow-hidden rounded-2xl bg-black">
                <img
                  src={p.images[photoIdx]}
                  alt={p.title}
                  className="h-full w-full object-cover"
                />
                {p.images.length > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={() =>
                        setPhotoIdx((i) => (i - 1 + p.images.length) % p.images.length)
                      }
                      className="no-print absolute left-3 top-1/2 -translate-y-1/2 rounded-full bg-black/60 p-2 text-white hover:bg-black"
                    >
                      <Icon.ChevronLeft className="h-5 w-5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setPhotoIdx((i) => (i + 1) % p.images.length)}
                      className="no-print absolute right-3 top-1/2 -translate-y-1/2 rounded-full bg-black/60 p-2 text-white hover:bg-black"
                    >
                      <Icon.ChevronRight className="h-5 w-5" />
                    </button>
                  </>
                )}
              </div>
              <div className="no-print flex gap-2 overflow-x-auto">
                {p.images.map((img, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => setPhotoIdx(i)}
                    className={`h-16 w-24 shrink-0 overflow-hidden rounded-xl border-2 transition ${
                      i === photoIdx ? "border-white" : "border-transparent opacity-60 hover:opacity-100"
                    }`}
                  >
                    <img src={img} alt="" className="h-full w-full object-cover" />
                  </button>
                ))}
              </div>
            </div>
          )}

          {mediaTab === "floorplan" && <AccurateFloorPlan property={p} />}

          {mediaTab === "gpsmap" && (
            <div className="h-72 sm:h-96 w-full overflow-hidden rounded-2xl border border-white/15">
              <NegrosMap
                properties={[p]}
                hoveredPropertyId={p.id}
                selectedPropertyId={p.id}
                onHoverProperty={() => {}}
                onSelectProperty={() => {}}
                focusPoint={{ x: p.mapX, y: p.mapY }}
                initialZoom={1.9}
                embedded
              />
            </div>
          )}
        </div>

        <div className="grid gap-6 p-5 sm:p-7 lg:grid-cols-3">
          <div className="space-y-7 lg:col-span-2">
            <section className="rounded-2xl border border-gray-200 bg-white p-5">
              <div className="flex flex-wrap items-baseline justify-between gap-3">
                <div>
                  <div className="text-3xl font-bold text-gray-900">
                    {peso(p.price)}
                    {p.mode === "rent" && (
                      <span className="text-base font-normal text-gray-500">/month</span>
                    )}
                  </div>
                  <p className="mt-1 text-sm text-gray-600">
                    {p.address}, {p.barangay}, {p.city}, Negros Occidental {p.zip}
                  </p>
                </div>
                <div className="flex gap-4 text-center">
                  {p.beds > 0 && (
                    <div>
                      <div className="text-lg font-bold text-gray-900">{p.beds}</div>
                      <div className="text-[11px] text-gray-500">Beds</div>
                    </div>
                  )}
                  {p.baths > 0 && (
                    <div>
                      <div className="text-lg font-bold text-gray-900">{p.baths}</div>
                      <div className="text-[11px] text-gray-500">Baths</div>
                    </div>
                  )}
                  {p.floorSqm > 0 && (
                    <div>
                      <div className="text-lg font-bold text-gray-900">{p.floorSqm}</div>
                      <div className="text-[11px] text-gray-500">Floor sqm</div>
                    </div>
                  )}
                  {p.lotSqm > 0 && (
                    <div>
                      <div className="text-lg font-bold text-gray-900">{p.lotSqm}</div>
                      <div className="text-[11px] text-gray-500">Lot sqm</div>
                    </div>
                  )}
                </div>
              </div>

              <p className="mt-4 text-sm leading-relaxed text-gray-700">{p.description}</p>

              <div className="mt-5 grid grid-cols-2 gap-3 border-t border-gray-100 pt-4 text-xs sm:grid-cols-3">
                <div>
                  <span className="text-gray-500">Property Type</span>
                  <div className="font-semibold text-gray-900">{p.type}</div>
                </div>
                <div>
                  <span className="text-gray-500">Year Built</span>
                  <div className="font-semibold text-gray-900">{p.yearBuilt}</div>
                </div>
                <div>
                  <span className="text-gray-500">Lot Size</span>
                  <div className="font-semibold text-gray-900">
                    {p.lotSqm > 0 ? `${p.lotSqm} sqm` : "Condo Common Lot"}
                  </div>
                </div>
                <div>
                  <span className="text-gray-500">HOA Fees</span>
                  <div className="font-semibold text-gray-900">
                    {p.hoaFeeMonthly > 0 ? `${peso(p.hoaFeeMonthly)}/mo` : "None"}
                  </div>
                </div>
                <div>
                  <span className="text-gray-500">Annual Property Tax</span>
                  <div className="font-semibold text-gray-900">
                    {p.annualPropertyTax > 0 ? peso(p.annualPropertyTax) : "Included"}
                  </div>
                </div>
                <div>
                  <span className="text-gray-500">Flood Risk</span>
                  <div className="font-semibold text-gray-900">{p.floodRisk}</div>
                </div>
              </div>

              <div className="mt-5 grid gap-4 border-t border-gray-100 pt-4 sm:grid-cols-2">
                <div>
                  <h4 className="mb-2 text-xs font-bold uppercase tracking-wider text-gray-500">
                    Interior Features
                  </h4>
                  <ul className="space-y-1 text-xs text-gray-700">
                    {p.interiorFeatures.map((f) => (
                      <li key={f} className="flex items-center gap-1.5">
                        <Icon.Check className="h-3.5 w-3.5 text-green-800" />
                        <span>{f}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <div>
                  <h4 className="mb-2 text-xs font-bold uppercase tracking-wider text-gray-500">
                    Exterior &amp; Community
                  </h4>
                  <ul className="space-y-1 text-xs text-gray-700">
                    {p.exteriorFeatures.map((f) => (
                      <li key={f} className="flex items-center gap-1.5">
                        <Icon.Check className="h-3.5 w-3.5 text-green-800" />
                        <span>{f}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </section>

            {p.mode !== "rent" && (
              <section className="rounded-2xl border border-gray-200 bg-white p-5">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <div>
                    <h3 className="font-serif text-2xl text-gray-900">
                      Mortgage Calculator
                    </h3>
                    <p className="text-xs text-gray-500">
                      Estimate your monthly payment in Negros Occidental
                    </p>
                  </div>
                  <div className="text-right">
                    <div className="text-2xl font-bold text-green-900">
                      {peso(mortgage.totalMonthly)}
                      <span className="text-xs font-normal text-gray-500">/mo</span>
                    </div>
                    <div className="text-[11px] text-gray-500">
                      P&amp;I {peso(mortgage.principalAndInterest)} + Tax/Ins{" "}
                      {peso(mortgage.taxAndInsurance)}
                    </div>
                  </div>
                </div>

                <div className="mt-4 grid gap-4 sm:grid-cols-2">
                  <div>
                    <div className="mb-1 flex justify-between text-xs font-medium">
                      <span>Down Payment ({dpPct}%)</span>
                      <span>{peso(dpAmount)}</span>
                    </div>
                    <input
                      type="range"
                      min={10}
                      max={60}
                      step={5}
                      value={dpPct}
                      onChange={(e) => setDpPct(Number(e.target.value))}
                      className="w-full"
                    />
                  </div>
                  <div>
                    <div className="mb-1 flex justify-between text-xs font-medium">
                      <span>Interest Rate</span>
                      <span>{rate.toFixed(2)}%</span>
                    </div>
                    <input
                      type="range"
                      min={4}
                      max={11}
                      step={0.25}
                      value={rate}
                      onChange={(e) => setRate(Number(e.target.value))}
                      className="w-full"
                    />
                  </div>
                  <div>
                    <div className="mb-1 flex justify-between text-xs font-medium">
                      <span>Loan Term</span>
                      <span>{years} years</span>
                    </div>
                    <input
                      type="range"
                      min={5}
                      max={30}
                      step={5}
                      value={years}
                      onChange={(e) => setYears(Number(e.target.value))}
                      className="w-full"
                    />
                  </div>
                  <div>
                    <div className="mb-1 flex justify-between text-xs font-medium">
                      <span>Est. Taxes &amp; Insurance</span>
                      <span>{peso(monthlyTaxIns)}/mo</span>
                    </div>
                    <input
                      type="range"
                      min={500}
                      max={10000}
                      step={250}
                      value={monthlyTaxIns}
                      onChange={(e) => setMonthlyTaxIns(Number(e.target.value))}
                      className="w-full"
                    />
                  </div>
                </div>
              </section>
            )}

            {/* Payment Details & Terms */}
            {p.mode !== "rent" && (
              <section className="rounded-2xl border border-gray-200 bg-white p-5 space-y-4">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <div>
                    <h3 className="font-serif text-2xl text-gray-900">
                      Payment Details &amp; Terms
                    </h3>
                    <p className="text-xs text-gray-500">
                      Breakdown of reservation, down payment, and approved settlement channels
                    </p>
                  </div>
                  <Link
                    href={`/payment?propertyId=${p.id}`}
                    className="no-print text-xs font-semibold text-green-800 hover:underline"
                  >
                    Open Payment Page →
                  </Link>
                </div>

                <div className="grid gap-3 text-xs sm:grid-cols-3">
                  <div className="rounded-xl border border-gray-200 bg-beige-50 p-3">
                    <div className="text-gray-500">Reservation Fee</div>
                    <div className="mt-0.5 text-base font-bold text-green-900">
                      {peso(50000)}
                    </div>
                    <div className="text-[11px] text-gray-500">Due upon booking</div>
                  </div>
                  <div className="rounded-xl border border-gray-200 bg-beige-50 p-3">
                    <div className="text-gray-500">Down Payment (20%)</div>
                    <div className="mt-0.5 text-base font-bold text-gray-900">
                      {peso(Math.round(p.price * 0.2))}
                    </div>
                    <div className="text-[11px] text-gray-500">Within 30 days (less res. fee)</div>
                  </div>
                  <div className="rounded-xl border border-gray-200 bg-beige-50 p-3">
                    <div className="text-gray-500">Remaining Balance (80%)</div>
                    <div className="mt-0.5 text-base font-bold text-gray-900">
                      {peso(p.price - Math.round(p.price * 0.2))}
                    </div>
                    <div className="text-[11px] text-gray-500">Bank financing or lump sum</div>
                  </div>
                </div>

                <div className="rounded-xl border border-green-800/20 bg-green-100/60 p-3.5 text-xs space-y-1">
                  <div className="font-bold text-green-900">
                    Approved Payment Methods
                  </div>
                  <p className="text-gray-700">
                    <strong>Bank Transfer:</strong> Gaje Homes Real Estate Properties (BPI 1045-8821-09)
                  </p>
                  <p className="text-gray-700">
                    <strong>Bank Financing:</strong> BDO Unibank, BPI, Metrobank, or UnionBank
                  </p>
                  <p className="text-gray-700">
                    <strong>Other Approved Payment:</strong> Manager&apos;s Check / accredited developer billing
                  </p>
                </div>
              </section>
            )}

            <section className="rounded-2xl border border-gray-200 bg-white p-5 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="font-serif text-2xl text-gray-900">
                    Neighborhood &amp; GPS Location
                  </h3>
                  <p className="text-xs text-gray-500">
                    {p.barangay}, {p.city} · {p.schoolDistrict} · GPS:{" "}
                    <span className="font-mono">
                      {p.lat.toFixed(4)}°N, {p.lng.toFixed(4)}°E
                    </span>
                  </p>
                </div>
                <a
                  href={getGpsDirectionsUrl(p.lat, p.lng)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="no-print inline-flex items-center gap-1.5 rounded-xl bg-green-800 px-3.5 py-2 text-xs font-semibold text-white hover:bg-green-900"
                >
                  <Icon.Navigation className="h-3.5 w-3.5" />
                  <span>Open GPS Directions</span>
                </a>
              </div>

              <div className="no-print">
                <LocationStreetView
                  latitude={p.lat}
                  longitude={p.lng}
                  title={p.title}
                  address={`${p.address}, ${p.barangay}, ${p.city}, Negros Occidental`}
                />
              </div>

              <div className="grid grid-cols-3 gap-3">
                {[
                  { label: "Walk Score", val: p.scores.walk },
                  { label: "Transit Score", val: p.scores.transit },
                  { label: "Bike Score", val: p.scores.bike },
                ].map((s) => (
                  <div
                    key={s.label}
                    className="rounded-xl border border-gray-200 bg-beige-50 p-3 text-center"
                  >
                    <div className="text-2xl font-bold text-green-900">{s.val}</div>
                    <div className="text-[11px] font-medium text-gray-600">{s.label}</div>
                  </div>
                ))}
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <h4 className="mb-2 text-xs font-bold uppercase tracking-wider text-gray-500">
                    Nearby Schools
                  </h4>
                  <div className="space-y-2">
                    {p.nearbySchools.map((sc) => (
                      <div
                        key={sc.name}
                        className="flex items-center justify-between rounded-xl border border-gray-100 bg-beige-50 px-3 py-2 text-xs"
                      >
                        <div>
                          <div className="font-semibold text-gray-900">{sc.name}</div>
                          <div className="text-[11px] text-gray-500">
                            {sc.level} · {sc.distanceKm} km
                          </div>
                        </div>
                        <span className="rounded-lg bg-green-800 px-2 py-0.5 font-bold text-white">
                          {sc.rating}/10
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <h4 className="mb-2 text-xs font-bold uppercase tracking-wider text-gray-500">
                    Local Restaurants &amp; Groceries
                  </h4>
                  <div className="space-y-2">
                    {p.nearbyPlaces.map((pl) => (
                      <div
                        key={pl.name}
                        className="flex items-center justify-between rounded-xl border border-gray-100 bg-beige-50 px-3 py-2 text-xs"
                      >
                        <div>
                          <div className="font-semibold text-gray-900">{pl.name}</div>
                          <div className="text-[11px] text-gray-500">{pl.category}</div>
                        </div>
                        <span className="font-semibold text-gray-700">
                          {pl.distanceKm} km
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="rounded-xl border border-green-800/20 bg-green-100/60 p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <div className="text-xs font-bold uppercase tracking-wider text-green-900">
                      Commute Time Estimator
                    </div>
                    <div className="text-xs text-gray-600">
                      Estimated driving time from {p.barangay}, {p.city}
                    </div>
                  </div>
                  <select
                    value={commuteDest}
                    onChange={(e) =>
                      setCommuteDest(
                        e.target.value as
                          | "bacolodCapitol"
                          | "airportSilay"
                          | "upperEast"
                          | "smBacolod"
                      )
                    }
                    className="rounded-lg border border-gray-300 bg-white px-2.5 py-1.5 text-xs font-medium"
                  >
                    <option value="bacolodCapitol">Bacolod Capitol Lagoon</option>
                    <option value="airportSilay">Bacolod-Silay Airport</option>
                    <option value="upperEast">Megaworld Upper East</option>
                    <option value="smBacolod">SM City Bacolod</option>
                  </select>
                </div>
                <div className="mt-2 text-lg font-bold text-green-900">
                  ~{p.commuteMinutes[commuteDest]} minutes by car
                </div>
              </div>
            </section>

            <section className="rounded-2xl border border-gray-200 bg-white p-5">
              <h3 className="font-serif text-2xl text-gray-900">
                Price &amp; Tax History
              </h3>
              <div className="mt-3 divide-y divide-gray-100 text-xs">
                {p.priceHistory.map((ev, idx) => (
                  <div key={idx} className="flex items-center justify-between py-2.5">
                    <div>
                      <span className="font-semibold text-gray-900">{ev.event}</span>
                      <span className="ml-2 text-gray-500">{ev.date}</span>
                      {ev.note && (
                        <div className="text-[11px] text-gray-500">{ev.note}</div>
                      )}
                    </div>
                    <div className="font-bold text-gray-900">{peso(ev.price)}</div>
                  </div>
                ))}
              </div>
            </section>
          </div>

          <aside className="no-print lg:sticky lg:top-20 lg:self-start space-y-4">
            <form
              onSubmit={handleTourSubmit}
              className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm"
            >
              <div className="mb-3 flex items-center gap-2">
                <Icon.Calendar className="h-4 w-4 text-green-800" />
                <h4 className="text-sm font-bold text-gray-900">Request a Tour</h4>
              </div>

              <div className="mb-3 grid grid-cols-2 gap-1.5 rounded-xl bg-gray-100 p-1 text-xs font-semibold">
                {(["In-Person", "Video"] as const).map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setTourType(t)}
                    className={`rounded-lg py-1.5 transition ${
                      tourType === t
                        ? "bg-green-800 text-white"
                        : "text-gray-700 hover:text-gray-900"
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>

              <div className="mb-3 grid grid-cols-2 gap-2 text-xs">
                <div>
                  <label className="mb-1 block font-medium text-gray-600">Date</label>
                  <input
                    type="date"
                    value={tourDate}
                    onChange={(e) => setTourDate(e.target.value)}
                    className="w-full rounded-lg border border-gray-300 px-2 py-1.5"
                    required
                  />
                </div>
                <div>
                  <label className="mb-1 block font-medium text-gray-600">Time</label>
                  <select
                    value={tourTime}
                    onChange={(e) => setTourTime(e.target.value)}
                    className="w-full rounded-lg border border-gray-300 px-2 py-1.5"
                  >
                    <option>9:00 AM</option>
                    <option>10:00 AM</option>
                    <option>2:00 PM</option>
                    <option>4:00 PM</option>
                  </select>
                </div>
              </div>

              <button
                type="submit"
                className="w-full rounded-xl bg-green-800 py-2.5 text-xs font-semibold text-white hover:bg-green-900 transition"
              >
                {tourConfirmed ? "Tour Requested!" : `Schedule ${tourType} Tour`}
              </button>
            </form>

            {p.mode !== "rent" && (
              <div className="rounded-2xl border border-green-800/20 bg-green-100/70 p-4 space-y-2">
                <div className="text-xs font-bold uppercase tracking-wider text-green-900">
                  Reserve &amp; Financing
                </div>
                <Link
                  href={`/reserve?propertyId=${p.id}`}
                  className="block w-full rounded-xl bg-green-800 py-2.5 text-center text-xs font-semibold text-white hover:bg-green-900 transition"
                >
                  Reserve Property (₱50,000 Fee)
                </Link>
                <div className="grid grid-cols-2 gap-2">
                  <Link
                    href={`/payment?propertyId=${p.id}`}
                    className="rounded-xl border border-green-800/30 bg-white py-2 text-center text-[11px] font-semibold text-green-900 hover:bg-green-50"
                  >
                    Down Payment
                  </Link>
                  <Link
                    href={`/financing?propertyId=${p.id}`}
                    className="rounded-xl border border-green-800/30 bg-white py-2 text-center text-[11px] font-semibold text-green-900 hover:bg-green-50"
                  >
                    Financing Calc
                  </Link>
                </div>
              </div>
            )}

            <form
              onSubmit={handleAgentSubmit}
              className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm space-y-2.5"
            >
              <div className="flex items-center gap-3 border-b border-gray-100 pb-2.5">
                {assignedAgent?.photo && (
                  <img
                    src={assignedAgent.photo}
                    alt={p.agent.name}
                    className="h-12 w-12 shrink-0 rounded-full object-cover border border-gray-200"
                  />
                )}
                <div className="min-w-0">
                  <div className="truncate text-sm font-bold text-gray-900">
                    {assignedAgent?.name ?? p.agent.name}
                  </div>
                  <div className="truncate text-[11px] text-gray-500">
                    {assignedAgent?.role ?? p.agent.role} · {assignedAgent?.license ?? p.agent.license}
                  </div>
                  <div className="truncate text-xs font-medium text-green-800">
                    {assignedAgent?.phone ?? p.agent.phone}
                  </div>
                </div>
              </div>

              <input
                type="text"
                placeholder="Your Name"
                value={contactName}
                onChange={(e) => setContactName(e.target.value)}
                required
                className="w-full rounded-lg border border-gray-300 px-3 py-1.5 text-xs"
              />
              <input
                type="email"
                placeholder="Email Address"
                value={contactEmail}
                onChange={(e) => setContactEmail(e.target.value)}
                required
                className="w-full rounded-lg border border-gray-300 px-3 py-1.5 text-xs"
              />
              <input
                type="tel"
                placeholder="Phone Number (+63...)"
                value={contactPhone}
                onChange={(e) => setContactPhone(e.target.value)}
                required
                className="w-full rounded-lg border border-gray-300 px-3 py-1.5 text-xs"
              />
              <textarea
                rows={3}
                value={contactMsg}
                onChange={(e) => setContactMsg(e.target.value)}
                className="w-full rounded-lg border border-gray-300 px-3 py-1.5 text-xs"
              />
              <button
                type="submit"
                className="w-full rounded-xl bg-gray-900 py-2.5 text-xs font-semibold text-white hover:bg-green-800 transition"
              >
                {msgSent ? "Message Sent to Agent!" : "Contact Agent"}
              </button>
            </form>
          </aside>
        </div>
      </div>
    </div>
  );
}
