"use client";

import React, { Suspense, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Icon } from "@/components/Icons";
import { INITIAL_PROPERTIES, INITIAL_SITE_SETTINGS } from "@/data/admin-seed";
import { calcMonthlyMortgage, peso } from "@/data/negros-properties";
import { ADMIN_STORAGE_KEY, PAYMENT_RECEIPT_KEY } from "@/lib/storage-keys";
import {
  insertPaymentToSupabase,
  SupabasePaymentPayload,
} from "@/lib/supabase-payments";
import { PaymentMethod, PaymentRecord } from "@/types/real-estate";
import { getSession } from "@/lib/supabase-auth";

const APPROVED_METHODS: PaymentMethod[] = [
  "Bank Transfer",
  "Bank Financing",
  "Other Approved Payment",
];

const PARTNER_BANKS = [
  "BDO Unibank",
  "BPI",
  "Metrobank",
  "UnionBank",
] as const;

function PaymentContent() {
  const router = useRouter();
  const params = useSearchParams();
  const propertyId = Number(params.get("propertyId") || INITIAL_PROPERTIES[0].id);

  const property = useMemo(
    () =>
      INITIAL_PROPERTIES.find((p) => p.id === propertyId) ?? INITIAL_PROPERTIES[0],
    [propertyId]
  );

  const settings = INITIAL_SITE_SETTINGS;
  const reservationFee = 50000;
  const requiredDownPayment = Math.round(
    (property.price * settings.defaultDownPaymentPct) / 100
  );
  const interestRate = settings.defaultInterestRate; // default 6% p.a.
  const loanTermYears = settings.defaultLoanTermYears; // default 10 years

  const [paymentType, setPaymentType] = useState<
    "Reservation Fee" | "Down Payment" | "Installment"
  >("Down Payment");
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("Bank Transfer");

  // Method-specific details
  const [payerName, setPayerName] = useState("");
  const [transferRef, setTransferRef] = useState("");
  const [partnerBank, setPartnerBank] = useState<string>(PARTNER_BANKS[0]);
  const [voucherRef, setVoucherRef] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    router.prefetch("/payment/confirmation");
  }, [router]);

  const financingBalance = Math.max(0, property.price - requiredDownPayment);
  const estimatedMonthlyPayment = calcMonthlyMortgage(
    property.price,
    requiredDownPayment,
    interestRate,
    loanTermYears,
    0
  ).principalAndInterest;

  const amountDueNow =
    paymentType === "Reservation Fee"
      ? reservationFee
      : paymentType === "Down Payment"
      ? Math.max(0, requiredDownPayment - reservationFee)
      : estimatedMonthlyPayment;

  const remainingBalance =
    paymentType === "Reservation Fee"
      ? Math.max(0, property.price - reservationFee)
      : paymentType === "Down Payment"
      ? Math.max(0, property.price - requiredDownPayment)
      : Math.max(0, financingBalance - estimatedMonthlyPayment);

  const paymentSchedule =
    paymentType === "Reservation Fee"
      ? "Due upon booking to hold unit"
      : paymentType === "Down Payment"
      ? `20% down payment due within 30 days (less ${peso(reservationFee)} reservation fee)`
      : `Monthly amortization for ${loanTermYears} years at ${interestRate}% p.a.`;

  const handleSubmit = async (e: React.SyntheticEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSubmitting(true);
    const session = await getSession();

    const generatedRef =
      "TXN-" + Math.random().toString(36).slice(2, 10).toUpperCase();
    const externalRef =
      paymentMethod === "Bank Transfer"
        ? transferRef.trim()
        : paymentMethod === "Other Approved Payment"
        ? voucherRef.trim()
        : "";
    const finalRef = externalRef || generatedRef;

    const methodDetails =
      paymentMethod === "Bank Transfer"
        ? `Gaje Homes Real Estate Properties · Payer: ${payerName.trim() || "Valued Buyer"}${transferRef.trim() ? ` · Ref: ${transferRef.trim()}` : ""}`
        : paymentMethod === "Bank Financing"
        ? `${partnerBank} · ${interestRate}% p.a. / ${loanTermYears} yrs (${peso(estimatedMonthlyPayment)}/mo est.)`
        : `Manager's Check / Accredited Billing${voucherRef.trim() ? ` · Ref: ${voucherRef.trim()}` : ""}`;

    const supabasePayload: SupabasePaymentPayload = {
      reservation_id: params.get("reservationId"),
      property_id: property.id,
      property_title: property.title,
      user_id: session?.user.id ?? null,
      transaction_type: property.mode === "rent" ? "rent" : "buy",
      property_price: property.price,
      reservation_fee: reservationFee,
      down_payment: requiredDownPayment,
      amount_paid: amountDueNow,
      remaining_balance: remainingBalance,
      payment_type: paymentType,
      payment_method: paymentMethod,
      payment_schedule: paymentSchedule,
      reference_number: finalRef,
      status: "Confirmed",
      interest_rate: interestRate,
      loan_term_years: loanTermYears,
      estimated_monthly_payment: estimatedMonthlyPayment,
    };

    const formattedDate = new Date().toLocaleDateString("en-PH", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });

    const localRecord: PaymentRecord = {
      id: "PAY-" + Date.now(),
      refNumber: finalRef,
      propertyId: property.id,
      propertyTitle: property.title,
      paymentType,
      method: paymentMethod,
      amountPaid: amountDueNow,
      remainingBalance,
      date: formattedDate,
      status: "Verified",
    };

    try {
      const adm = JSON.parse(localStorage.getItem(ADMIN_STORAGE_KEY) || "{}");
      const prevPay = Array.isArray(adm.payments) ? adm.payments : [];
      localStorage.setItem(
        ADMIN_STORAGE_KEY,
        JSON.stringify({ ...adm, payments: [localRecord, ...prevPay] })
      );
      localStorage.setItem(
        PAYMENT_RECEIPT_KEY,
        JSON.stringify({
          reference_number: finalRef,
          property_title: property.title,
          property_address: `${property.address}, ${property.barangay}, ${property.city}`,
          payer_name: payerName.trim() || "Valued Buyer",
          payment_type: paymentType,
          payment_method: paymentMethod,
          payment_details: methodDetails,
          amount_paid: amountDueNow,
          remaining_balance: remainingBalance,
          payment_date: formattedDate,
        })
      );
    } catch {
      // ignore storage errors
    }

    // Sync to Supabase in the background so confirmation is instant
    await insertPaymentToSupabase(supabasePayload);

    router.push("/payment/confirmation");
  };

  return (
    <div className="min-h-screen bg-beige-50">
      <header className="no-print border-b border-gray-200 bg-white px-6 py-3.5">
        <div className="mx-auto flex max-w-3xl items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5">
            <Icon.Logo className="h-8 w-8" />
            <span className="font-serif text-xl text-green-900">Gaje Homes</span>
          </Link>
          <div className="flex items-center gap-4 text-xs font-semibold">
            <Link
              href={`/financing?propertyId=${property.id}`}
              className="text-gray-700 hover:text-green-900"
            >
              Financing Calculator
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
              Payment &amp; Down Payment
            </span>
            <h1 className="font-serif text-3xl text-gray-900">{property.title}</h1>
            <p className="text-xs text-gray-500">
              {property.address}, {property.barangay}, {property.city}, Negros Occidental
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5 p-6">
            {/* Dynamic Summary Breakdown */}
            <div className="rounded-2xl border border-gray-200 bg-beige-50 p-4 text-xs space-y-2">
              <div className="flex justify-between">
                <span className="text-gray-600">Total Property Price</span>
                <span className="font-bold text-gray-900">{peso(property.price)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Reservation Fee</span>
                <span className="font-semibold text-green-800">
                  {peso(reservationFee)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">
                  Required Down Payment ({settings.defaultDownPaymentPct}%)
                </span>
                <span className="font-semibold text-gray-900">
                  {peso(requiredDownPayment)}
                </span>
              </div>
              <div className="flex justify-between border-t border-gray-200 pt-2">
                <span className="text-gray-600">Amount Due Now ({paymentType})</span>
                <span className="text-base font-bold text-green-900">
                  {peso(amountDueNow)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Remaining Balance After Payment</span>
                <span className="font-bold text-gray-900">
                  {peso(remainingBalance)}
                </span>
              </div>
              <div className="pt-1 text-[11px] text-gray-500">
                Schedule: {paymentSchedule}
              </div>
            </div>

            {/* Payment Type Selector */}
            <div className="text-xs">
              <div className="mb-1.5 font-semibold text-gray-700">Payment Type</div>
              <div className="grid grid-cols-3 gap-2">
                {(["Reservation Fee", "Down Payment", "Installment"] as const).map(
                  (pt) => (
                    <button
                      key={pt}
                      type="button"
                      onClick={() => setPaymentType(pt)}
                      className={`rounded-xl border px-3 py-2 font-semibold transition ${
                        paymentType === pt
                          ? "border-green-800 bg-green-800 text-white"
                          : "border-gray-300 bg-white text-gray-700 hover:border-green-800/40"
                      }`}
                    >
                      {pt}
                    </button>
                  )
                )}
              </div>
            </div>

            {/* Approved Payment Method Selector */}
            <div className="text-xs">
              <div className="mb-1.5 font-semibold text-gray-700">
                Approved Payment Method
              </div>
              <div className="grid gap-2 sm:grid-cols-3">
                {APPROVED_METHODS.map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setPaymentMethod(m)}
                    className={`rounded-xl border px-3 py-2.5 text-left font-semibold transition ${
                      paymentMethod === m
                        ? "border-green-800 bg-green-100 text-green-900"
                        : "border-gray-300 bg-white text-gray-700 hover:border-green-800/40"
                    }`}
                  >
                    {m}
                  </button>
                ))}
              </div>
            </div>

            {/* Method-Specific Payment Details Box */}
            <div className="rounded-2xl border border-green-800/20 bg-green-100/50 p-4 text-xs space-y-3">
              <div className="font-bold text-green-900">
                Payment Details — {paymentMethod}
              </div>

              {paymentMethod === "Bank Transfer" && (
                <>
                  <div className="rounded-xl border border-gray-200 bg-white p-3 space-y-1">
                    <div className="flex justify-between">
                      <span className="text-gray-500">Account Name</span>
                      <span className="font-bold text-gray-900">
                        Gaje Homes Real Estate Properties
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-500">Sample Account No.</span>
                      <span className="font-mono font-semibold text-green-900">
                        BPI 1045-8821-09
                      </span>
                    </div>
                  </div>
                  <div className="grid gap-2.5 sm:grid-cols-2">
                    <div>
                      <label className="mb-1 block font-semibold text-gray-700">
                        Payer Name
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="Full name of payer"
                        value={payerName}
                        onChange={(e) => setPayerName(e.target.value)}
                        className="w-full rounded-xl border border-gray-300 bg-white px-3 py-2"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block font-semibold text-gray-700">
                        Bank / Transfer Reference No. (Optional)
                      </label>
                      <input
                        type="text"
                        placeholder="e.g. TRF-8829104"
                        value={transferRef}
                        onChange={(e) => setTransferRef(e.target.value)}
                        className="w-full rounded-xl border border-gray-300 bg-white px-3 py-2"
                      />
                    </div>
                  </div>
                </>
              )}

              {paymentMethod === "Bank Financing" && (
                <div className="space-y-3">
                  <div className="grid gap-2 rounded-xl border border-gray-200 bg-white p-3 sm:grid-cols-3">
                    <div>
                      <div className="text-gray-500">Interest Rate</div>
                      <div className="font-bold text-gray-900">
                        {interestRate}% p.a.
                      </div>
                    </div>
                    <div>
                      <div className="text-gray-500">Loan Term</div>
                      <div className="font-bold text-gray-900">
                        {loanTermYears} years
                      </div>
                    </div>
                    <div>
                      <div className="text-gray-500">Est. Monthly Amortization</div>
                      <div className="font-bold text-green-900">
                        {peso(estimatedMonthlyPayment)}/mo
                      </div>
                    </div>
                  </div>
                  <div>
                    <label className="mb-1 block font-semibold text-gray-700">
                      Preferred Partner Bank
                    </label>
                    <select
                      value={partnerBank}
                      onChange={(e) => setPartnerBank(e.target.value)}
                      className="w-full rounded-xl border border-gray-300 bg-white px-3 py-2"
                    >
                      {PARTNER_BANKS.map((bank) => (
                        <option key={bank} value={bank}>
                          {bank}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              )}

              {paymentMethod === "Other Approved Payment" && (
                <div className="space-y-2.5">
                  <div className="rounded-xl border border-gray-200 bg-white p-3 text-gray-700">
                    Payable via <strong>Manager&apos;s Check</strong> or{" "}
                    <strong>accredited developer billing</strong> issued to{" "}
                    <strong>Gaje Homes Real Estate Properties</strong>.
                  </div>
                  <div>
                    <label className="mb-1 block font-semibold text-gray-700">
                      Check / Voucher Reference No. (Optional)
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. MC-0049123"
                      value={voucherRef}
                      onChange={(e) => setVoucherRef(e.target.value)}
                      className="w-full rounded-xl border border-gray-300 bg-white px-3 py-2"
                    />
                  </div>
                </div>
              )}
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-xl bg-green-800 py-3 text-sm font-semibold text-white hover:bg-green-900 disabled:opacity-60 transition"
            >
              {submitting
                ? "Processing..."
                : `Submit ${paymentType} (${peso(amountDueNow)})`}
            </button>
          </form>
        </div>
      </main>
    </div>
  );
}

export default function PaymentPage() {
  return (
    <Suspense fallback={<div className="p-8 text-center text-sm">Loading payment...</div>}>
      <PaymentContent />
    </Suspense>
  );
}
