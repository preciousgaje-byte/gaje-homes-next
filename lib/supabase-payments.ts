import { getSession } from "./supabase-auth";

export interface SupabasePaymentPayload {
  transaction_type?: "buy" | "rent";
  property_title?: string;
  reservation_id: string | null;
  property_id: number;
  user_id: string | null;
  property_price: number;
  reservation_fee: number;
  down_payment: number;
  amount_paid: number;
  remaining_balance: number;
  payment_type: "Reservation Fee" | "Down Payment" | "Installment";
  payment_method: "Bank Transfer" | "Bank Financing" | "Other Approved Payment";
  payment_schedule: string;
  reference_number: string;
  status: string;
  interest_rate: number;
  loan_term_years: number;
  estimated_monthly_payment: number;
}

/**
 * Inserts a payment row into Supabase public.payments via the REST API
 * when NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY are configured.
 * Returns { synced: boolean } without throwing so local demo mode always works.
 */
export async function insertPaymentToSupabase(
  payload: SupabasePaymentPayload
): Promise<{ synced: boolean; error?: string }> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const apiKey =
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !apiKey) {
    return { synced: false };
  }

  try {
    const session = await getSession();
    const bearer = session?.access_token || apiKey;
    if (session && !payload.user_id) payload = { ...payload, user_id: session.user.id };
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 6000);
    const res = await fetch(`${url}/rest/v1/payments`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        apikey: apiKey,
        Authorization: `Bearer ${bearer}`,
        Prefer: "return=minimal",
      },
      body: JSON.stringify(payload),
      signal: controller.signal,
    });
    clearTimeout(timer);
    if (!res.ok) {
      const text = await res.text();
      return { synced: false, error: text };
    }
    return { synced: true };
  } catch (err) {
    return {
      synced: false,
      error: err instanceof Error ? err.message : "Network error",
    };
  }
}
