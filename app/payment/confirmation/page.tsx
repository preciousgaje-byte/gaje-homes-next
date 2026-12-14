"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Icon } from "@/components/Icons";
import { PAYMENT_RECEIPT_KEY } from "@/lib/storage-keys";
import { peso } from "@/data/negros-properties";

interface ReceiptData {
  reference_number: string;
  property_title: string;
  property_address?: string;
  payer_name: string;
  payment_type: string;
  payment_method: string;
  payment_details: string;
  amount_paid: number;
  remaining_balance: number;
  payment_date: string;
  synced_to_supabase?: boolean;
}

export default function PaymentConfirmationPage() {
  const [receipt, setReceipt] = useState<ReceiptData | null>(null);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(PAYMENT_RECEIPT_KEY);
      if (raw) setReceipt(JSON.parse(raw));
    } catch {
      // ignore
    }
  }, []);

  return (
    <div className="min-h-screen bg-beige-50">
      <header className="no-print border-b border-gray-200 bg-white px-6 py-3.5">
        <div className="mx-auto flex max-w-2xl items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5">
            <Icon.Logo className="h-8 w-8" />
            <span className="font-serif text-xl text-green-900">Gaje Homes</span>
          </Link>
          <Link href="/" className="text-xs font-semibold text-green-800 hover:underline">
            ← Back to Catalog
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-2xl px-4 py-10">
        <div className="overflow-hidden rounded-3xl border border-gray-200 bg-white p-6 sm:p-8 shadow-sm">
          <div className="text-center">
            <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-green-100 text-green-800">
              <Icon.Check className="h-7 w-7" />
            </div>
            <h1 className="font-serif text-3xl sm:text-4xl text-green-900">
              Payment Successful!
            </h1>
            <p className="mt-1 text-xs text-gray-500">
              Thank you! Keep this itemized confirmation receipt for your records.
            </p>
          </div>

          {receipt ? (
            <div className="mt-6 rounded-2xl border border-gray-200 bg-beige-50 p-5 text-xs space-y-2.5">
              <div className="flex justify-between gap-2">
                <span className="text-gray-600">Reference Number</span>
                <span className="font-mono font-bold text-gray-900">
                  {receipt.reference_number}
                </span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-gray-600">Property</span>
                <span className="text-right font-semibold text-gray-900">
                  {receipt.property_title}
                </span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-gray-600">Payer Name</span>
                <span className="font-semibold text-gray-900">
                  {receipt.payer_name}
                </span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-gray-600">Payment Type</span>
                <span className="font-semibold text-gray-900">
                  {receipt.payment_type}
                </span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-gray-600">Payment Method</span>
                <span className="font-semibold text-gray-900">
                  {receipt.payment_method}
                </span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-gray-600">Method Details</span>
                <span className="text-right font-medium text-gray-800">
                  {receipt.payment_details}
                </span>
              </div>
              <div className="flex justify-between gap-2 border-t border-gray-200 pt-2.5">
                <span className="text-gray-600">Amount Paid</span>
                <span className="text-lg font-bold text-green-900">
                  {peso(receipt.amount_paid)}
                </span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-gray-600">Remaining Balance</span>
                <span className="font-bold text-gray-900">
                  {peso(receipt.remaining_balance)}
                </span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-gray-600">Payment Date</span>
                <span className="font-medium text-gray-900">
                  {receipt.payment_date}
                </span>
              </div>
            </div>
          ) : (
            <div className="mt-6 rounded-2xl border border-dashed border-gray-300 bg-beige-50 p-6 text-center text-xs text-gray-500">
              No recent payment receipt found in this browser session.
            </div>
          )}

          <div className="no-print mt-6 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={() => window.print()}
              className="rounded-xl border border-gray-300 px-4 py-2 text-xs font-semibold text-gray-800 hover:bg-gray-50"
            >
              Print Receipt
            </button>
            <Link
              href="/"
              className="rounded-xl bg-green-800 px-5 py-2 text-xs font-semibold text-white hover:bg-green-900"
            >
              Return to Catalog
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
