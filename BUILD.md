# BUILD — PerpGuard (Solana Perps Risk Dashboard)

**Koordinator build:** subagent f5407b22 · **Tanggal:** Kamis 3 Des 2026, ~19:15–20:15 WIB
**Deadline submit:** Rabu 9 Des 2026 04:00 WIB · **Status: MVP JALAN, terverifikasi live.**
**Repo GitHub:** BELUM dibuat (Septian yang bikin — lihat SUBMIT-CHECKLIST.md). **Submit:** BELUM dilakukan.

## Prinsip yang dipakai (garis merah Septian, 3 Des 19:15 WIB)

> "yang penting nanti ini kita bikin bisa dipake beneran."

Satu alur inti jalan end-to-end dengan data live on-chain; tanpa mock di jalur data utama;
venue yang tidak bisa diverifikasi live dipotong atau ditampilkan jujur sebagai "belum termuat".

---

## Yang jalan (terverifikasi)

### App
- Next.js 16 (App Router) + TypeScript + Tailwind v4, di `app/`.
- `npm run build` lolos **0 error** (terakhir: 3 Des ~20:10 WIB).
- `npm run dev` (port 3100) dan `npm run start` (production build, port 3101) sama-sama jalan;
  landing + `/api/positions` terverifikasi di keduanya.
- Mobile-first responsive + desktop rapi. Bahasa UI: Indonesia.

### Alur inti (paste address → posisi live → health → alert → de-risk)
1. Tempel address (default terisi wallet Septian — lihat bawah) → posisi live muncul ±2–6 detik.
2. Tabel posisi lintas venue, default urut paling berbahaya; Health Score 0–100 + jarak
   likuidasi dalam % DAN $; status Sehat/Waspada/Kritis.
3. Funding/borrow bleed meter ($/hari + total) + proyeksi drift likuidasi.
4. Pre-trade risk calculator (client-side).
5. De-risk checklist per posisi kritis (tambah collateral / kurangi 50% / pasang stop, dengan angka
   sebelum–sesudah, label "estimasi") + deep-link "Buka di Velocity/Jupiter".
6. Heatmap likuidasi PERSONAL (cluster liq price posisi wallet sendiri, ±1/2/5/10%) — jujur
   dilabeli bukan data pasar global.
7. Alert in-app (jarak <10% kuning, <5% merah) + notifikasi browser opsional.
8. Halaman "How it's calculated" (tooltip/section rumus + asumsi + label estimasi).
9. Demo mode "Try demo portfolio" (3 posisi seed: 1 sehat, 1 kritis, 1 waspada) — jelas
   dilabeli "DEMO — data contoh", TIDAK PERNAH tercampur ke jalur live.
10. Error state jujur ("data venue X belum termuat") + empty state benar untuk wallet kosong.

### Venue live (2)
| Venue | Jalur data | Status verifikasi |
|---|---|---|
| **Velocity** (penerus Drift) | `@velocity-exchange/sdk` 0.26.0 (IDL v2.169.0), program `vELoC1audYbSYVRXn1vPaV8Axoa9oU6BYmNGZZBDZ1P` | ✅ Live, terverifikasi (lihat bawah) |
| **Jupiter Perps** | REST `perps-api.jup.ag/v1/positions` (+ `/v1/pool-info`, `/v1/jlp-info`) | ✅ Live, terverifikasi (lihat bawah) |
| Harga live | Jupiter Price API v3 (`api.jup.ag/price/v3`) | ✅ 200, SOL $63,01–63,45 pada 3 Des |

---

## Verifikasi live (angka + address + waktu)

Semua dicek Kamis 3 Des 2026 ~19:30–20:10 WIB (slot ~476.968.000–476.970.000).

### 1. Velocity — wallet `H6vnSMKRdy3rzE4ogpCnyd685ovxXUNfdRyxG93gJA4Z`
- Posisi: **SOL-PERP short −8,64 SOL**, entry **$71,61**, mark (oracle Velocity) **$63,26**,
  liq price (SDK `liquidationPrice`) **$95,16**, leverage **2,62x**, health akun (SDK `getHealth`) **74**,
  unrealized PnL **+$80,07**, jarak likuidasi **50,3%**, bleed funding **$27,71/hari**
  (funding −0,2112%/jam — short membayar saat funding negatif).
