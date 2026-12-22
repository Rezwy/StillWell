# StillWell

> **Shielded Patronage & No-Loss Private Grants on BNB Chain**  
> *"Fund public goods quietly. Keep your principal earning. Deliver ASP-verified clean funds."*  
> Built for **BNB Privacy Hackathon** — Track **Privacy Pools: Private Payments, Swaps, and Yield**

---

## Overview

**StillWell** lets patrons fund open-source maintainers, independent researchers, and public-goods initiatives on **BNB Chain** without exposing their primary wallet balance or transaction history on BscScan.

Using the official **0xbow Privacy Pools v2 SDK** (`@0xbow/privacy-pools-v2-sdk@1.1.0`), StillWell combines five v2 capabilities in one coherent product:

1. **Shielded Deposits (`PoolVault` / `Entrypoint`)** — Shield `BNB`, `FDUSD`, or `USDT` using client-side Groth16 proofs (`ppv2-ceremony` circuits).
2. **No-Loss Yield Patronage (`ppUSDT`)** — Park principal privately inside Aave-backed yield shares and route accrued yield while keeping principal withdrawable (enabled dynamically via `withRelayerDetails()`).
3. **Cross-Asset Funding (`RelaySwaps`)** — Swap `BNB` or `FDUSD` privately into shielded `USDT` before donating.
4. **Internal Private Transfers** — Transfer ASP-approved shielded notes inside `PoolVault` without linking donor and recipient addresses.
5. **Zero-Gas Fresh Claims (`PrivacyPoolRelay`)** — Recipients withdraw ASP-verified clean funds to a brand-new `0 BNB` wallet without funding gas from a personal wallet.

---

## Key Features & Pages

| Route | Purpose |
| :--- | :--- |
| `/` | Editorial Explore page, interactive **Public BscScan vs StillWell Shielded** comparison, privacy & leakage matrix, and filterable campaign catalog. |
| `/campaign/[slug]` | Campaign detail + **Dual Patronage Box** (*Direct Gift* with standard privacy tiers `$5/$10/$25/$50/$100` & `RelaySwaps`, plus *No-Loss Yield `ppUSDT`* simulator & pledge). |
| `/patron` | *My Shielded Well*: EIP-712 deterministic key derivation, `PoolSession` lifecycle, ASP note tracker (`ACTIVE` / `PENDING`), deposits & `RelaySwaps`, and **XChaCha20-Poly1305 + scrypt** encrypted local backup/restore. |
| `/recipient` | *Recipient Desk*: **Relayed Withdrawal (`PrivacyPoolRelay`)** form, real-time **Privacy Leakage Guard** risk score (`0–100`), and lightweight campaign creator. |

Every privacy action surfaces a **3-stage progress stepper** (`Generating Groth16 proof (local)` → `Checking ASP approved root` → `Confirmed on BNB Chain`) plus an expandable **Technical proof details** drawer for judges.

---

## BNB Chain Mainnet (`56`) Contract Addresses

Canonical deterministic Privacy Pools v2 addresses ([docs.privacypools.com/deployments/bnb](https://docs.privacypools.com/deployments/bnb)):

| Contract | Address |
| :--- | :--- |
| `PoolVault` | `0x0Eb42804BF897662aF851370eaeAdcDBEC1b97ed` |
| `Entrypoint` | `0xca1e072236D231130059eeA6Bfceb7F4e9a1F0C3` |
| `Keystore` | `0x6E463391c79b7e1A88eF26E0B023f9A6C9938a71` |
| `ASPRegistry` | `0x259C0BEa1d783c202509BD3b2688d23b8AEf58B0` |
| `AccessRouter` | `0x40a6bC296D87f71Ab31Ca3Bfb50513441fBD5160` |
| `PrivacyPoolRelay` | `0x01a8Fa4dbb60187aD8d3c3d08E7Fb8C14198A461` |
| `RelaySwaps` | `0xd0395c08DD8eA7671a7A65bDca8E473e8E8260a8` |

> **Note:** `@0xbow/privacy-pools-v2-sdk@1.1.0` ships only Sepolia (`11155111`) in its default `DEPLOYMENTS` table. StillWell passes BNB Chain `56` addresses explicitly via `config.deployment` in `frontend/src/lib/privacy-pools.ts` and `frontend/src/lib/pool-session.ts`.

---

## Quickstart (Local Development)

### Prerequisites
- Node.js >= 18 (tested with v24.13.0)
- npm >= 10

### 1. Install Dependencies
```bash
cd frontend
npm install
```

### 2. Download Verified Ceremony Circuit Artifacts
StillWell serves Groth16 `.wasm`, `.zkey`, and `groth16_vkey.json` locally from `frontend/public/circuits/` (Git-ignored to keep the repository lightweight). The downloader pulls from the GitHub LFS `main` branch of `0xbow-io/privacy-pools-v2-monorepo` and verifies every file's SHA-256 against `ppv2-ceremony` (do **not** use the old `v1.0.0` GitHub release dev keys):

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
Fill in live endpoints to submit on-chain transactions:
- `NEXT_PUBLIC_ASP_URL` — 0xbow ASP service base URL for BNB Chain (`56`)
- `NEXT_PUBLIC_RELAYER_URL` — Privacy Pools v2 relayer URL (`/v1/details/evm/56` auto-discovers `RelaySwaps` and `ppUSDT` / `PPRouter` yield wrappers)

### 4. Run & Build
```bash
npm run dev        # http://localhost:3000
npm run typecheck  # TypeScript check
npm run build      # Production build
```

---

## Repository Structure

```text
StillWell/
├── PRD.md                       # Full Product Requirements Document
├── README.md                    # Quickstart, contracts, and architecture overview
├── docs/
│   ├── PHASE1_VERIFICATION.md   # SDK v1.1.0 & ppv2-ceremony circuit audit notes
│   └── PRIVACY_DESIGN.md        # Threat model, leakage vectors, & mitigations (15% rubric)
├── design-references/           # Brand explorations & final warm terracotta logo
├── contracts/                   # Reserved for optional lightweight campaign registry
└── frontend/                    # Next.js 15 App Router + TypeScript + Privacy Pools v2 SDK
    ├── scripts/
    │   └── download-circuits.mjs
    ├── public/circuits/         # Self-hosted verified Groth16 artifacts (git-ignored)
    └── src/
        ├── app/                 # /, /campaign/[slug], /patron, /recipient
        ├── components/          # Navbar, Footer, StillWellLogo, ZkProofStepper, PrivacyComparison, PrivacyLeakageGuard
        ├── hooks/               # usePoolSession, useCampaigns, usePrivacyGuard
        └── lib/                 # privacy-pools, pool-session, secret-derivation, tokens, campaigns, privacy-guard, wagmi
```

---

## Documentation
- **[PRD.md](./PRD.md)** — Product strategy, weighted rubric mapping (30/25/20/15/10), and roadmap.
- **[docs/PRIVACY_DESIGN.md](./docs/PRIVACY_DESIGN.md)** — Detailed analysis of what stays private, what can still leak, and how StillWell reduces exposure.
- **[docs/PHASE1_VERIFICATION.md](./docs/PHASE1_VERIFICATION.md)** — Verified npm package, ceremony circuit SHA-256 digests, and BNB Chain integration notes.

## License
Application code is provided for the **BNB Privacy Hackathon**. Privacy Pools v2 SDK is MIT-licensed by 0xbow; core protocol contracts and circuits carry their upstream licenses (`BUSL-1.1` / `GPL-3.0-or-later`).
