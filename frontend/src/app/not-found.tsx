import Link from "next/link";
import { ArrowLeft } from "@/components/icons";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { StatusBadge } from "@/components/ui/StatusBadge";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col bg-white">
      <Navbar />
      <main className="mx-auto flex w-full max-w-4xl flex-1 flex-col items-start justify-center px-4 py-20 sm:px-6">
        <StatusBadge tone="neutral">404 · Page not found</StatusBadge>
        <h1 className="mt-4 text-3xl font-semibold tracking-tight text-stone-900 sm:text-4xl">
          This well is quiet—there is nothing at this address.
        </h1>
        <p className="mt-2 max-w-md text-base leading-relaxed text-stone-600">
          Return to the Explore catalog to browse active shielded public-goods
          campaigns on BNB Chain.
        </p>
        <Link
          href="/"
          className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#1c1917] px-5 py-2.5 text-sm font-semibold text-white shadow-2xs transition-colors hover:bg-stone-800"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Explore
        </Link>
      </main>
      <Footer />
    </div>
  );
}