- **Cross-check harga:** oracle Velocity $63,26 vs Jupiter Price v3 $63,05 pada menit yang sama
  (selisih ~0,3% — wajar, dua sumber live berbeda). Slot oracle 4 slot di belakang slot terbaru (live).
- **Cross-check PnL:** short dari $71,61 ke $63,26 ⇒ (71,61−63,26)×8,64 ≈ +$72,1 harga + funding ≈ +$80,1
  (angka SDK) — konsisten.
- **Cross-check liq:** short entry $71,61, collateral $261, free collateral ~$192 ⇒ liq jauh di atas
  entry ($95,16) — konsisten dengan health 74.
- Diuji lewat app (`/api/positions`, dev DAN production build): hasil identik dengan probe SDK langsung.
- Wallet ini ditemukan dengan scan 750 akun Velocity on-chain (57 di antaranya berposisi terbuka;
  daftar di `research/scratch/velocity-positioned-wallets.json`).

### 2. Jupiter Perps — wallet `CHq7sweZ5nvSsbAi43CaSd55zdoWwbZ77QFiHvTtSnVv`
- Posisi 1: **SOL-PERP long 1.666,9 SOL**, entry **$109,65**, mark **$63,40**, liq (dari API) **$57,73**,
  lev 2,09x, PnL **−$77.315,72**, jarak **8,9%** → health 64 (Waspada).
- Posisi 2: **SOL-PERP short 1.548,4 SOL**, entry **$63,41**, liq (dari API) **$65,09**, lev 34,27x,
  PnL −$103,62, jarak **2,7%** → health 35 (Kritis, memicu alert merah).
- **Cross-check:** semua angka (liq/entry/mark/leverage/PnL) diambil LANGSUNG dari respons
  `perps-api.jup.ag/v1/positions` — otoritatif dari API, bukan dari rumus kami. Skema respons
  terverifikasi lengkap (field: `liquidationPrice`, `entryPrice`, `markPrice`, `leverage`,
  `collateralUsd` raw /1e6, `pnlAfterFeesUsd`, `borrowFeesUsd`, `side`, `size` = notional USD,
  `createdTime`, `positionPubkey`).
- Catatan: posisi bersifat fluktuatif — wallet `8C8FnVHShxLQTWarvb694S1K3TqYtXwV8waeUB8HKRVP`
  (long SOL 49x, sempat terverifikasi 19:07 WIB) sudah menutup posisinya pada 19:35 WIB
  (API mengembalikan `count: 0`, dikonfirmasi langsung). Itu BUKAN bug — pasar bergerak.
- Cross-check vs UI jup.ag: BELUM dilakukan via browser (butuh agen browser) — angka berasal dari
  API resmi Jupiter yang sama dengan yang dipakai UI-nya; dicatat sebagai langkah berikut.

### 3. Wallet Septian (default + empty state) — `EJPzmdVUJMm46b2wvqLJcqn8foCLqsUjd4VyphaSs8ia`
- Terverifikasi: Velocity → "belum pernah membuka akun Velocity"; Jupiter → "tidak ada posisi terbuka".
- App menampilkan **empty state yang benar** (bukan angka palsu), dengan ajakan coba demo portfolio.
- Saldo 890.880 lamports (~$0,06) — sesuai info parent 3 Des 19:13 WIB.
- Wallet ini adalah alamat default yang sudah terisi di kolom paste-address.

### 4. Kasus lain yang diuji
- Wallet tanpa posisi di kedua venue → empty state benar (di atas).
- Address tidak valid (`notawallet`) → API 400 `{"error":"invalid Solana wallet address"}`.
- Demo mode → 3 posisi seed tampil dengan label DEMO, health 87 (sehat) / 17 (kritis) / 53 (waspada),
  alert merah muncul untuk posisi kritis.
- Polling: dashboard me-refresh tiap ~4 detik; timestamp fetch ditampilkan ("data diperbarui X dtk lalu").

---

## Temuan besar selama build (mengubah DESIGN — dicatat jujur)

