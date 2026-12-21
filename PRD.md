# StillWell — Product Requirements Document (PRD) & Project Brief

> **Shielded Patronage & No-Loss Private Grants on BNB Chain**  
> *"Fund public goods quietly. Keep your principal earning. Deliver ASP-verified clean funds."*  
> Dibangun untuk **BNB Privacy Hackathon** — Track **Privacy Pools: Private Payments, Swaps, and Yield**

---

## 1. Ringkasan Eksekutif & Konteks Kompetisi

### 1.1 Ringkasan Produk
**StillWell** adalah platform **pendanaan publik, patronage open-source, dan no-loss private grants** di **BNB Chain** yang dibangun di atas **0xbow Privacy Pools v2 SDK**.

Terinspirasi dari metafora *"sumur yang tenang"* (*still well*), StillWell memungkinkan donatur (*Patrons*) mendanai developer open-source, jurnalis independen, peneliti, atau inisiatif sosial **tanpa membocorkan alamat dompet utama dan kekayaan mereka ke blockchain publik**—melalui dua mekanisme inti:
1. **Direct Shielded Donation:** Menyetor BNB/FDUSD/USDT (termasuk tukar aset privat via `RelaySwaps`) lalu mengirim donasi privat ke penerima tanpa jejak langsung di BscScan.
2. **No-Loss Yield Patronage (`ppUSDT`):** Memarkir modal pokok donatur secara tersembunyi dalam bentuk **`ppUSDT`** (share berbunga berbasis Aave di dalam Privacy Pools v2) dan hanya menyalurkan **hasil yield-nya** kepada proyek pilihan, sementara modal pokok tetap utuh dan dapat ditarik kapan saja.

Di sisi penerima, StillWell menonjolkan keunggulan khas Privacy Pools v2 yaitu **Association Set Provider (ASP)**—memastikan penerima hibah, kreator, atau yayasan hanya menerima **dana bersih yang lolos penyaringan kepatuhan (*ASP-approved*)**, serta dapat mencairkannya ke **wallet baru yang segar (`0 BNB`)** melalui **`PrivacyPoolRelay`**.

