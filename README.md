# StillWell

> **Shielded Patronage & No-Loss Private Grants on BNB Chain**  
> *"Fund public goods quietly. Keep your principal earning. Deliver ASP-verified clean funds."*  
> **Live App:** [https://stillwell-orpin.vercel.app](https://stillwell-orpin.vercel.app)  
> Built for **BNB Privacy Hackathon** — Track **Privacy Pools: Private Payments, Swaps, and Yield**

---

## Overview

**StillWell** lets patrons fund open-source maintainers, independent researchers, and public-goods initiatives on **BNB Chain** without exposing their primary wallet balance or transaction history on BscScan.

Designed around the **Above & Below** metaphor (warm alabaster `#faf9f7` above the surface, warm espresso-obsidian `#12100e` below the waterline, and warm terracotta `#c2410c` accents) with editorial typography (**Fraunces**, **Plus Jakarta Sans**, **DM Mono**), StillWell combines five **0xbow Privacy Pools v2 SDK** (`@0xbow/privacy-pools-v2-sdk@1.1.0`) capabilities in one cohesive product:

1. **Shielded Deposits (`PoolVault` / `Entrypoint`)** — Shield `BNB` (min `0.02 BNB`), `FDUSD` (min `10 FDUSD`), or `USDT` (automatically routed as `ppUSDT`, min `10 shares`) using client-side Groth16 proofs (`ppv2-ceremony` circuits).
2. **No-Loss Yield Patronage (`ppUSDT`)** — Park principal privately inside Aave v3-backed `ppUSDT` shares via `PPRouter` and withdraw principal anytime (`withdrawPrincipalPpUsdt`) while routing yield to campaigns.
3. **Cross-Asset Funding (`RelaySwaps`)** — Swap `BNB` or `FDUSD` privately into shielded assets (`swapsSupported: true` verified live).
4. **Internal Private Transfers** — Transfer ASP-approved shielded notes (including `ppUSDT`) inside `PoolVault` without linking donor and recipient addresses.
5. **Zero-Gas Fresh Claims (`PrivacyPoolRelay`)** — Recipients withdraw ASP-verified clean funds to a brand-new `0 BNB` wallet without funding gas from a personal wallet.

---

## Key Features & Pages

| Route | Purpose |
| :--- | :--- |
| `/` | **Above & Below** landing page: interactive hero slip (`BscScan` / `Direct` / `ppUSDT`), animated multi-layer **Waterline** wave transition into the deep well, fluid spring **“Drag the droplet”** surface wipe (`SurfaceWipeDemo`, responsive toggle on mobile), privacy & leakage matrix, 4-step **Concentric Well Walkthrough** (`WellWalkthrough`), filterable campaign catalog, and compact return-to-top sign-off. |
| `/campaign/[slug]` | Campaign detail + calm protection summary + **Dual Patronage Box** (*Direct Gift* with standard privacy tiers `$10/$25/$50/$100/$250` & `RelaySwaps`, plus *No-Loss Yield `ppUSDT`* simulator & pledge). |
| `/patron` | *My Shielded Well*: EIP-712 deterministic key derivation, `PoolSession` lifecycle, open hairline metric strip, `ASP active notes` tracker, deposits (`USDT` auto-routed via `PPRouter`), `RelaySwaps`, archive RPC notice, and **XChaCha20-Poly1305 + scrypt** encrypted backup/restore vault. |
| `/recipient` | *Recipient Desk*: **Relayed Withdrawal (`PrivacyPoolRelay`)** form with custom accessible `Select` dropdowns, real-time **Privacy Leakage Guard** risk score (`0–100`, honest `Pending` state when incomplete), and a lightweight campaign creator with **Live campaign preview** & ASP listing rules. |

Every privacy action surfaces a **3-stage progress stepper** (`Generating Groth16 proof (local)` → `Checking ASP approved root` → `Confirmed on BNB Chain`) plus an expandable **Technical proof details** drawer for judges.

---

## BNB Chain Mainnet (`56`) Live Configuration

Canonical deterministic Privacy Pools v2 addresses ([docs.privacypools.com/deployments/bnb](https://docs.privacypools.com/deployments/bnb)), indexed from block **`119614738`** (`0x7213e72`):

| Contract / Endpoint | Address / URL |
| :--- | :--- |
| `PoolVault` (UUPS Proxy) | `0x0Eb42804BF897662aF851370eaeAdcDBEC1b97ed` |
| `Entrypoint` | `0xca1e072236D231130059eeA6Bfceb7F4e9a1F0C3` |
| `Keystore` | `0x6E463391c79b7e1A88eF26E0B023f9A6C9938a71` |
| `ASPRegistry` | `0x259C0BEa1d783c202509BD3b2688d23b8AEf58B0` |
| `AccessRouter` | `0x40a6bC296D87f71Ab31Ca3Bfb50513441fBD5160` |
| `PrivacyPoolRelay` | `0x01a8Fa4dbb60187aD8d3c3d08E7Fb8C14198A461` |
| `RelaySwaps` | `0xd0395c08DD8eA7671a7A65bDca8E473e8E8260a8` |
| `PPRouter` (Yield Router) | `0x9929Ad2Edc2E0B5D59C3f5b2910812D0c8b84E16` |
| `ppUSDT` Share (Aave v3) | `0x6C17bE9c864254CA4b2d36223f31AdE94B4d64c2` |
| `ppUSDT` Zap | `0xc0FBB5D5936a6f089C1B30Ff0Fd0BEAd27b9F766` |
| Production ASP | `https://api-v2.0xbow.io` |
| Production Relayer | `https://relayer-v2-prod-149184580131.us-east1.run.app` |

> **Important BNB Chain Notes:**
> - `@0xbow/privacy-pools-v2-sdk@1.1.0` ships only Sepolia (`11155111`) in its default `DEPLOYMENTS` table. StillWell passes BNB Chain `56` addresses and `deploymentBlock` (`0x7213e72`) explicitly in `frontend/src/lib/privacy-pools.ts` and `frontend/src/lib/pool-session.ts`.
> - Plain `USDT` (`0x55d3…7955`) is **not** enabled as a direct pool asset on `Entrypoint`; StillWell automatically routes `USDT` deposits through `PPRouter` into `ppUSDT` yield shares.
> - `bsc-dataseed.binance.org` does **not** serve `eth_getLogs` at any range — configure an archive-capable RPC (e.g., Alchemy BNB Mainnet) in `NEXT_PUBLIC_RPC_URL` for live `discoverNotes()`.

---

## Verification Summary (2026-12-23)

| Check | Environment | Result |
| :--- | :--- | :--- |
| ASP Root, Public Key & Event Snapshot | Live BNB Mainnet `56` | **PASS** — HTTP 200 on all 3 endpoints |
| Relayer `/v1/details/evm/56` | Live Production Relayer | **PASS** — `swapsSupported: true`, `yield: [ppUSDT]`, `assets: BNB, USDT, FDUSD, U, ppUSDT` |
| `PoolSessionBuilder` + `sizeSharesForBudget(10 USDT)` | Live BNB Mainnet `56` (read-only) | **PASS** — `9.936471974325946290 ppUSDT` |
| `discoverNotes()` | Live BNB Mainnet `56` (Alchemy + ASP snapshot) | **PASS** in `21.3s` |
| `0.05 BNB` Shielded Deposit (Groth16 `ppv2-ceremony`) | Local Anvil Fork (block `141036406`, `$0`) | **PASS** in `8.1s` — `0xff590e18…4936` |
| `15 USDT → ppUSDT` Yield Deposit (`PPRouter`, Groth16) | Local Anvil Fork (block `141036406`, `$0`) | **PASS** in `4.6s` — `14.904706 ppUSDT` minted (`gasUsed: 870796`) |

---

## Quickstart (Local Development)

### 1. Install Dependencies
```bash
cd frontend
npm install
```

### 2. Download Verified Ceremony Circuit Artifacts
StillWell serves Groth16 `.wasm`, `.zkey`, and `groth16_vkey.json` locally from `frontend/public/circuits/` (git-ignored). Every file is verified against `ppv2-ceremony` SHA-256 digests:

```bash
# Core browser set (deposit, transact_1x1, transact_1x2 — ~45 MB)
node scripts/download-circuits.mjs

# Optional: add transact_2x1, transact_2x2, and ragequit
node scripts/download-circuits.mjs --all-core
```

### 3. Configure Environment Variables
```bash
cp .env.example .env.local
```
Set your archive-capable BNB Mainnet RPC in `NEXT_PUBLIC_RPC_URL` (e.g., Alchemy free tier). `NEXT_PUBLIC_ASP_URL` and `NEXT_PUBLIC_RELAYER_URL` are pre-filled with the verified live BNB Chain (`56`) endpoints in `.env.example`.

### 4. Run, Typecheck & Build
```bash
npm run dev        # http://localhost:3000
npm run typecheck  # TypeScript check
npm run build      # Production build
```

### 5. Optional `$0` Local BNB Mainnet Fork (Foundry / Anvil)
Test real Groth16 deposits and `ppUSDT` mints locally without spending mainnet BNB:
```powershell
.\contracts\scripts\fork-bnb.ps1
```
Then temporarily point `NEXT_PUBLIC_RPC_URL` at `http://127.0.0.1:8545`.

---

## Vercel Deployment Checklist

1. Import this GitHub repository into **Vercel** and set **Root Directory** to `frontend`.
2. Add Environment Variables (from `frontend/.env.example`):
   - `NEXT_PUBLIC_CHAIN_ID=56`
   - `NEXT_PUBLIC_RPC_URL=<your Alchemy/QuickNode BNB Mainnet HTTPS URL>`
   - `NEXT_PUBLIC_ASP_URL=https://api-v2.0xbow.io`
   - `NEXT_PUBLIC_RELAYER_URL=https://relayer-v2-prod-149184580131.us-east1.run.app`
   - `NEXT_PUBLIC_CIRCUIT_ARTIFACTS_URL=/circuits` *(or your hosted CDN/Blob URL)*
3. Because `frontend/public/circuits/` is git-ignored (~45 MB), set the Vercel **Build Command** to:
   ```bash
   node scripts/download-circuits.mjs && npm run build
   ```
   *(Alternatively, host the verified files on a CDN/R2/Vercel Blob and set `NEXT_PUBLIC_CIRCUIT_ARTIFACTS_URL`.)*
4. Restrict your Alchemy API key to your deployed domain (`*.vercel.app` / custom domain) + `http://localhost:3000` in the Alchemy dashboard (**Security → Allowed Domains**).

---

## Repository Structure

```text
StillWell/
├── PRD.md                       # Full Product Requirements Document
├── README.md                    # Quickstart, verified BNB Chain config, & Vercel checklist
├── docs/
│   ├── PHASE1_VERIFICATION.md   # SDK v1.1.0, ceremony circuit, & live endpoint audit
│   └── PRIVACY_DESIGN.md        # Threat model, leakage vectors, mitigations, & E2E evidence
├── design-references/           # Brand explorations & final warm terracotta logo
├── contracts/
│   └── scripts/fork-bnb.ps1     # Local BNB Mainnet Anvil fork launcher ($0 E2E testing)
└── frontend/                    # Next.js 15 App Router + TypeScript + Privacy Pools v2 SDK
    ├── scripts/
    │   └── download-circuits.mjs
    ├── public/
    │   ├── brand/               # Extracted transparent lockup & emblem PNGs
    │   └── circuits/            # Self-hosted verified Groth16 artifacts (git-ignored)
    └── src/
        ├── app/                 # /, /campaign/[slug], /patron, /recipient, icons
        ├── components/          # Navbar, Footer, StillWellLogo, landing/, ui/, ZkProofStepper, PrivacyLeakageGuard
        ├── hooks/               # usePoolSession, useCampaigns, usePrivacyGuard
        └── lib/                 # privacy-pools, pool-session, secret-derivation, tokens, campaigns, privacy-guard, wagmi
```

---

## License
Application code is provided for the **BNB Privacy Hackathon**. Privacy Pools v2 SDK is MIT-licensed by 0xbow; core protocol contracts and circuits carry their upstream licenses (`BUSL-1.1` / `GPL-3.0-or-later`).
