import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Gaje Homes — Negros Occidental Real Estate",
  description:
    "Browse homes for sale, rentals, and sold property values across Bacolod, Talisay, Silay, Bago, Murcia, and all of Negros Occidental.",
  robots: { index: false, follow: false },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="antialiased selection:bg-green-800 selection:text-white">{children}</body>
    </html>
  );
}
