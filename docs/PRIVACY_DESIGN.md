# StillWell — Privacy Design & Threat Model

> Written for the **Privacy Design (15%)** criterion of the **BNB Privacy Hackathon** — Track **Privacy Pools: Private Payments, Swaps, and Yield** (*"Explain what stays private, what could still leak, and how the design reduces exposure"*).

---

## 1. Problem & Threat Model

Public blockchain donations create two opposing risks:
1. **Patron Doxxing:** Donating from a primary wallet permanently reveals total wealth, prior trades, and social graph on BscScan—exposing donors to phishing, spam, and coercion.
2. **Recipient Contamination:** Open-source maintainers, journalists, and NGOs cannot accept funds from unscreened mixers due to exchange freezes and compliance risk.

StillWell sits on top of **0xbow Privacy Pools v2** on BNB Chain (`56`) to break the public sender-to-recipient link while enforcing **Association Set Provider (ASP)** screening.

**Adversary assumptions:**
- **Passive on-chain observer (BscScan / analytics firm):** Sees all `Entrypoint` deposits, `PoolVault` commitments/nullifiers, `ASPRegistry` roots, and `PrivacyPoolRelay` exits.
- **Curious recipient:** Receives funds through internal shielded transfers or `PrivacyPoolRelay` and may try to identify the donor.
- **Honest-but-curious RPC / Relayer operator:** Cannot forge Groth16 proofs or steal shielded funds, but can observe client IP addresses and request timing.

---

## 2. What Stays Private vs What Is Public

| Data Aspect | Status | Technical Mechanism |
| :--- | :---: | :--- |
| **Patron ↔ Recipient link** | **Private (ZK)** | Groth16 proof (`ppv2-ceremony` circuits) proves ownership of a valid ASP-approved note without revealing the deposit leaf index. |
| **Patron primary wallet wealth** | **Private** | Recipients never observe the patron's funding address or remaining balance. |
| **Internal transfers & `ppUSDT` position** | **Private** | Movements inside `PoolVault` and Aave-backed yield accrual are hidden behind commitments and nullifiers. |
| **Funds compliance (clean origin)** | **ASP Verified** | Proof enforces membership in 0xbow's approved association set root (`ASPRegistry`). |
| **Local encrypted note backups** | **Encrypted at rest** | Exported via SDK `exportAccountSealed` (**XChaCha20-Poly1305** AEAD + **scrypt** KDF); passphrase never leaves the browser. |
| **Initial deposit tx into pool** | **Public (unlinked)** | Depositor address and deposit amount into `Entrypoint` appear on BscScan, unlinked from any recipient. |
| **Final withdrawal tx out of pool** | **Public (unlinked)** | Payout destination and amount appear on BscScan, sourced from `PrivacyPoolRelay` / `PoolVault`, not the patron wallet. |

---

## 3. What Could Still Leak & Active Mitigations in StillWell

| Leakage Vector | How It Happens | Mitigation Implemented in StillWell |
| :--- | :--- | :--- |
| **Amount correlation** | Depositing an unusual exact sum (e.g., `$137.42`) and claiming the same value shortly after lets observers match transactions. | **Standard Privacy Tiers (`$10`, `$25`, `$50`, `$100`, `$250`)** matching BNB Chain `56` minimums (`0.02 BNB`, `10 ppUSDT`, `10 FDUSD`) on `/campaign/[slug]` and `/patron`, real-time non-standard amount warnings, and partial claim guidance (`frontend/src/lib/privacy-guard.ts`). |
| **Timing correlation** | Withdrawing minutes after a deposit during low pool volume shrinks the effective anonymity set. | **Privacy Delay Indicator** inside `PrivacyLeakageGuard` (`frontend/src/components/PrivacyLeakageGuard.tsx`) penalizes claims `< 30 min` after deposit and recommends waiting or weekly batching. |
| **Gas funding & address reuse** | Withdrawing to an already-doxxed address or sending gas BNB from a personal wallet immediately re-links identity. | Default **Relayed Withdrawal (`PrivacyPoolRelay`)** to a fresh `0 BNB` wallet with optional relayer BNB gas top-up (`extraGas`) + live **address-reuse detector** comparing claim destination against the connected wallet. |
| **Stale / dev circuit keys** | Using the old `v1.0.0` GitHub release dev keys produces proofs that fail on rotated verifiers and lack multi-party ceremony security. | `frontend/scripts/download-circuits.mjs` pulls **only** `ppv2-ceremony` artifacts from GitHub LFS `main` and verifies exact SHA-256 digests matching `DEFAULT_CIRCUIT_MANIFEST` in `@0xbow/privacy-pools-v2-sdk@1.1.0`. |
| **Network metadata (IP / RPC)** | Public RPC endpoints and relayers can observe client IP addresses when fetching state or submitting relayed transactions. | Disclosed honestly inside `SurfaceWipeDemo` (on `/`) and `PrivacyLeakageGuard`. Users handling sensitive grants are advised to use VPN/Tor; self-hosted RPC/mixnet routing is planned post-hackathon. |

