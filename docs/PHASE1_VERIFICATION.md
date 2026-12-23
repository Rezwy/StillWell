# StillWell — Phase 1 Verification Notes

Tanggal verifikasi: **21 Desember 2026**

## 1. Paket SDK Privacy Pools v2 (NPM)
- `@privacy-pools-v2/sdk` → **404 Not Found di npm** (ini adalah nama workspace internal monorepo lama, kini terpecah menjadi `packages/core-sdk` dan `packages/evm-sdk`).
- **Paket resmi yang dipublikasikan:** **`@0xbow/privacy-pools-v2-sdk`**
  - Versi terbaru: **`1.1.0`** (dipublikasikan `2026-11-20` oleh `attemka-0xbow`, lisensi MIT)
  - Entry points: `.`, `./stealth`, `./batch-fee`
  - Repo source: `0xbow-io/privacy-pools-v2-monorepo` (`packages/evm-sdk`, `core-sdk` sudah di-inline)
  - Dependency kunci: `viem@2.45.3`, `snarkjs@0.7.5`, `circomlibjs@0.1.7`, `@zk-kit/lean-imt@2.2.4`, `@noble/curves@2.0.1`, `@noble/hashes@2.0.1`, `@noble/ciphers@2.1.1`, `zod@^4.3.6`

## 2. Circuit Artifacts (`0xbow-io/privacy-pools-v2-monorepo`)
- **Total circuit:** 27 circuit (`deposit`, `ragequit`, `transact_1x1` s.d. `transact_5x5`).
- **PERINGATAN KRITIS — Jangan pakai aset rilis GitHub `v1.0.0`:**
  - `circuit-*-v1.0.0.tar.gz` di rilis GitHub `v1.0.0` berisi **single-contributor dev keys** lama.
  - Sejak `@0xbow/privacy-pools-v2-sdk@1.0.1` (`2026-10-20`), semua 27 circuit menggunakan **output ceremony phase-2 trusted setup `ppv2-ceremony`** (500 kontribusi/circuit + beacon RANDAO). Proof dari key `v1.0.0` akan gagal diverifikasi setelah verifier dirotasi.
- **Sumber artifact ceremony yang valid:**
  1. **Git LFS di branch `main`** (`packages/circuits/build/<circuit>/`) — contoh `deposit/groth16_pkey.zkey` ber-hash `sha256:e6fb5283c7b7511b0422a773d9f054925969e47e8ddf55a6b38b590c951a73a4` (ukuran ~1.23 MB, cocok 100% dengan `packages/circuits/CEREMONY.md`). `git-lfs/3.7.1` sudah terpasang di mesin lokal.
  2. **IPFS Manifest bawaan SDK (`DEFAULT_CIRCUIT_MANIFEST`):** root CID `QmWPCQmvkJMtFEyQ94MU2CFniH6u1sbq1AQYDjj4HFpWDX` — catatan: gateway publik default `https://ipfs.io/ipfs` sempat mengembalikan HTTP `429 Too Many Requests` saat pengujian, sehingga **self-host di `frontend/public/circuits/`** via `FetchCircuitArtifacts` jauh lebih stabil untuk demo.
- **Struktur folder yang diharapkan `FetchCircuitArtifacts`:**
  ```text
  frontend/public/circuits/
  └── <circuitName>/
      ├── <circuitName>_js/<circuitName>.wasm
      ├── groth16_pkey.zkey
      └── groth16_vkey.json
  ```

## 3. Catatan Konfigurasi BNB Chain (`56`)
- `DEPLOYMENTS` bawaan di `packages/evm-sdk/src/constant/deployments.ts` **hanya memuat Sepolia (`11155111`)**.
- `YIELD_DEPLOYMENTS` bawaan kosong (hanya memuat contoh `LOCAL_FORK_YIELD_DEPLOYMENT`).
- Oleh karena itu, alamat kontrak **BNB Chain Mainnet (`56`)** wajib di-pass secara eksplisit melalui `config.deployment` (sudah disiapkan di `frontend/src/lib/privacy-pools.ts` dan `frontend/.env.example`).
- Di browser (Next.js webpack), Node.js built-ins (`fs`, `path`, `os`, `crypto`, `stream`, `util`, `assert`, `events`) perlu `resolve.fallback = false` (sudah ditambahkan di `frontend/next.config.ts`).

