import type { Metadata } from "next";
import { Fraunces, Plus_Jakarta_Sans, DM_Mono } from "next/font/google";
import { Web3Provider } from "@/components/Web3Provider";
import "./globals.css";

const fraunces = Fraunces({
  subsets: ["latin"],
  variable: "--font-fraunces",
  axes: ["SOFT", "opsz"],
  display: "swap",
});

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-plus-jakarta-sans",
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
      className={`${fraunces.variable} ${plusJakartaSans.variable} ${dmMono.variable}`}
    >
      <body className="min-h-screen bg-[#faf9f7] text-[#1c1917] antialiased">
        <Web3Provider>{children}</Web3Provider>
      </body>
    </html>
  );
}
