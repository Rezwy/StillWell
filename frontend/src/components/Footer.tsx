import Link from "next/link";
import { StillWellLogo } from "./StillWellLogo";
import { BNB_DEPLOYMENT, BNB_EXTRA_CONTRACTS } from "@/lib/privacy-pools";
import { truncateAddress } from "@/lib/tokens";

export function Footer() {
  return (
    <footer className="mt-20 border-t border-stone-200 bg-[#f7f6f4]">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-10 sm:flex-row sm:items-start sm:justify-between sm:px-6">
        <div className="max-w-sm">
          <StillWellLogo />
          <p className="mt-2.5 text-xs leading-relaxed text-stone-600">
            Shielded patronage and no-loss private grants on BNB Chain. Built
            with{" "}
            <span className="font-medium text-stone-800">
              @0xbow/privacy-pools-v2-sdk
            </span>
            .
          </p>
        </div>

        <div className="flex flex-wrap gap-8 text-xs text-stone-600">
          <div>
            <p className="font-semibold text-stone-900">Pages</p>
            <ul className="mt-2 space-y-1.5">
              <li>
                <Link href="/" className="hover:text-stone-900">
                  Explore campaigns
                </Link>
              </li>
              <li>
                <Link href="/patron" className="hover:text-stone-900">
                  My Shielded Well
                </Link>
              </li>
              <li>
                <Link href="/recipient" className="hover:text-stone-900">
                  Recipient Desk
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <p className="font-semibold text-stone-900">BNB Chain (56) Core</p>
            <ul className="mt-2 space-y-1.5 font-mono text-[11px] tabular-nums">
              <li>PoolVault: {truncateAddress(BNB_DEPLOYMENT.poolAddress)}</li>
              <li>Entrypoint: {truncateAddress(BNB_DEPLOYMENT.entrypointAddress)}</li>
              <li>ASPRegistry: {truncateAddress(BNB_DEPLOYMENT.aspRegistryAddress)}</li>
              <li>
                Relay: {truncateAddress(BNB_EXTRA_CONTRACTS.privacyPoolRelay)}
              </li>
            </ul>
          </div>
        </div>
      </div>
    </footer>
  );
}
