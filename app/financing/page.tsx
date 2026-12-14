"use client";

import React, { Suspense, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Icon } from "@/components/Icons";
import { INITIAL_PROPERTIES, INITIAL_SITE_SETTINGS } from "@/data/admin-seed";
import { calcMonthlyMortgage, peso } from "@/data/negros-properties";

function FinancingContent() {
  const params = useSearchParams();
  const propertyId = Number(params.get("propertyId") || INITIAL_PROPERTIES[0].id);

  const property = useMemo(
    () =>
      INITIAL_PROPERTIES.find((p) => p.id === propertyId) ?? INITIAL_PROPERTIES[0],
    [propertyId]
  );

  const settings = INITIAL_SITE_SETTINGS;
  const [finPrice, setFinPrice] = useState(property.price);
  const [finDownPayment, setFinDownPayment] = useState(
    Math.round((property.price * settings.defaultDownPaymentPct) / 100)
  );
  const [finRate, setFinRate] = useState(settings.defaultInterestRate);
  const [finTermYears, setFinTermYears] = useState(settings.defaultLoanTermYears);

  const finRemaining = Math.max(0, finPrice - finDownPayment);
  const finResult = useMemo(
    () => calcMonthlyMortgage(finPrice, finDownPayment, finRate, finTermYears, 0),
    [finPrice, finDownPayment, finRate, finTermYears]
  );

  return (
    <div className="min-h-screen bg-beige-50">
      <header className="border-b border-gray-200 bg-white px-6 py-3.5">
        <div className="mx-auto flex max-w-3xl items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5">
            <Icon.Logo className="h-8 w-8" />
            <span className="font-serif text-xl text-green-900">Gaje Homes</span>
          </Link>
          <div className="flex items-center gap-4 text-xs font-semibold">
            <Link
              href={`/payment?propertyId=${property.id}`}
              className="text-gray-700 hover:text-green-900"
            >
              Down Payment
            </Link>
            <Link href="/" className="text-green-800 hover:underline">
              ← Back to Catalog
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-4 py-8">
        <div className="overflow-hidden rounded-3xl border border-gray-200 bg-white shadow-sm">
          <div className="border-b border-gray-100 bg-beige-50 px-6 py-5">
            <span className="text-[11px] font-bold uppercase tracking-wider text-green-800">
              Interest &amp; Financing Calculator
            </span>
            <h1 className="font-serif text-3xl text-gray-900">{property.title}</h1>
            <p className="text-xs text-gray-500">
              {property.address}, {property.barangay}, {property.city}, Negros Occidental
            </p>
          </div>

          <div className="p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-green-800/20 bg-green-100/70 p-4">
              <div>
                <div className="text-xs font-bold uppercase tracking-wider text-green-900">
                  Estimated Monthly Amortization
                </div>
                <div className="text-[11px] text-gray-600">
                  Remaining balance {peso(finRemaining)} at {finRate}% p.a. for{" "}
                  {finTermYears} years
                </div>
              </div>
              <div className="text-3xl font-bold text-green-900">
                {peso(finResult.principalAndInterest)}
                <span className="text-xs font-normal text-gray-600">/mo</span>
              </div>
            </div>

            <div className="grid gap-3 text-xs sm:grid-cols-2">
              <div>
                <label className="mb-1 block font-semibold text-gray-700">
                  Property Price (PHP)
                </label>
                <input
                  type="number"
                  value={finPrice}
                  onChange={(e) => setFinPrice(Number(e.target.value) || 0)}
                  className="w-full rounded-xl border border-gray-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block font-semibold text-gray-700">
                  Down Payment (PHP)
                </label>
                <input
                  type="number"
                  value={finDownPayment}
                  onChange={(e) => setFinDownPayment(Number(e.target.value) || 0)}
                  className="w-full rounded-xl border border-gray-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block font-semibold text-gray-700">
                  Annual Interest Rate (%)
                </label>
                <input
                  type="number"
                  step="0.25"
                  value={finRate}
                  onChange={(e) => setFinRate(Number(e.target.value) || 0)}
                  className="w-full rounded-xl border border-gray-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block font-semibold text-gray-700">
                  Loan Term (Years)
                </label>
                <select
                  value={finTermYears}
                  onChange={(e) => setFinTermYears(Number(e.target.value))}
                  className="w-full rounded-xl border border-gray-300 px-3 py-2 text-sm"
                >
                  <option value={5}>5 years</option>
                  <option value={10}>10 years</option>
                  <option value={15}>15 years</option>
                  <option value={20}>20 years</option>
                  <option value={25}>25 years</option>
                </select>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-dashed border-gray-300 bg-beige-50 px-3.5 py-2.5 text-[11px] text-gray-600">
              <span>
                Example check: ₱3,000,000 price, ₱600,000 DP, 6% interest, 10 years →{" "}
                <strong>₱26,645/mo</strong>
              </span>
              <button
                type="button"
                onClick={() => {
                  setFinPrice(3000000);
                  setFinDownPayment(600000);
                  setFinRate(6);
                  setFinTermYears(10);
                }}
                className="font-semibold text-green-800 underline"
              >
                Load Example
              </button>
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <Link
                href={`/reserve?propertyId=${property.id}`}
                className="rounded-xl bg-green-800 px-5 py-2.5 text-xs font-semibold text-white hover:bg-green-900"
              >
                Reserve This Property →
              </Link>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

export default function FinancingPage() {
  return (
    <Suspense fallback={<div className="p-8 text-center text-sm">Loading calculator...</div>}>
      <FinancingContent />
    </Suspense>
  );
}
