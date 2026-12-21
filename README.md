# StillWell

> **Shielded Patronage & No-Loss Private Grants on BNB Chain**  
> Built for **BNB Privacy Hackathon** — Track **Privacy Pools: Private Payments, Swaps, and Yield**

## Ringkasan
**StillWell** memungkinkan donatur (*Patrons*) mendanai proyek open-source, penelitian, dan public goods di BNB Chain secara privat melalui **0xbow Privacy Pools v2 SDK**—baik lewat donasi langsung tersembunyi (*Direct Shielded Gift* / `RelaySwaps`) maupun *No-Loss Yield Patronage* (`ppUSDT`), sementara penerima mendapatkan **dana bersih terverifikasi ASP** dan dapat menariknya ke wallet baru via **`PrivacyPoolRelay`**.

## Dokumen Proyek
* **[PRD.md](./PRD.md)** — Product Requirements Document (PRD) lengkap berisi peta kompetitor, strategi rubrik penilaian berbobot (30/25/20/15/10), ruang lingkup MVP, desain privasi & mitigasi kebocoran, alamat kontrak BNB Chain `56`, spesifikasi 4 halaman UI, dan roadmap 24 hari.
* **[docs/PRIVACY_DESIGN.md](./docs/PRIVACY_DESIGN.md)** — Template dokumentasi khusus untuk kriteria *Privacy Design (15%)* (apa yang privat, apa yang bisa bocor, dan mitigasinya).

## Struktur Folder
```text
StillWell/
├── PRD.md
├── README.md
├── docs/                  # Dokumentasi arsitektur privasi & QA
├── design-references/     # Referensi logo & UI StillWell
├── contracts/             # (Opsional) Registry kampanye ringan / script fork BSC
└── frontend/              # Next.js App Router + TypeScript + @privacy-pools-v2/sdk
```

## Cara Memulai di Percakapan Proyek Baru
1. Buka folder **`d:\Projects\StillWell`** sebagai **Active Workspace**.
2. Kirim prompt: *"Baca PRD.md, mari mulai Fase 1 dengan verifikasi paket SDK Privacy Pools v2, circuit artifacts, dan inisialisasi proyek Next.js di folder `frontend/`."*
