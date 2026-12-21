# StillWell — Privacy Design & Threat Model

> Dokumen ini disiapkan khusus untuk memenuhi kriteria penilaian **Privacy Design (15%)** pada track **Privacy Pools — Private Payments, Swaps, and Yield** (*"Explain what stays private, what could still leak, and how the design reduces exposure"*).

## 1. What Stays Private
- **Sender-to-Recipient Graph:** Unlinked via Privacy Pools v2 Groth16 zero-knowledge proofs inside `PoolVault`.
- **Patron Primary Wallet Wealth:** Campaign recipients never observe the donor's funding address or remaining balance.
- **Internal Transfers & `ppUSDT` Yield Position:** Shielded transfers and Aave-backed yield accrual occur inside the shared shielded pool.

## 2. Compliance Without Doxxing (ASP)
- Every deposit is screened by 0xbow's **Association Set Provider (ASP)**.
- Recipients receive verifiable assurance that incoming funds belong to the ASP-approved clean set without learning the patron's identity.

## 3. What Could Still Leak & Active Mitigations in StillWell
| Potential Leakage Vector | Explanation | Mitigation Implemented in StillWell |
| :--- | :--- | :--- |
| **Amount Correlation** | Depositing and withdrawing an uncommon exact amount (e.g., `$137.42`) makes linking easier. | Standard preset patronage tiers (`$5`, `$10`, `$25`, `$50`, `$100`) + partial/batched withdrawals. |
| **Timing Correlation** | Immediate deposit-to-withdrawal during low pool activity reduces the effective anonymity set. | In-app **Privacy Delay Indicator** advising recipients to wait or batch claims. |
| **Gas Funding / Address Reuse** | Claiming to an existing doxxed wallet or funding gas from a personal wallet leaks identity. | Default **Relayed Withdrawal (`PrivacyPoolRelay`)** to a brand-new (`0 BNB`) recipient address + address-reuse warning. |
| **Network Metadata (IP / RPC)** | Public RPCs and relayers observe client IP addresses. | Transparent disclosure in UI/docs; recommend VPN/Tor or mixnet routing for high-sensitivity patrons. |

## 4. Verification Evidence (Diisi Saat Fase 4 — E2E QA)
- Deposit Tx Hash (BNB Chain): `_TBD_`
- ASP Approval / Note Active Verification: `_TBD_`
- Internal Transfer / Swap (`RelaySwaps`) Proof: `_TBD_`
- Relayed Withdrawal Tx Hash (`PrivacyPoolRelay` → Fresh Address): `_TBD_`
