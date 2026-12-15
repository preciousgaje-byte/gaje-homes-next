import { selectRows, updateRows } from "./supabase-client";
import {
  InquiryLead,
  ManagedUser,
  PaymentMethod,
  PaymentRecord,
  ReservationRecord,
} from "@/types/real-estate";

const fmtDate = (iso?: string | null) =>
  iso ? new Date(iso).toLocaleDateString("en-PH") : "";

/** True when the signed-in account is listed in public.admins. */
export async function isAdminUser(userId: string): Promise<boolean> {
  const rows = await selectRows<{ user_id: string }>(
    "admins",
    `select=user_id&user_id=eq.${userId}`
  );
  return Array.isArray(rows) && rows.length > 0;
}

export interface AdminData {
  reservations: ReservationRecord[];
  payments: PaymentRecord[];
  inquiries: InquiryLead[];
  users: ManagedUser[];
}

export async function loadAdminData(): Promise<
  { ok: true; data: AdminData } | { ok: false; error: string }
> {
  const [res, pay, inq, prof, favs] = await Promise.all([
    selectRows<any>("reservations", "select=*&order=created_at.desc"),
    selectRows<any>("payments", "select=*&order=created_at.desc"),
    selectRows<any>("inquiries", "select=*&order=created_at.desc"),
    selectRows<any>("profiles", "select=*&order=created_at.desc"),
    selectRows<{ user_id: string }>("favorites", "select=user_id"),
  ]);

  if (!res || !pay || !inq || !prof) {
    return {
      ok: false,
      error:
        "Could not read from Supabase. Make sure supabase/admin.sql was run and this account is in the admins table.",
    };
  }

  const savedByUser: Record<string, number> = {};
  (favs || []).forEach((f) => {
    savedByUser[f.user_id] = (savedByUser[f.user_id] || 0) + 1;
  });

  return {
    ok: true,
    data: {
      reservations: res.map((r) => ({
        id: r.id,
        propertyId: Number(r.property_id),
        propertyTitle: r.property_title,
        propertyPrice: Number(r.property_price),
        reservationFee: Number(r.reservation_fee),
        date: fmtDate(r.reservation_date || r.created_at),
        customerName: r.customer_name,
        customerEmail: r.customer_email,
        customerPhone: r.customer_phone,
        status: (["Pending", "Confirmed", "Cancelled"].includes(r.status)
          ? r.status
          : "Confirmed") as ReservationRecord["status"],
        transactionType: r.transaction_type === "rent" ? "rent" : "buy",
      })),
      payments: pay.map((p) => ({
        id: p.id,
        refNumber: p.reference_number,
        propertyId: Number(p.property_id),
        propertyTitle: p.property_title || `Property #${p.property_id}`,
        paymentType: p.payment_type,
        method: p.payment_method as PaymentMethod,
        amountPaid: Number(p.amount_paid),
        remainingBalance: Number(p.remaining_balance),
        date: fmtDate(p.created_at),
        status: p.status === "Verified" ? "Verified" : "Pending Verification",
        transactionType: p.transaction_type === "rent" ? "rent" : "buy",
      })),
      inquiries: inq.map((i) => ({
        id: i.id,
        propertyId: Number(i.property_id),
        propertyTitle: i.property_title,
        name: i.name,
        email: i.email,
        phone: i.phone,
        message: i.message,
        pipeline: i.pipeline || "New",
        notes: i.notes || "",
        followUpDate: i.follow_up_date || undefined,
        createdAt: (i.created_at || "").slice(0, 10),
      })),
      users: prof.map((u) => ({
        id: u.id,
        name: u.full_name || (u.email || "").split("@")[0],
        email: u.email || "",
        phone: u.phone || "",
        savedCount: savedByUser[u.id] || 0,
        status: u.status === "Suspended" ? "Suspended" : "Active",
        joinedAt: fmtDate(u.created_at),
      })),
    },
  };
}

export const setPaymentStatus = (id: string, status: PaymentRecord["status"]) =>
  updateRows("payments", `id=eq.${id}`, { status });

export const setInquiryPipeline = (id: string, pipeline: string) =>
  updateRows("inquiries", `id=eq.${id}`, { pipeline });

export const setInquiryNotes = (id: string, notes: string) =>
  updateRows("inquiries", `id=eq.${id}`, { notes });

export const setUserStatus = (id: string, status: ManagedUser["status"]) =>
  updateRows("profiles", `id=eq.${id}`, { status });
