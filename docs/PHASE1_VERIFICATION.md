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

## 4. Langkah Lanjutan Fase 1
1. Tarik subset circuit minimal yang dibutuhkan via Git LFS (`deposit`, `transact_1x2`, `transact_2x2`, atau semua 27 jika diperlukan) ke `frontend/public/circuits/` lalu verifikasi SHA-256 terhadap `CEREMONY.md`.
2. Konfirmasi endpoint `ASP_URL`, `RELAYER_URL`, dan alamat `PPRouter` / `ppUSDT` untuk BNB Chain (`56`) (atau opsi BSC Testnet di Telegram Privacy Pools).
3. Uji `PoolSessionBuilder` + `deposit` + `discoverNotes` di fork BNB Mainnet (Anvil) atau micro-tx BNB Chain.