### A. Drift program lama MATI — diganti Velocity (keputusan terbesar)
- Program Drift `dRiftyHA39MWEi3m9aunc5MzRF1JYuBsbn6VPcn33UH` **di-pause sejak 1 Apr 2026**
  (eksploitasi ~$295 jt) dan menolak semua instruksi sejak upgrade 29 Jun 2026.
- Bukti on-chain (3 Des): akun oracle SOL Drift (`3m6i4RFWEDw2Ft4tFHPJtYgmpPe21k56M3FHeWYrgGBz`)
  terakhir update **1 Apr 2026** (timestamp 1.775.068.308, slot 410.366.404 vs slot saat ini ~476,9 jt) —
  harga SOL yang dibaca SDK adalah **$83,94 (harga April)**, bukan $63,4 live. Health/liq dari data ini
  adalah angka basi yang menyesatkan.
- `@drift-labs/sdk` 2.163.0-beta.13 **tidak bisa decode** akun market program lama (union decode gagal);
  2.156.0 (stable) bisa decode tapi nilainya basi seperti di atas — jadi keduanya tidak dipakai.
- **Pengganti: Velocity** — fork Drift v2 (SDK v2.163.0-beta.0), program baru
  `vELoC1audYbSYVRXn1vPaV8Axoa9oU6BYmNGZZBDZ1P`, settlement USDT, live sejak 29 Sep 2026,
  sempa pause 25 Nov 2026 (insiden insurance fund) dan lanjut 26 Nov untuk akun existing
  (akun/deposit baru masih dibatasi — tidak berpengaruh ke dashboard read-only).
- **Konsekuensi:** `@drift-labs/sdk` di-uninstall dari app. Di UI, Drift lama disebut eksplisit sebagai
  "tidak dipakai — program di-pause sejak 1 Apr 2026, oracle beku". Desain venue di DESIGN.md
  ("Drift dulu") sudah tidak berlaku; yang berlaku: **Velocity dulu, Jupiter kedua**.

### B. `@velocity-exchange/sdk@0.27.0` korup — pakai 0.26.0
- Tarball 0.27.0 di npm berisi 871 file kosong (package.json, README, `velocity.json` IDL, sebagian
  besar file `math/*`). Tidak bisa dipakai sama sekali. **0.26.0 utuh** (IDL v2.169.0, 838 KB) dan
  decode on-chain dengan bersih. Jangan upgrade ke 0.27.0.
- Dua jebakan integrasi (sudah diatasi, didokumentasi di kode):
  1. Package `module` field menunjuk browser build → `VelocityClient` melempar
     "AnchorProvider is not supported in the browser build" bahkan di route handler. Solusi: require
     eksplisit `@velocity-exchange/sdk/lib/node/index.js` via `createRequire`.
  2. SDK menarik modul native (yellowstone-grpc napi, helius-laserstream) yang tidak bisa di-bundle
     Turbopack. Solusi: `serverExternalPackages: ['@velocity-exchange/sdk', '@solana/web3.js']`
     di `next.config.ts`.

### C. RPC publik: PublicNode membatasi `getProgramAccounts`
- `solana-rpc.publicnode.com` mengembalikan 403 "Indexed requests require a personal token" untuk
  `getProgramAccounts` (dipakai `getUserAccountsForAuthority`). Fallback RPC tidak bisa dipakai untuk
  jalur itu. Yang dipakai: `api.mainnet-beta.solana.com` utama + retry/backoff; saat 429 tampilkan
  state stale, jangan angka basi. Helius/OrbitFlare gratis belum diklaim (langkah berikut).

### D. Skema Jupiter Perps — gap di apis.md §3.1 DITUTUP
- Sumber wallet aktif: `/v1/top-traders?marketMint=SOL&year=2026&week=current` (endpoint ini ada di
  OpenAPI docs meski apis.md mencatat `/v1/leaderboard` 404 — path yang benar adalah `/v1/top-traders`).
- Market Jupiter Perps: hanya SOL / ETH / WBTC (terverifikasi dari enum error API + `/v1/jlp-info`).
  Mint: SOL `So111…11112`, ETH `7vfCXTUXx5WJV5JADk17DUJ4ksgau7utNKj4b963voxs`,
  WBTC `3NZ9JMVBmGAqocybic2c7LQCJScmgsAZ6vQqTDzcqmJh`.