---

## 4. Non-Custodial Scope Decisions

- **No server-side automated yield sweeps:** Because Groth16 proof generation runs locally inside the browser using derived spending keys (`deriveKeysFromSignature`), StillWell keeps *Route Yield* strictly user-initiated rather than delegating keys to a backend bot.
- **Deterministic EIP-712 key derivation:** Uses 0xbow's spec-compliant `Standardized Secret Derivation` v1 typed-data payload (`frontend/src/lib/secret-derivation.ts`) so keys never rely on custom non-standard formats.
- **Dynamic relayer contract binding:** Queries `GET {relayerUrl}/v1/details/evm/{chainId}` (`withRelayerDetails()`) so `RelaySwaps` and `ppUSDT` `PPRouter` addresses stay synchronized with the relayer and avoid `PoolVault_ProofContextMismatch`.

---

## 5. End-to-End Verification Evidence (BNB Chain `56` — Verified 2026-12-23)

Live endpoints verified against BNB Smart Chain Mainnet (`56`):
- **ASP (`https://api-v2.0xbow.io`):** HTTP 200 on `/association-set/root`, `/public-key`, and `/56/public/event-snapshot/payload` (root `4878139149752515438762338460372642515432581065608392467506272660865957050866`, pubkey `0x3f651e2321b9b78c3690064b025b610942cbf755e28d44726378cf853cfd8f34`).
- **Relayer (`https://relayer-v2-prod-149184580131.us-east1.run.app`):** HTTP 200 on `/v1/details/evm/56` (`swapsSupported: true`, `destinationCallsSupported: true`, `yield: [ppUSDT]`, `assets: BNB, USDT, FDUSD, U, ppUSDT`).
- **Archive RPC (`eth_getLogs`):** Verified live via Alchemy BNB Mainnet (`chainId: 0x38`, `discoverNotes()` completed in `21.3s`).

| Step | Environment | Evidence / Result |
| :--- | :--- | :--- |
| `PoolSessionBuilder` + `yield.sizeSharesForBudget(10 USDT)` | Live BNB Mainnet `56` (read-only) | **PASS** — `9.936471974325946290 ppUSDT` quoted from `PPRouter` (`0x9929…4E16`) |
| ASP Sync (`discoverNotes()`) | Live BNB Mainnet `56` (read-only) | **PASS** — Completed in `21.3s` via ASP snapshot + archive RPC |
| Shielded Deposit (`0.05 BNB`, Groth16 `ppv2-ceremony`) | Local Anvil Fork (block `141036406`, `$0`) | **PASS** in `8.1s` — `0xff590e18c153702cec494ada2b6dfeb891112fd3743c0ff0bdb34f5c948c4936` (`status: true`) |
| Yield Deposit (`15 USDT → ppUSDT` via `PPRouter`, Groth16) | Local Anvil Fork (block `141036406`, `$0`) | **PASS** in `4.6s` — approval `0xc32a…5779`, deposit `0xa2eca63a2481ad6c53a7134a34845f2cbca5a926df4d6be6a8208c75d39f4726` (`14.904706 ppUSDT`, `gasUsed: 870796`) |
| Internal Shielded Transfer & Relayed Withdrawal (`PrivacyPoolRelay`) | Live BNB Mainnet (micro-tx, optional pre-submit) | `_Pending optional live micro-tx capture before Jan 15 deadline_` |

> Note: Plain `USDT` (`0x55d3…7955`) is not enabled as a direct pool asset on BNB Chain `56`; StillWell automatically routes `USDT` deposits through `PPRouter` into Aave-backed `ppUSDT` shares (`0x6C17…64c2`).
