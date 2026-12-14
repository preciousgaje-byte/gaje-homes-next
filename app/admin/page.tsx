import type { Metadata } from "next";
import AdminPage from "@/components/AdminPage";

export const metadata: Metadata = {
  title: "Admin Dashboard — Gaje Homes",
  description: "Centralized administration for Gaje Homes Negros Occidental.",
  robots: { index: false, follow: false },
};

export default function AdminRoute() {
  return <AdminPage />;
}
