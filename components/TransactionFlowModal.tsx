"use client";

import React, { useMemo, useState } from "react";
import { calcMonthlyMortgage, peso } from "@/data/negros-properties";
import {
  PaymentMethod,
  PaymentRecord,
  Property,
  ReservationRecord,
  SiteSettings,
} from "@/types/real-estate";
import { Icon } from "./Icons";

export type TransactionStep =
  | "reserve"
  | "reserve-confirm"
  | "payment"
  | "financing"
  | "pay-confirm";

interface TransactionFlowModalProps {
  property: Property;
  initialStep: TransactionStep;
  settings: SiteSettings;
  onClose: () => void;
  onConfirmReservation: (record: ReservationRecord) => void;
  onConfirmPayment: (record: PaymentRecord) => void;
}

const APPROVED_METHODS: PaymentMethod[] = [
  "Bank Transfer",
  "Bank Financing",
  "Other Approved Payment",
];

export default function TransactionFlowModal({
  property: p,
  initialStep,
  settings,
  onClose,
  onConfirmReservation,
  onConfirmPayment,
}: TransactionFlowModalProps) {
  const [step, setStep] = useState<TransactionStep>(initialStep);

  // Reservation state
  const reservationFee = 50000;
  const [customerName, setCustomerName] = useState("Elena Lacson");
  const [customerEmail, setCustomerEmail] = useState("elena.lacson@negrosmail.ph");
  const [customerPhone, setCustomerPhone] = useState("+63 917 555 0110");
  const [reservationDate] = useState(new Date().toISOString().slice(0, 10));

  // Payment & Down Payment state
  const requiredDownPayment = Math.round(
    (p.price * settings.defaultDownPaymentPct) / 100
  );
  const [paymentType, setPaymentType] = useState<
    "Reservation Fee" | "Down Payment" | "Installment"
  >("Down Payment");
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("Bank Transfer");
  const [lastPayment, setLastPayment] = useState<PaymentRecord | null>(null);

  // Interest & Financing state
  const [finPrice, setFinPrice] = useState(p.price);
  const [finDownPayment, setFinDownPayment] = useState(
    Math.round((p.price * settings.defaultDownPaymentPct) / 100)
  );
  const [finRate, setFinRate] = useState(settings.defaultInterestRate);
  const [finTermYears, setFinTermYears] = useState(settings.defaultLoanTermYears);

  const finRemaining = Math.max(0, finPrice - finDownPayment);
  const finResult = useMemo(
    () => calcMonthlyMortgage(finPrice, finDownPayment, finRate, finTermYears, 0),
    [finPrice, finDownPayment, finRate, finTermYears]
  );

  const amountToPay =
    paymentType === "Reservation Fee"
      ? reservationFee
      : paymentType === "Down Payment"
      ? Math.max(0, requiredDownPayment - reservationFee)
      : finResult.principalAndInterest;

  const remainingAfterPayment = Math.max(0, p.price - reservationFee - amountToPay);

  const handleReserveSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onConfirmReservation({
      id: "RES-" + Math.random().toString(36).slice(2, 8).toUpperCase(),
      propertyId: p.id,
      propertyTitle: p.title,
      propertyPrice: p.price,
      reservationFee,
      date: reservationDate,
      customerName,
      customerEmail,
      customerPhone,
      status: "Confirmed",
    });
    setStep("reserve-confirm");
  };

  const handlePaySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const record: PaymentRecord = {
      id: "PAY-" + Date.now(),
      refNumber: "TXN-" + Math.random().toString(36).slice(2, 10).toUpperCase(),
      propertyId: p.id,
      propertyTitle: p.title,
      paymentType,
      method: paymentMethod,
      amountPaid: amountToPay,
      remainingBalance: remainingAfterPayment,
      date: new Date().toLocaleDateString("en-PH", {
        year: "numeric",
        month: "long",
        day: "numeric",
      }),
      status: "Verified",
    };
    setLastPayment(record);
    onConfirmPayment(record);
    setStep("pay-confirm");
  };

  return (
    <div
      className="fixed inset-0 z-[60] flex items-start justify-center overflow-y-auto bg-black/60 p-3 sm:p-6 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="page-enter my-4 w-full max-w-3xl overflow-hidden rounded-3xl bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header & Module Tabs */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-gray-200 bg-beige-50 px-6 py-4">
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-green-800">
              {p.city}, Negros Occidental
            </div>
            <h2 className="font-serif text-2xl text-gray-900">{p.title}</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl bg-white p-2 text-gray-600 shadow-xs hover:bg-gray-100"
          >
            <Icon.Close className="h-4 w-4" />
          </button>
        </div>

        <div className="flex flex-wrap gap-1.5 border-b border-gray-200 bg-white px-6 py-2.5 text-xs font-semibold">
          <button
            type="button"
            onClick={() => setStep("reserve")}
            className={`rounded-xl px-3 py-1.5 ${
              step === "reserve" || step === "reserve-confirm"
                ? "bg-green-800 text-white"
                : "bg-beige-50 text-gray-700"
            }`}
          >
            1. Reservation
          </button>
          <button
            type="button"
            onClick={() => setStep("payment")}
            className={`rounded-xl px-3 py-1.5 ${
              step === "payment" || step === "pay-confirm"
                ? "bg-green-800 text-white"
                : "bg-beige-50 text-gray-700"
            }`}
          >
            2. Payment &amp; Down Payment
          </button>
          <button
            type="button"
            onClick={() => setStep("financing")}
            className={`rounded-xl px-3 py-1.5 ${
              step === "financing"
                ? "bg-green-800 text-white"
                : "bg-beige-50 text-gray-700"
            }`}
          >
            3. Interest &amp; Financing
          </button>
        </div>

        <div className="p-6">
          {/* RESERVATION MODULE */}
          {step === "reserve" && (
            <form onSubmit={handleReserveSubmit} className="space-y-4">
              <div className="rounded-2xl border border-gray-200 bg-beige-50 p-4 text-xs space-y-2">
                <div className="flex justify-between">
                  <span className="text-gray-600">Property Summary</span>
                  <span className="font-semibold text-gray-900">
                    {p.title} ({p.barangay}, {p.city})
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Total Property Price</span>
                  <span className="font-bold text-gray-900">{peso(p.price)}</span>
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
                    Ready to Reserve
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

          {/* RESERVATION CONFIRMATION */}
          {step === "reserve-confirm" && (
            <div className="py-6 text-center space-y-3">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-green-100 text-green-800">
                <Icon.Check className="h-7 w-7" />
              </div>
              <h3 className="font-serif text-3xl text-green-900">
                Reservation Successful!
              </h3>
              <p className="text-sm font-medium text-gray-700">
                Your property has been reserved.
              </p>
              <p className="text-xs text-gray-500">
                {p.title} · Reservation Fee: {peso(reservationFee)} · Reserved for{" "}
                {customerName}
              </p>
              <div className="pt-3 flex justify-center gap-3">
                <button
                  type="button"
                  onClick={() => setStep("payment")}
                  className="rounded-xl bg-green-800 px-5 py-2.5 text-xs font-semibold text-white hover:bg-green-900"
                >
                  Proceed to Payment &amp; Down Payment
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  className="rounded-xl border border-gray-300 px-4 py-2.5 text-xs font-semibold text-gray-700"
                >
                  Close
                </button>
              </div>
            </div>
          )}

          {/* PAYMENT & DOWN PAYMENT MODULE */}
          {step === "payment" && (
            <form onSubmit={handlePaySubmit} className="space-y-4">
              <div className="rounded-2xl border border-gray-200 bg-beige-50 p-4 text-xs space-y-2">
                <div className="flex justify-between">
                  <span className="text-gray-600">Total Property Price</span>
                  <span className="font-bold text-gray-900">{peso(p.price)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Reservation Fee Paid</span>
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
                    {peso(amountToPay)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Remaining Balance After Payment</span>
                  <span className="font-bold text-gray-900">
                    {peso(remainingAfterPayment)}
                  </span>
                </div>
                <div className="pt-1 text-[11px] text-gray-500">
                  Schedule: Reservation Fee upon booking · Down Payment within 30 days ·
                  Remaining balance payable via bank financing ({settings.defaultLoanTermYears}-year
                  term @ {settings.defaultInterestRate}% p.a.).
                </div>
              </div>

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
                            : "border-gray-300 bg-white text-gray-700"
                        }`}
                      >
                        {pt}
                      </button>
                    )
                  )}
                </div>
              </div>

              <div className="text-xs">
                <div className="mb-1.5 font-semibold text-gray-700">
                  Approved Payment Method
                </div>
                <p className="mb-2 text-[11px] text-gray-500">
                  Only bank-verified and approved payment channels are accepted.
                </p>
                <div className="grid gap-2 sm:grid-cols-3">
                  {APPROVED_METHODS.map((m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => setPaymentMethod(m)}
                      className={`rounded-xl border px-3 py-2.5 text-left font-semibold transition ${
                        paymentMethod === m
                          ? "border-green-800 bg-green-100 text-green-900"
                          : "border-gray-300 bg-white text-gray-700"
                      }`}
                    >
                      {m}
                    </button>
                  ))}
                </div>
              </div>

              <button
                type="submit"
                className="w-full rounded-xl bg-green-800 py-3 text-sm font-semibold text-white hover:bg-green-900 transition"
              >
                Submit {paymentType} ({peso(amountToPay)})
              </button>
            </form>
          )}

          {/* INTEREST & FINANCING MODULE */}
          {step === "financing" && (
            <div className="space-y-4">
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
            </div>
          )}

          {/* PAYMENT CONFIRMATION RECEIPT */}
          {step === "pay-confirm" && lastPayment && (
            <div className="space-y-4">
              <div className="text-center">
                <div className="mx-auto mb-2 flex h-14 w-14 items-center justify-center rounded-full bg-green-100 text-green-800">
                  <Icon.Check className="h-7 w-7" />
                </div>
                <h3 className="font-serif text-3xl text-green-900">
                  Payment Successful!
                </h3>
                <p className="text-xs text-gray-500">
                  Official receipt for your recordkeeping
                </p>
              </div>

              <div className="rounded-2xl border border-gray-200 bg-beige-50 p-5 text-xs space-y-2.5">
                <div className="flex justify-between">
                  <span className="text-gray-600">Transaction / Reference #</span>
                  <span className="font-mono font-bold text-gray-900">
                    {lastPayment.refNumber}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Property</span>
                  <span className="font-semibold text-gray-900">
                    {lastPayment.propertyTitle}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Payment Type</span>
                  <span className="font-semibold text-gray-900">
                    {lastPayment.paymentType}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Payment Method</span>
                  <span className="font-semibold text-gray-900">
                    {lastPayment.method}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Amount Paid</span>
                  <span className="text-base font-bold text-green-900">
                    {peso(lastPayment.amountPaid)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Updated Remaining Balance</span>
                  <span className="font-bold text-gray-900">
                    {peso(lastPayment.remainingBalance)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Payment Date</span>
                  <span className="font-medium text-gray-900">{lastPayment.date}</span>
                </div>
              </div>

              <div className="flex justify-center gap-3">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="rounded-xl border border-gray-300 px-4 py-2 text-xs font-semibold text-gray-800 hover:bg-gray-50"
                >
                  Print Receipt
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  className="rounded-xl bg-green-800 px-5 py-2 text-xs font-semibold text-white hover:bg-green-900"
                >
                  Done
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