### 1.2 Detail Hackathon & Target Track
* **Event:** BNB Privacy Hackathon ([HackQuest](https://www.hackquest.io/hackathons/BNB-Privacy-Hackathon))
* **Track:** **Privacy Pools — Private Payments, Swaps, and Yield**
* **Pool Hadiah:** **2.500 USD**
* **Deadline Submit:** **15 Januari 2027 pukul 23:59 UTC** *(16 Januari 2027 pukul 06:59 WIB)*
* **Pengumuman Pemenang:** 22 Januari 2027 pukul 23:59 UTC *(23 Januari 2027 pukul 06:59 WIB)*
* **Support Teknis Privacy Pools:** [Telegram Privacy Pools](https://t.me/privacypoolspublic)

### 1.3 Posisi Kompetitif (*Blue Ocean* per 21 Des 2026)
Berdasarkan pemetaan 18 proyek yang sudah masuk di track Privacy Pools pada 21 Desember 2026:
* Kategori **Payroll** sudah sangat padat (7 proyek), disusul **AI Agents** (4 proyek) dan **Private Transfers/Trading** (6 proyek).
* **0 dari 18 proyek** menyentuh kategori **Shielded Patronage / Private Open-Source Grants / No-Loss Yield Crowdfunding**. StillWell masuk ke ceruk yang benar-benar segar sekaligus memanfaatkan fitur paling canggih dari SDK v2.

### 1.4 Kriteria Penilaian Berbobot (Wajib Menjadi Kompas Desain)
| Kriteria | Bobot | Cara StillWell Meraih Skor Maksimal |
| :--- | :---: | :--- |
| **1. Real-world usefulness** | **30%** | Menyelesaikan dilema nyata: donatur takut doxxing/pelacakan kekayaan, sementara NGO/maintainer open-source takut menerima dana "kotor" dari mixer terlarang. |
| **2. Use of v2 features** | **25%** | Menggabungkan **5 operasi inti v2** dalam satu alur produk yang koheren: `deposit`, `yield` (`ppUSDT`), `swap` (`RelaySwaps`), `transfer` (internal shielded send), dan `relayed withdrawal` (`PrivacyPoolRelay`). |
| **3. User experience (UX)** | **20%** | Abstraksi penuh kerumitan ZK proof, manajemen Note, dan status pending ASP menjadi antarmuka patronage yang tenang, jernih, dan mudah dicoba dalam < 2 menit. |
| **4. Privacy design** | **15%** | Transparansi penuh mengenai apa yang tetap privat, potensi kebocoran (*timing/amount correlation*), serta fitur mitigasi aktif (*standard tiers*, *delay guard*, *relayer fresh wallet*). |
| **5. Technical execution** | **10%** | Integrasi nyata dengan `@privacy-pools-v2/sdk`, circuit artifacts yang berjalan stabil di browser, manajemen backup Note aman, dan demo live yang dapat direproduksi. |

### 1.5 Deliverables Wajib Saat Pengumpulan
1. **Public Code Repository** (GitHub dengan instruksi setup lengkap + alamat kontrak bila ada kontrak tambahan).
2. **Live Working App Website** (berjalan di BNB Chain Mainnet atau Testnet).
3. **Video Demo berdurasi maksimal 3 menit** (menunjukkan alur privat end-to-end: deposit → ASP active → yield/swap/transfer → relayed withdrawal).
4. **X (Twitter) Post** yang memperkenalkan StillWell.
5. **Short Privacy & Architecture Write-up** (masalah user, fitur SDK v2 yang dipakai, apa yang tetap privat, apa yang masih bisa bocor, dan mitigasinya).

---

## 2. Latar Belakang Masalah & Solusi

### 2.1 Masalah
1. **Doxxing Donatur di Blockchain Publik:** Ketika donatur mengirim donasi ke proyek open-source, jurnalis, atau dana sosial dari dompet publik, siapa pun bisa menelusuri riwayat transaksi dan seluruh total aset donatur di BscScan—mendorong spam, target phishing, hingga risiko keamanan pribadi.
2. **Risiko Dana Kotor bagi Penerima Hibah / NGO:** Penerima hibah, yayasan, dan maintainer open-source tidak bisa menerima dana dari mixer tanpa kepatuhan (*non-compliant mixers*) karena berisiko terkena blokir CEX atau masalah regulasi.
3. **Friksi Biaya Donasi (*Donor Fatigue*):** Banyak pendukung ingin berkontribusi rutin, tetapi enggan kehilangan modal pokok mereka sekaligus.
4. **Friksi Wallet Baru Penerima:** Penerima yang membuat wallet bersih baru sering terkendala karena tidak memiliki gas `BNB` untuk memindahkan dana.

### 2.2 Solusi StillWell
StillWell menggunakan **0xbow Privacy Pools v2** untuk memutus rantai keterkaitan publik sambil mempertahankan kepatuhan:
* **Shielded Principal + `ppUSDT` Yield:** Donatur memarkir USDT ke `ppUSDT` (mendapat yield Aave secara rahasia di dalam pool) lalu menyalurkan hasil yield atau donasi langsung melalui *internal private transfer*.
* **Cross-Asset Funding via `RelaySwaps`:** Donatur yang hanya memegang `BNB` atau `FDUSD` tetap bisa mendanai kampanye dalam `USDT`/`ppUSDT` secara privat.
* **ASP Clean-Funds Guarantee:** Hanya deposit yang lolos screening **Association Set Provider (ASP)** yang menjadi Note `ACTIVE` dan dapat digunakan untuk berdonasi.
* **Zero-Gas Fresh Claim via `PrivacyPoolRelay`:** Penerima dapat menarik dana ke alamat wallet operasional baru tanpa harus menyetor BNB untuk gas terlebih dahulu.

---

## 3. Target Pengguna & User Personas

| Persona | Peran | Kebutuhan Utama |
| :--- | :--- | :--- |
| **Patron (Donatur / Sponsor)** | Individu, whale, atau perusahaan pendukung open-source/sosial | Mendanai proyek tanpa mengekspos saldo dompet utama, opsi donasi langsung atau *no-loss yield* (`ppUSDT`), dan kemudahan bayar pakai BNB/FDUSD/USDT. |
| **Recipient (Maintainer / Creator / NGO)** | Pemilik kampanye penerima hibah | Membuat halaman kampanye cepat, mendapat bukti kepatuhan **ASP Verified Clean**, dan mencairkan dana ke wallet operasional bersih via Relayer. |
| **Public Observer / BscScan** | Pihak luar yang memantau blockchain | Melihat bukti keberadaan pool dan ASP root tanpa bisa menautkan alamat donatur ke alamat penerima. |
| **Hackathon Judge** | Evaluator | Menguji alur SDK v2 dengan cepat, melihat bukti ZK proof & status ASP secara transparan, serta membaca analisis *privacy leakage* langsung di dalam aplikasi. |

---

## 4. Ruang Lingkup Produk (MVP Scope)

### 4.1 In-Scope (Wajib Dibangun)
1. **Campaign Discovery & Creation:**
   * Katalog kampanye contoh (Open-Source Tooling, Independent Research, Community Public Goods) + fitur **Create Campaign** ringan (judul, deskripsi, kategori, alamat shielded/penerima, target opsional).
   * Metadata kampanye disimpan ringan (misal kontrak `StillWellCampaignRegistry.sol` opsional atau JSON/API storage agar tidak menambah kompleksitas on-chain yang tidak perlu).
2. **Patron Shielded Vault (`PoolSession` + Note Management):**
   * Inisialisasi sesi Privacy Pools v2 (`PoolSessionBuilder`) di browser dengan pemuatan *circuit artifacts* (`/circuits`).
   * **Shield / Deposit:** Menyetor `USDT`, `FDUSD`, atau `BNB` ke `PoolVault` melalui `Entrypoint` (termasuk opsi langsung masuk ke yield share **`ppUSDT`**).
   * **ASP Status Tracker:** Melakukan `discoverNotes()` dan menampilkan progres real-time status Note (`PENDING_ASP` → `ACTIVE / ASP APPROVED`).
   * **Local Note Backup & Recovery:** Ekspor/impor state Note atau *recovery key* secara lokal terenkripsi agar donatur tidak kehilangan akses saldo jika browser di-refresh.
3. **Dual Patronage Modes (Inti Produk):**
   * **Mode 1 — Direct Shielded Gift:** Donatur memilih **denominasi standar** (`$5`, `$25`, `$100`, atau custom dengan peringatan *anonymity set*) untuk dikirim via **internal private transfer** (atau **RelaySwaps** jika aset asal berbeda dengan aset target).
   * **Mode 2 — No-Loss Yield Pledge (`ppUSDT`):** Donatur memarkir pokok di `ppUSDT`, melihat estimasi pertumbuhan yield, lalu menekan **"Route Yield to Campaign"** untuk menyalurkan porsi yield (atau nominal pilihan dari posisi `ppUSDT`) secara privat tanpa mengurangi modal pokok awal.
4. **Recipient Clean-Funds Desk & Relayed Withdrawal:**
   * Menampilkan saldo/Note masuk yang berstatus **ASP Approved**.
   * Formulir **Relayed Withdrawal (`PrivacyPoolRelay`)** ke **alamat tujuan baru (*fresh address*)**, menampilkan estimasi fee relayer dan **Timing Correlation Guard** (peringatan jika menarik terlalu cepat setelah deposit dengan nominal identik).
5. **Interactive Privacy & Leakage Inspector:**
   * Panel perbandingan *"Public Chain View (BscScan) vs Shielded View"* + tabel terbuka *"What Stays Private, What Could Still Leak, & How StillWell Mitigates It"*.

### 4.2 Out-of-Scope (Pasca-Hackathon)
* Otomasi pemotongan yield berjadwal via server/bot pihak ketiga (karena pembuatan ZK proof di `@privacy-pools-v2/sdk` berlangsung di sisi klien, eksekusi *Route Yield* dilakukan secara *non-custodial 1-click* oleh donatur untuk menjaga keamanan kunci privat).
* Integrasi fiat/kartu kredit atau multi-chain bridge di luar BNB Chain.
* Governance DAO voting terdesentralisasi untuk kurasi kampanye.

---

## 5. Desain Privasi & Analisis Kebocoran (*Privacy Design — 15%*)

Kriteria **Privacy Design (15%)** secara eksplisit meminta penjelasan: *"what stays private, what could still leak, and how the design reduces exposure."*

### 5.1 Matriks Privasi StillWell
| Aspek Data | Status Privasi | Penjelasan Teknis |
| :--- | :---: | :--- |
| **Hubungan Dompet Donatur ↔ Penerima** | **Privat (ZK Proof)** | Bukti Groth16 membuktikan kepemilikan Note yang sah dalam himpunan ASP tanpa membuka indeks deposit asal. |
| **Total Kekayaan Dompet Utama Donatur** | **Privat** | Penerima hanya menerima *internal transfer* atau dana dari `PrivacyPoolRelay`, tidak pernah melihat alamat sumber donatur. |
| **Transfer Internal & Posisi `ppUSDT`** | **Privat** | Pergerakan antar-pengguna di dalam `PoolVault` tersembunyi di balik *commitments* dan *nullifiers*. |
| **Kepatuhan Asal Dana (Clean Funds)** | **Terverifikasi (ASP)** | ZK proof membuktikan keanggotaan dalam *ASP-approved association set* milik 0xbow. |
| **Transaksi Deposit Awal (Masuk Pool)** | **Publik** | Alamat penyetor dan nominal awal masuk ke `Entrypoint` terlihat di BscScan (tetapi tidak tertaut ke penerima). |
| **Transaksi Withdrawal Akhir (Keluar Pool)** | **Publik (Terputus)** | Alamat penerima akhir dan nominal yang keluar terlihat di BscScan, tetapi berasal dari `PoolVault`/`PrivacyPoolRelay`, bukan dompet donatur. |

### 5.2 Potensi Kebocoran (*What Could Still Leak*) & Mitigasi Aktif di StillWell
1. **Kebocoran Korelasi Nominal (*Amount Correlation*):**
   * *Risiko:* Jika donatur menyetor `$137.42` lalu penerima menarik `$137.42` beberapa menit kemudian, pengamat bisa menebak korelasinya.
   * *Mitigasi StillWell:* UI menyarankan **Tier Denominasi Standar** (`$5`, `$10`, `$25`, `$50`, `$100`) dan mendukung penarikan sebagian (*partial withdrawal*) atau penggabungan beberapa donasi sebelum penarikan.
2. **Kebocoran Korelasi Waktu (*Timing Correlation*):**
   * *Risiko:* Penarikan seketika setelah deposit pada pool dengan trafik rendah memperkecil *anonymity set*.
   * *Mitigasi StillWell:* Menampilkan **Privacy Delay Indicator** di Recipient Desk (menyarankan menunggu beberapa deposit lain masuk atau menarik secara *batch* di akhir minggu).
3. **Kebocoran Gas & Alamat Lama (*Gas / Address Reuse*):**
   * *Risiko:* Jika penerima memakai wallet lamanya yang sudah ter-doxxing atau mendanai gas wallet baru dari wallet pribadi, privasi melemah.
   * *Mitigasi StillWell:* Mengutamakan **Relayed Withdrawal (`PrivacyPoolRelay`)** langsung ke **fresh address** baru (tanpa perlu isi gas BNB dari dompet lama) + peringatan UI jika penerima menempelkan alamat yang sama dengan alamat penyetor.
4. **Kebocoran Metadata IP / RPC:**
   * *Risiko:* Node RPC atau relayer dapat melihat alamat IP browser.
   * *Mitigasi StillWell:* Menjelaskan keterbatasan layer jaringan secara jujur di UI & dokumentasi, serta merekomendasikan penggunaan VPN/Tor atau mixnet pada roadmap produksi.

---

## 6. Arsitektur Teknis & Integrasi Privacy Pools v2

### 6.1 Jaringan & Kontrak Resmi Privacy Pools v2 di BNB Chain
Berdasarkan dokumentasi resmi [`docs.privacypools.com/deployments/bnb`](https://docs.privacypools.com/deployments/bnb):
* **Jaringan Produksi:** **BNB Smart Chain Mainnet (`Chain ID: 56`)**
* **Aset yang Didukung:** `BNB` (native), `FDUSD`, `USDT`, dan **`ppUSDT`** (Aave-backed yield share)
* **Alamat Kontrak Deterministik (BNB Chain `56`):**
  * `PoolVault`: `0x0Eb42804BF897662aF851370eaeAdcDBEC1b97ed`
  * `Entrypoint`: `0xca1e072236D231130059eeA6Bfceb7F4e9a1F0C3`
  * `Keystore`: `0x6E463391c79b7e1A88eF26E0B023f9A6C9938a71`
  * `ASPRegistry`: `0x259C0BEa1d783c202509BD3b2688d23b8AEf58B0`
  * `AccessRouter`: `0x40a6bC296D87f71Ab31Ca3Bfb50513441fBD5160`
  * `PrivacyPoolRelay`: `0x01a8Fa4dbb60187aD8d3c3d08E7Fb8C14198A461`
  * `RelaySwaps`: `0xd0395c08DD8eA7671a7A65bDca8E473e8E8260a8`

> **Catatan Strategis Hari ke-1 (Mainnet 56 vs Testnet):**  
> Track Privacy Pools memperbolehkan demo di **BNB Chain Mainnet atau Testnet**. Karena deployment resmi 0xbow di BNB Chain berjalan di **Mainnet (`56`)** (sementara testnet default SDK adalah Sepolia), lakukan langkah berikut pada Hari 1:
> 1. Cek langsung di [Telegram Privacy Pools](https://t.me/privacypoolspublic) apakah tersedia endpoint/alamat BSC Testnet resmi untuk peserta hackathon.
> 2. Selama pengembangan lokal, gunakan **fork BNB Mainnet (Anvil/Foundry)** atau testnet yang didukung SDK; lalu untuk demo final, siapkan transaksi **nilai mikro** (misal `$1–$5 USDT / BNB`) di **BNB Chain Mainnet (`56`)** agar juri melihat transaksi live asli di `bscscan.com`!

### 6.2 Arsitektur Sistem

```mermaid
flowchart LR
    P["Patron Browser Wallet"]
    R["Recipient Browser Wallet"]
    FE["StillWell Next.js App + @privacy-pools-v2/sdk"]
    ZK["Client-Side Groth16 Prover (/circuits)"]
    ASP["0xbow ASP Service (Compliance Screening)"]
    RL["PrivacyPoolRelay & RelaySwaps"]
    PV["PoolVault & Entrypoint (BNB Chain 56)"]
    AAVE["ppUSDT Yield Share (Aave-backed)"]

    P -->|"Deposit BNB/FDUSD/USDT"| FE
    FE -->|"Generate ZK Proofs Locally"| ZK
    FE -->|"Check Approved Set Root"| ASP
    FE -->|"Deposit / Internal Transfer"| PV
    PV <-->|"Shielded Yield Accrual"| AAVE
    FE -->|"Private Swap / Relayed Claim"| RL
    RL --> PV
    RL -->|"Clean Funds to Fresh Wallet (0 BNB)"| R
```

### 6.3 Tech Stack
* **Frontend Framework:** Next.js (App Router) + TypeScript + Tailwind CSS + `shadcn/ui` + `motion`
* **Web3 Layer:** `wagmi` + `viem` (dikonfigurasi ke BNB Chain `56` + opsi switch testnet/fork)
* **Privacy SDK:** `@privacy-pools-v2/sdk` *(verifikasi nama paket npm / workspace terkini di [`0xbow-io/privacy-pools-v2-monorepo`](https://github.com/0xbow-io/privacy-pools-v2-monorepo) pada Hari 1)*
  * Core primitives: `PoolSessionBuilder`, `PoolSession`, `FetchCircuitArtifacts("/circuits")`, `deposit`, `discoverNotes`, `exportAccount`, `transfer`, `swap`, `withdraw` (direct & relayed).
* **Smart Contracts (Opsional — Tipis):** `contracts/` (Foundry) hanya jika ingin menambahkan `StillWellCampaignRegistry.sol` untuk menyimpan daftar kampanye on-chain secara ringan tanpa memodifikasi kontrak inti Privacy Pools v2.

---

## 7. Spesifikasi Antarmuka & Pengalaman Pengguna (UI/UX)

### 7.1 Arah Estetika StillWell (*Warm Editorial Patronage & Calm Privacy*)
Sengaja dibuat kontras penuh dengan **SlipSeal** (putih dingin + emerald) dan lautan dApp Web3 gelap/neon:
* **Konsep Visual:** **Warm Paper (`#FAF8F5`) + Espresso Charcoal (`#1C1917`) + Terracotta (`#C2410C`)** — terasa hangat, humanis, editorial, dan terpercaya untuk platform *open-source grants & public goods*.
* **Token Warna Utama (60-30-10):**
  * **Canvas Background:** `#FAF8F5` (*Warm Paper*)
  * **Card / Panel Surface:** `#FFFFFF` dengan border tipis 1px `#E7E5E4` (*Stone-200*)
  * **Muted / Secondary Surface:** `#F3EFEA` (*Soft Linen*)
  * **Text Primary & Secondary Button Ink:** `#1C1917` (*Espresso Charcoal*)
  * **Text Secondary / Muted:** `#57534E` & `#78716C` (*Stone-600/500*)
  * **Primary Brand Accent (Terracotta):** `#C2410C` *(hover `#9A3412`, soft tint `rgba(194, 65, 12, 0.10)`)* — tombol aksi utama (*Support Privately*, *Route Yield*), highlight aktif, dan ikon logo.
  * **Semantic Status:**
    * `ASP Verified Clean / Active`: `#15803D` (*Forest-700*, tint `rgba(21, 128, 61, 0.10)`)
    * `Generating ZK Proof / Pending ASP`: `#0369A1` (*Sky-700*, tint `rgba(3, 105, 161, 0.08)`)
    * `Leakage Warning (Timing / Amount)`: `#B45309` (*Amber-700*)
    * `Error / Address Reuse Risk`: `#BE123C` (*Rose-700*)
* **Tipografi:** `Plus Jakarta Sans` / `Inter` (atau opsional `Instrument Serif` tipis khusus display headline agar nuansa editorial makin kuat) + `JetBrains Mono` (`tabular-nums`) untuk saldo, estimasi yield `ppUSDT`, ASP root hash, dan proof status.
* **Kejelasan Status ZK & ASP (Kunci Skor UX 20%):**
  * Setiap aksi privat menampilkan **3-stage progress pill**: `1. Generating Groth16 Proof (Local)` → `2. Checking ASP Approved Root` → `3. Confirmed on BNB Chain`.
  * Tidak ada istilah kriptografi mentah yang membingungkan user biasa—istilah seperti *Nullifier*, *Commitment*, dan *ASP Root* tetap tersedia di dalam laci expandable **"Technical Proof Details"** khusus untuk juri.

### 7.2 Peta 4 Halaman Utama
1. **`/` — Explore & Live Privacy Promise:**
   * Hero: *"Fund public goods quietly. Keep your principal earning."*
   * Interactive comparison strip: *Public Donation (Wallet Doxxed)* vs *StillWell Shielded Patronage (Private + ASP Clean)*.
   * Grid kampanye aktif dengan tag kategori (`Open Source`, `Security`, `Research`, `Public Goods`) dan tombol **Support Privately**.
2. **`/campaign/[slug]` — Campaign Detail & Dual Patronage Box:**
   * Kisah proyek, penerima, serta badge **ASP Clean-Funds Enabled**.
   * Panel aksi kanan dengan 2 tab:
     * **Direct Gift:** Pilih aset (`USDT` / `FDUSD` / `BNB` via `RelaySwaps`) + pilih **Standard Privacy Tier (`$5` / `$25` / `$100`)** + tombol **Send Privately**.
     * **No-Loss Yield (`ppUSDT`):** Simulasi & aksi parkir modal di `ppUSDT` untuk mengalirkan hasil yield ke kampanye tanpa mengurangi pokok.
3. **`/patron` — My Shielded Well (Donor Dashboard):**
   * Ringkasan saldo shielded (`USDT`, `BNB`, `FDUSD`, dan **`ppUSDT` Yield Position**).
   * Daftar Note aktif beserta status ASP (`Pending ASP` / `ASP Active`) dan tombol **Export Encrypted Backup**.
   * Aksi cepat: **Deposit / Shield**, **Private Swap (`RelaySwaps`)**, **Route Yield to Campaign**, dan **Withdraw Principal**.
4. **`/recipient` — Clean-Funds Desk & Privacy Leakage Guard:**
   * Form **Create Campaign** + status dana masuk yang berstatus **ASP Approved**.
   * Form **Relayed Withdrawal (`PrivacyPoolRelay`)** ke alamat baru + widget **Privacy Leakage Guard** (skor privasi berdasarkan denominasi, jeda waktu, dan penggunaan fresh address).

---

## 8. Struktur Folder Proyek

```text
StillWell/
├── PRD.md                            # Dokumen persyaratan produk lengkap ini
├── README.md                         # Panduan quickstart, arsitektur, & demo
├── .gitignore                        # Aturan ignore standar Node/Next/Foundry
├── docs/
│   └── PRIVACY_DESIGN.md             # Write-up khusus kriteria Privacy Design (15%)
├── design-references/                # Logo, palet, dan referensi visual UI
├── contracts/                        # (Opsional) Registry kampanye ringan & script fork BSC
└── frontend/                         # Aplikasi Next.js App Router + @privacy-pools-v2/sdk
    ├── public/
    │   └── circuits/                 # Groth16 circuit artifacts untuk FetchCircuitArtifacts
    └── src/
        ├── app/
        │   ├── page.tsx              # / — Explore campaigns & privacy comparison
        │   ├── campaign/[slug]/      # /campaign/[slug] — Direct Gift & No-Loss Yield box
        │   ├── patron/               # /patron — Shielded vault, ppUSDT yield, swaps, backup
        │   └── recipient/            # /recipient — Campaign creator, ASP status, relayed claim
        ├── components/               # UI components, ZK proof stepper, Leakage Guard
        ├── hooks/                    # usePoolSession, useNotes, useRelayedWithdrawal
        └── lib/                      # BNB Chain 56 config, SDK builder, campaign store
```

---

## 9. Roadmap Eksekusi 24 Hari (22 Des 2026 – 15 Jan 2027)

| Fase | Rentang Tanggal | Target Utama |
| :--- | :--- | :--- |
| **Fase 1: Verifikasi SDK v2 & Lingkungan BNB** | 22–25 Des 2026 | Cek repo `0xbow-io/privacy-pools-v2-monorepo`, pasang `@privacy-pools-v2/sdk`, unduh/serve `/circuits`, tes `PoolSessionBuilder` + `deposit` + `discoverNotes` di fork/testnet/micro-mainnet. Konfirmasi opsi BSC Testnet di Telegram Privacy Pools. |
| **Fase 2: Core Privacy Flows (`deposit`, `ppUSDT`, `transfer`, `swap`, `relay`)** | 26 Des – 2 Jan 2027 | Selesaikan hooks Next.js untuk seluruh alur inti v2: Shield → `ppUSDT` yield tracking → `RelaySwaps` → Internal Transfer → Relayed Withdrawal (`PrivacyPoolRelay`) + Backup/Export Note lokal. |
| **Fase 3: UI/UX Polish & Leakage Guard** | 3–9 Jan 2027 | Bangun 4 halaman UI bersih (Solid White + Charcoal + Teal/Emerald), ZK Proof Stepper, Technical Proof Drawer untuk juri, dan Privacy Leakage Guard interaktif. |
| **Fase 4: E2E QA di BNB Chain & Write-up Privasi** | 10–12 Jan 2027 | Uji end-to-end penuh dari browser baru (Wallet Patron → Wallet Recipient baru), catat tx hash bukti di BscScan, lengkapi `README.md` & `docs/PRIVACY_DESIGN.md`. |
| **Fase 5: Video Demo (≤ 3 Menit), X Post & Submit** | 13–15 Jan 2027 | Rekam video demo maksimal 3 menit (menampilkan bukti transaksi live + ASP + `ppUSDT` + relayed claim), terbitkan X post, dan submit ke HackQuest sebelum **15 Jan 2027 23:59 UTC**. |

---

## 10. Daftar Referensi & Tautan Resmi

* **Halaman Hackathon:** [BNB Privacy Hackathon (HackQuest)](https://www.hackquest.io/hackathons/BNB-Privacy-Hackathon)
* **Privacy Pools Quickstart:** [docs.privacypools.com/introduction/quickstart](https://docs.privacypools.com/introduction/quickstart)
* **TypeScript SDK Docs:** [docs.privacypools.com/sdk](https://docs.privacypools.com/sdk)
* **BNB Chain Deployment & Addresses:** [docs.privacypools.com/deployments/bnb](https://docs.privacypools.com/deployments/bnb)
* **Monorepo & Circuits (GitHub):** [github.com/0xbow-io/privacy-pools-v2-monorepo](https://github.com/0xbow-io/privacy-pools-v2-monorepo)
* **Support Telegram Privacy Pools:** [t.me/privacypoolspublic](https://t.me/privacypoolspublic)
* **Komunitas BNB Chain:** [BNB Hack Telegram](https://t.me/+MhiOLT0YUnlmNWFk) | [BNB Chain Discord](https://discord.gg/bnbchain)
