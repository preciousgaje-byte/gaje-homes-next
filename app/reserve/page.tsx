"use client";

import React, { Suspense, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ADMIN_STORAGE_KEY } from "@/lib/storage-keys";
import { insertRow } from "@/lib/supabase-client";
import { getSession } from "@/lib/supabase-auth";
import { Icon } from "@/components/Icons";
import { INITIAL_PROPERTIES } from "@/data/admin-seed";
import { peso } from "@/data/negros-properties";
import { ReservationRecord } from "@/types/real-estate";

function ReserveContent() {
  const params = useSearchParams();
  const propertyId = Number(params.get("propertyId") || INITIAL_PROPERTIES[0].id);

  const property = useMemo(
    () =>
      INITIAL_PROPERTIES.find((p) => p.id === propertyId) ?? INITIAL_PROPERTIES[0],
    [propertyId]
  );

  const reservationFee = 50000;
  const [customerName, setCustomerName] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [reservationDate] = useState(new Date().toISOString().slice(0, 10));
  const [confirmed, setConfirmed] = useState(false);

  const handleSubmit = async (e: React.SyntheticEvent<HTMLFormElement>) => {
    e.preventDefault();
    const session = await getSession();
    const record: ReservationRecord = {
      id: "RES-" + Math.random().toString(36).slice(2, 8).toUpperCase(),
      propertyId: property.id,
      propertyTitle: property.title,
      propertyPrice: property.price,
      reservationFee,
      date: reservationDate,
      customerName,
      customerEmail,
      customerPhone,
      status: "Confirmed",
    };

    try {
      const adm = JSON.parse(localStorage.getItem(ADMIN_STORAGE_KEY) || "{}");
      const prevRes = Array.isArray(adm.reservations) ? adm.reservations : [];
      localStorage.setItem(
        ADMIN_STORAGE_KEY,
        JSON.stringify({ ...adm, reservations: [record, ...prevRes] })
      );
    } catch {
      // ignore
    }

    // Background sync to Supabase public.reservations when configured
    void insertRow("reservations", {
      id: record.id,
      property_id: record.propertyId,
      property_title: record.propertyTitle,
      property_price: record.propertyPrice,
      reservation_fee: record.reservationFee,
      reservation_date: record.date,
      customer_name: record.customerName,
      customer_email: record.customerEmail,
      customer_phone: record.customerPhone,
      status: record.status,
      user_id: session?.user.id ?? null,
      transaction_type: property.mode === "rent" ? "rent" : "buy",
    });

    setConfirmed(true);
  };

  return (
    <div className="min-h-screen bg-beige-50">
      <header className="border-b border-gray-200 bg-white px-6 py-3.5">
        <div className="mx-auto flex max-w-3xl items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5">
            <Icon.Logo className="h-8 w-8" />
            <span className="font-serif text-xl text-green-900">Gaje Homes</span>
          </Link>
          <Link
            href="/"
            className="text-xs font-semibold text-green-800 hover:underline"
          >
            ← Back to Catalog
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-4 py-8">
        <div className="overflow-hidden rounded-3xl border border-gray-200 bg-white shadow-sm">
          <div className="border-b border-gray-100 bg-beige-50 px-6 py-5">
            <span className="text-[11px] font-bold uppercase tracking-wider text-green-800">
              Property Reservation
            </span>
            <h1 className="font-serif text-3xl text-gray-900">
              {property.title}
            </h1>
            <p className="text-xs text-gray-500">
              {property.address}, {property.barangay}, {property.city}, Negros Occidental
            </p>
          </div>

          <div className="p-6">
            {confirmed ? (
              <div className="py-6 text-center space-y-3">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-green-100 text-green-800">
                  <Icon.Check className="h-7 w-7" />
                </div>
                <h2 className="font-serif text-3xl text-green-900">
                  Reservation Successful!
                </h2>
                <p className="text-sm font-medium text-gray-700">
                  Your property has been reserved.
                </p>
                <p className="text-xs text-gray-500">
                  {property.title} · Reservation Fee: {peso(reservationFee)} · Reserved
                  for {customerName}
                </p>
                <div className="pt-4 flex flex-wrap justify-center gap-3">
                  <Link
                    href={`/payment?propertyId=${property.id}`}
                    className="rounded-xl bg-green-800 px-5 py-2.5 text-xs font-semibold text-white hover:bg-green-900"
                  >
                    Proceed to Payment &amp; Down Payment →
                  </Link>
                  <Link
                    href="/"
                    className="rounded-xl border border-gray-300 px-4 py-2.5 text-xs font-semibold text-gray-700 hover:bg-gray-50"
                  >
                    Return to Catalog
                  </Link>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-5">
                <div className="rounded-2xl border border-gray-200 bg-beige-50 p-4 text-xs space-y-2">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Total Property Price</span>
                    <span className="font-bold text-gray-900">{peso(property.price)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Required Reservation Fee</span>
                    <span className="font-bold text-green-900">{peso(reservationFee)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Reservation Date</span>
                    <span className="font-medium text-gray-900">{reservationDate}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Current Status</span>
                    <span className="rounded-full bg-amber-100 px-2.5 py-0.5 font-semibold text-amber-800">
                      Available to Reserve
                    </span>
                  </div>
                </div>

                <div className="grid gap-3 text-xs sm:grid-cols-2">
                  <div className="sm:col-span-2">
                    <label className="mb-1 block font-semibold text-gray-700">
                      Customer Full Name
                    </label>
                    <input
                      type="text"
                      required
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      className="w-full rounded-xl border border-gray-300 px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block font-semibold text-gray-700">
                      Email Address
                    </label>
                    <input
                      type="email"
                      required
                      value={customerEmail}
                      onChange={(e) => setCustomerEmail(e.target.value)}
                      className="w-full rounded-xl border border-gray-300 px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block font-semibold text-gray-700">
                      Mobile Number
                    </label>
                    <input
                      type="tel"
                      required
                      value={customerPhone}
                      onChange={(e) => setCustomerPhone(e.target.value)}
                      className="w-full rounded-xl border border-gray-300 px-3 py-2 text-sm"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full rounded-xl bg-green-800 py-3 text-sm font-semibold text-white hover:bg-green-900 transition"
                >
                  Confirm Reservation
                </button>
              </form>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}

export default function ReservePage() {
  return (
    <Suspense fallback={<div className="p-8 text-center text-sm">Loading reservation...</div>}>
      <ReserveContent />
    </Suspense>
  );
}
