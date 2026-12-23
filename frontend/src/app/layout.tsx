import type { Metadata } from "next";
import { Fraunces, Source_Sans_3, DM_Mono } from "next/font/google";
import { Web3Provider } from "@/components/Web3Provider";
import "./globals.css";

const fraunces = Fraunces({
  subsets: ["latin"],
  variable: "--font-fraunces",
  axes: ["SOFT", "opsz"],
  display: "swap",
});

const sourceSans3 = Source_Sans_3({
  subsets: ["latin"],
  variable: "--font-source-sans-3",
  display: "swap",
});

const dmMono = DM_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-dm-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: "StillWell — Shielded Patronage & No-Loss Private Grants on BNB Chain",
  description:
    "Fund public goods quietly. Keep your principal earning with ppUSDT. Deliver ASP-verified clean funds on BNB Chain using Privacy Pools v2.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${fraunces.variable} ${sourceSans3.variable} ${dmMono.variable}`}
    >
      <body className="min-h-screen bg-white text-slate-900 antialiased">
        <Web3Provider>{children}</Web3Provider>
      </body>
    </html>
  );
}