- **JLP vs Beta:** respons `/v1/positions` TIDAK membawa field pembeda market-type. Karena harga
  likuidasi diambil langsung dari API (otoritatif per posisi), ini tidak memengaruhi angka yang
  ditampilkan; rulebook dilabeli "Jupiter JLP" dengan catatan di "How it's calculated". Jika nanti
  ditemukan cara membedakan Beta (mis. via `/v1/pool-info` per mint), label diperbaiki.

---

## Yang belum jalan / dipotong (dengan alasan)

| # | Item | Alasan |
|---|---|---|
| 1 | **Phoenix Perps** | Rise SDK 0.12.1 terpasang lalu di-uninstall. `exchange.ready()` + `getMarkets` jalan (market NET dkk. aktif), tapi TIDAK ditemukan satu pun trader dengan posisi terbuka yang bisa diverifikasi (probe `getUserPositions` ke ~12 kandidat dari tx terbaru: kosong/error). Phoenix masih private beta; tanpa wallet berposisi yang terverifikasi, venue ini dipotong sesuai garis merah (jangan tampilkan angka yang tidak terverifikasi). |
| 2 | **Cross-check vs UI velocity.exchange / jup.ag** | Butuh agen browser (subagent ini tidak bisa). Angka Velocity sudah cross-check vs Jupiter Price v3 (selisih ~0,3%); angka Jupiter berasal dari API resmi yang sama dengan UI-nya. |
| 3 | **Shareable risk snapshot link / multi-wallet watchlist** | Nice-to-have; dipotong demi alur inti (DESIGN.md). |
| 4 | **Alert Telegram/Discord** | Out of scope (DESIGN.md). Alert browser in-app sudah ada. |
| 5 | **Solana Playground / deploy live (Vercel)** | Belum di-deploy. App siap deploy (`vercel.json` + README berisi langkah); deploy butuh keputusan + akun tim (langkah berikut). |
| 6 | **Repo GitHub + submit** | SENGAJA tidak dilakukan — Septian yang bikin repo; submit pakai akunnya (SUBMIT-CHECKLIST.md). |
| 7 | **Pyth Hermes** | Tetap tidak dipakai (401 terverifikasi). Harga dari Jupiter Price v3; oracle Velocity dari SDK. |
| 8 | **Video demo** | Belum dibuat — rencana di DEMO-PLAN.md; dibuat setelah app final. |

---

## Struktur file (yang jadi)

```
~/workspace/solana-perps-hackathon/
  RESEARCH.md  research/apis.md  DESIGN.md  BUILD.md  DEMO-PLAN.md  README.md  LICENSE
  SUBMIT-CHECKLIST.md
  research/scratch/            (probe scripts, velocity-positioned-wallets.json, drift156)
  app/                         (Next.js — ini yang di-deploy / di-push ke GitHub)
    package.json               (next 16, react 19, @solana/web3.js 1.98, @velocity-exchange/sdk 0.26.0)
    next.config.ts             (serverExternalPackages untuk Velocity SDK)
    app/page.tsx               (landing: wedge 1 kalimat + dashboard)
    app/layout.tsx
    app/api/positions/route.ts (GET ?wallet= — Jupiter + Velocity + harga, cache 5 dtk)
    lib/types.ts lib/risk.ts lib/prices.ts lib/jupiter.ts lib/velocity.ts lib/demo.ts
    components/Dashboard.tsx   (tabel, health, bleed, kalkulator, heatmap, checklist, alert, how-calc)
    public/
```

## Cara menjalankan (lokal)
```bash
cd ~/workspace/solana-perps-hackathon/app
npm install
npm run dev      # http://localhost:3100
npm run build && npm start   # production
```
Tidak butuh API key, akun, atau env var apa pun. Deploy: `vercel` (lihat README.md) atau
`npm run build` di host Node mana pun.

## Langkah berikut (untuk parent / Septian)
1. **Septian bikin repo GitHub publik kosong** → tim push `app/` (+ docs) → kabari saat siap.
2. **Cross-check UI venue via browser** (velocity.exchange + jup.ag) untuk 1 posisi Velocity
   (`H6vnSMKR…`) dan 1 posisi Jupiter (`CHq7sweZ…`) — bandingkan liq price + health/PnL.