## 4. Verifikasi Endpoint Live BNB Chain (`56`) — **23 Des 2026 (SELESAI ✅)**
- **ASP URL terverifikasi LIVE:** `NEXT_PUBLIC_ASP_URL=https://api-v2.0xbow.io`
  - `GET /association-set/root?chainId=56&entrypoint=0xca1e072236D231130059eeA6Bfceb7F4e9a1F0C3` → **HTTP 200 OK**
    - Root aktif: `4878139149752515438762338460372642515432581065608392467506272660865957050866`
  - `GET /public-key` → **HTTP 200 OK**
    - ASP public key: `0x3f651e2321b9b78c3690064b025b610942cbf755e28d44726378cf853cfd8f34`
  - `GET /56/public/event-snapshot/payload?entrypoint=0xca1e072236D231130059eeA6Bfceb7F4e9a1F0C3` → **HTTP 200 OK**
    - Snapshot block: `141030229` (`2026-12-23T13:09:29.246Z`)
- **Relayer URL terverifikasi LIVE:** `NEXT_PUBLIC_RELAYER_URL=https://relayer-v2-prod-149184580131.us-east1.run.app`
  - `GET /v1/details/evm/56` → **HTTP 200 OK**
    - `name`: `bsc`, `swapsSupported`: `true`, `destinationCallsSupported`: `true`
    - `relayerAddress`: `0x9e2f1B234953F46c6091636290E9035618EA3C07`
    - `processors`: `["0x9929Ad2Edc2E0B5D59C3f5b2910812D0c8b84E16"]` (`PPRouter`)
    - `yield[0]`: `ppUSDT` (`0x6C17bE9c864254CA4b2d36223f31AdE94B4d64c2`), underlying `USDT` (`0x55d398326f99059fF775485246999027B3197955`), router `0x9929Ad2Edc2E0B5D59C3f5b2910812D0c8b84E16`, zap `0xc0FBB5D5936a6f089C1B30Ff0Fd0BEAd27b9F766`, 18 decimals
    - `assets`: `BNB`, `USDT`, `FDUSD`, `U`, `ppUSDT` *(fixed fee `21000` + `10 bps`; `ppUSDT` fixed fee saja)*
- **Circuit Artifacts Lokal (`frontend/public/circuits/`):** **SIAP ✅**
  - `deposit` (`deposit.wasm` 2.23 MB, `groth16_pkey.zkey` 1.18 MB, `groth16_vkey.json`)
  - `transact_1x1` (`transact_1x1.wasm` 3.09 MB, `groth16_pkey.zkey` 17.3 MB, `groth16_vkey.json`)
  - `transact_1x2` (`transact_1x2.wasm` 3.1 MB, `groth16_pkey.zkey` 17.91 MB, `groth16_vkey.json`)
- **Konfigurasi Lingkungan:**
  - `frontend/.env.example` dan `frontend/.env.local` (git-ignored) sudah lengkap dengan alamat BNB Chain `56`, `NEXT_PUBLIC_ASP_URL`, dan `NEXT_PUBLIC_RELAYER_URL`.

## 5. Catatan Teknis Kritis untuk Fase 2
1. **RPC Archive untuk `eth_getLogs`:** `bsc-dataseed.binance.org` **tidak** melayani `eth_getLogs` pada range berapa pun. Untuk `discoverNotes()` live di BNB Chain (`56`), ganti `NEXT_PUBLIC_RPC_URL` di `frontend/.env.local` dengan RPC archive (mis. Alchemy BNB Mainnet).
2. **Aturan Aset & Minimum di BNB Chain (`56`):**
   - Plain `USDT` **tidak** diaktifkan sebagai aset pool langsung — ia masuk sebagai **`ppUSDT`** melalui `PPRouter` (`0x9929…4E16`).
   - `minAmount`: `0.02 BNB`, `10 ppUSDT` shares, `10 FDUSD`.
   - `FDUSD` kini tercantum di `/v1/details/evm/56` live (`2026-12-23`), namun verifikasi kuota relay nyata tetap diperlukan saat uji Fase 2.
3. **Verifikasi Transaksi Live:** Uji `PoolSessionBuilder` → `deposit` → `discoverNotes` → `RelaySwaps` → `ppUSDT` → `PrivacyPoolRelay` (via fork Anvil atau micro-tx BNB Chain `56`).