3. **Deploy live demo** (Vercel — butuh akun; atau Railway/Netlify). Live demo menaikkan peluang menang.
4. **Video demo 60–90 dtk** sesuai DEMO-PLAN.md (setelah deploy, pakai demo mode + 1 wallet live).
5. Opsional: klaim RPC gratis Helius (1 bln) / OrbitFlare (1 mgg) untuk ketahanan rate-limit saat demo juri.
6. Opsional (bila ada waktu sblm 8 Des): Phoenix — cari 1 trader berposisi via komunitas/discord Phoenix,
   lalu integrasikan lewat Rise SDK (jalurnya sudah dipetakan: `positionsClient.getUserPositions`).

## Fix 2026-12-03 — API 500 di Vercel (ERR_REQUIRE_ESM)
- Gejala: homepage 200, `GET /api/positions` 500 di Vercel (lokal jalan). Log runtime:
  `Failed to load external module @solana/web3.js: ERR_REQUIRE_ESM: require() of ES Module
  .../rpc-websockets/node_modules/uuid/dist-node/index.js`.
- Akar: rpc-websockets 9.3.9 butuh uuid ^14.0.0 (pure ESM, `type: module`); `require('uuid')`
  dari kode CJS-nya gagal di runtime serverless Vercel (Node < 22.12). Konsumen uuid di tree
  hanya pakai `v1()` (rpc-websockets) dan `v4()` (jayson, Velocity SDK) — keduanya ada di 8.3.2.
- Perbaikan (package.json): `"overrides": {"uuid": "8.3.2"}` (CJS) + `"engines": {"node": "22.x"}`.
  Lockfile: entri nested `rpc-websockets/node_modules/uuid@14.0.3` dihapus manual + `npm install`
  (npm menolak menerapkan override pada install biasa; backup lockfile lama di
  `../package-lock.json.bak`). Hasil: uuid hanya 8.3.2 di seluruh tree; versi lain tidak berubah
  (web3.js 1.98.0, velocity SDK 0.26.0 — 0.27.0 korup, jangan naik).
- Verifikasi lokal: `npm run build` 0 error; `next start` + curl: H6vn… 200 (SOL-PERP short,
  liq $95.17, health 73), EJPz… (Septian) 200 + empty, homepage 200.
- Redeploy Vercel dari repo-stage; verifikasi live wajib sebelum submit.

## Investigasi SPCX / Jupiter Beta (GUM) — 3 Des ~20:20 WIB (koordinator fix #2)
**Temuan:** posisi SPCX (GUM Isolated) TIDAK tersedia di API publik Jupiter mana pun yang terverifikasi.
- `perps-api.jup.ag/v1/positions` DAN `/v2/positions` (wallet CHq7, dicek live): hanya 2 posisi JLP (SOL long + short). v2 field-nya lebih kaya (asset, sizeUsd, valueUsd, pnlBeforeFees) tapi tetap tanpa Beta.
- Semua path tebakan di perps-api = "Invalid path": /v1/beta/positions, /v2/beta/positions, /v1/gum/positions, /v1/positions/beta, /v2/markets, /v1/beta/markets. Tidak ada openapi.json yang terekspos.
- `api.jup.ag/portfolio/v1/positions/<addr>` = 404; per docs butuh x-api-key dari portal.jup.ag (akun + key, tidak ada) dan statusnya Beta.
- Dokumen resmi (docs.jup.ag Technical Reference, "Beta Markets Execution Model"): Beta TIDAK pakai model JLP (keeper/custody). Order = 1 tx yang di-relay ke GUM (orderbook engine off-chain), fill di-push balik ke app. Harga likuidasi Beta adalah ESTIMASI app dari risk tier ("the trading engine's own checks prevail") — bukan nilai otoritatif on-chain/API.
- GUM diluncurkan 22 Sep 2026: 6 market (HYPE, ZEC, SPCX, SNDK, SKHYNIX, JUP), collateral USDC, funding per jam, oracle Chainlink, cap leverage SPCX 20x. Akses beta butuh staking 69 JUP.
- Jalur on-chain: posisi Beta tidak ada di program Jupiter Perps (JUP6LkbZ...); program GUM + layout akunnya tidak terdokumentasi publik. Jalur frontend: jup.ag adalah SPA code-split (Vite/Rolldown); endpoint GUM ada di chunk lazy-load — butuh reverse-engineering lebih dalam, hasil tidak pasti (endpoint bisa butuh auth/CORS).
**Keputusan:** fix BESAR — butuh RE endpoint privat GUM atau decode program GUM (estimasi 1–2 hari kerja, rapuh karena undocumented). Dihentikan di tahap investigasi sesuai brief; TIDAK ada perubahan kode/redeploy/push dari ronde ini.
**Rekomendasi:** submit tanpa SPCX + tambahkan catatan jujur di UI (teks saja, ~10 menit): Beta markets (GUM: SPCX, HYPE, ZEC, SNDK, SKHYNIX, JUP) belum didukung karena Jupiter belum menyediakan API publik untuk posisinya. Opsi masa depan: alihkan fetcher Jupiter ke /v2/positions (field lebih kaya) saat ada waktu — bukan kebutuhan submit.

## Catatan jujur Beta/GUM di UI — 3 Des ~20:25 WIB (koordinator fix #3)
**Keputusan Septian (20:23 WIB):** "Tambah catatan jujur di UI, terus submit".
**Penerapan:** satu baris statis di seksi "Status venue & sumber data" di `components/Dashboard.tsx`, sejajar dengan baris pengungkapan Drift: "Jupiter Beta (GUM) — Belum didukung — market Beta (SPCX, HYPE, ZEC, SNDK, SKHYNIX, JUP) tidak tampil: Jupiter belum menyediakan API publik untuk posisi di market tersebut". Satu penempatan saja (tidak di-spam). Tampil saat ada posisi (seksi itu hanya render bila positions.length > 0) — tepat saat gap ini relevan.
**Verifikasi:** `npm run build` 0 error; redeploy Vercel dari repo-stage; verifikasi live wajib sebelum submit.

## Race condition polling 4 dtk — 3 Des ~20:53 WIB (koordinator fix #4)
**Temuan (tim video, 3 Des ~20:39 WIB, terverifikasi nyata):** polling posisi tiap 4 dtk tidak membatalkan fetch in-flight wallet lama — setelah ganti address ke CHq7, layar sempat menampilkan data H6vn selama beberapa detik, lalu pulih sendiri di tick berikutnya. Berbahaya saat judging (juri ganti-ganti wallet sempat melihat data yang salah).
**Akar:** `components/Dashboard.tsx` — `load()` tanpa guard stale (respons lambat wallet A menimpa data wallet B) dan interval polling tanpa guard (fetch in-flight wallet lama tetap `setData` setelah wallet diganti; cleanup interval tidak membatalkan fetch yang sudah jalan).
**Perbaikan (minimal, hanya Dashboard.tsx):** dua guard, tanpa mengubah copy UI / perilaku lain —
- `loadSeq` (ref, id monotonik load manual): `load()` hanya menerapkan respons/error/loading jika seq-nya masih yang terbaru; `loadDemo()` menaikkan seq (membatalkan semua fetch live in-flight).
- `activeWallet` (ref, wallet yang sedang diminta/ditampilkan): tick polling hanya `setData` bila `j.wallet === activeWallet.current`; API meng-echo wallet yang diminta verbatim, jadi perbandingan ini andal.
**Verifikasi (headless Chrome via CDP, `/tmp/race-test.mjs`, server prod lokal):**
- Build `npm run build` 0 error.
- Skenario B (H6vn → CHq7 cepat): kode LAMA gagal — 42 sampel (~8,4 dtk) data H6vn muncul kembali setelah CHq7 tampil; kode BARU lolos — 0 sampel stale dari 131 sampel. Skenario C (CHq7 → wallet Septian kosong): LAMA gagal — 28 sampel tabel muncul kembali setelah empty state; BARU lolos — 0 sampel.
- Catatan: tombol "Cek Risiko" disabled saat loading, jadi race load-vs-load tidak bisa terjadi lewat UI — jalur nyata adalah fetch polling in-flight (skenario B/C).
**Deploy + push:** redeploy Vercel prod 3 Des ~21:12 WIB (deployment perp-guard-1kdc64a9g, alias https://perp-guard-eta.vercel.app, Ready ~32 dtk); push GitHub 3 Des ~21:17 WIB, commit c2843e82be9fda2f029350675fc71d3fe2870cc2 (10 file, tanpa demo.mp4). Verifikasi live: homepage 200, API H6vn/CHq7/Septian 200, demo.mp4 200; bundle JS live mengandung string Inggris baru. CATATAN: uji race via headless Chrome terhadap deployment live TIDAK bisa jalan — proxy shim 127.0.0.1:18080 hidup tapi CONNECT ke *.vercel.app menggantung (example.com lewat shim OK); race fix terverifikasi di server prod lokal pada kode yang identik (byte-identik dengan yang di-deploy).

## UI full Bahasa Inggris — 3 Des ~21:05 WIB (koordinator fix #4, gabung)
**Keputusan Septian (21:04–21:05 WIB):** "Ganti ke Bahasa Inggris" + "Iyaa semuanya harus bahasa inggris" — semua yang dilihat juri/pengguna harus Inggris. Digabung dengan race fix di atas dalam satu redeploy + satu push.
**Scope:** semua string UI terlihat pengguna → Inggris natural (bukan kata-per-kata kaku); istilah teknis (Health Score, liquidation, funding, collateral, stop-loss) tetap istilah Inggris umum; angka/format mata uang/layout TIDAK berubah; logika TIDAK berubah (fetch, kalkulasi, race fix utuh); video demo.mp4 TIDAK diubah (screenshot video dibuat ulang terpisah).
**File diubah:** `components/Dashboard.tsx` (semua label/tombol/alert/tabel/de-risk/bleed/heatmap/kalkulator/venue status/How it's calculated + `lang` tidak ada di sini), `app/page.tsx` (hero + badge + footer), `app/layout.tsx` (meta description + `<html lang="en">`), `lib/risk.ts` (statusLabel Healthy/Watch/Critical/Liquidatable, judul+detail de-risk, timeAgo just now/s ago/m ago), `lib/demo.ts` (bleedBasis + note "Demo — sample data"), `lib/jupiter.ts` + `lib/velocity.ts` + `app/api/positions/route.ts` (semua `note` venue yang tampil di UI), `README.md` (satu baris: **Demo video:** https://perp-guard-eta.vercel.app/demo.mp4 — sebelumnya "_(see DEMO-PLAN.md)_").
**Bonus fix (ditemukan saat cek visual, pola lama dari kode awal):** `$$` ganda di tiga tempat — JSX `Risk ${fmtUsd(...)}` (tanda `$` sebelum `{expr}` di JSX adalah teks literal, fmtUsd sudah membawa `$`) dan template literal `~$${fmtUsd(...)}` di `lib/risk.ts` (judul add-collateral + detail set-stop). Diperbaiki jadi `$` tunggal; dicek tidak ada pola ganda lain (`$` + fmtPrice benar karena fmtPrice tanpa `$`).
**Verifikasi (server prod lokal + headless Chrome CDP, `/tmp/visual-check.mjs`):**
- Build `npm run build` 0 error.
- Rendered text (demo + empty state) 100% Inggris — grep sumber + dump `document.body.innerText`: 0 string Indonesia tersisa.
- Screenshot desktop 1280px (hero, H6vn dashboard, de-risk, HowCalculated, demo, empty) + mobile 390px (hero, tabel): tidak ada teks terpotong/overflow akibat string Inggris yang lebih panjang; satu-satunya scroll horizontal adalah tabel posisi di mobile (by design, `overflow-x-auto`, sudah begitu sejak awal).
- Uji ganti wallet cepat (race test, `/tmp/race-test.mjs`, build Inggris): skenario B + C PASS, 0 sampel stale dari 125.
**Deploy + push:** redeploy Vercel prod 3 Des ~21:12 WIB (deployment perp-guard-1kdc64a9g, alias https://perp-guard-eta.vercel.app); push GitHub 3 Des ~21:17 WIB, commit c2843e82be9fda2f029350675fc71d3fe2870cc2 (satu push gabungan race fix + UI Inggris + README, 10 file, tanpa demo.mp4). Verifikasi live: homepage 200 + hero Inggris + 0 string Indonesia di HTML, API H6vn/CHq7/Septian 200, demo.mp4 200, bundle JS live mengandung 'Check Risk'/'liquidation distance'/'sample data'.
