# DESIGN — PerpGuard: Solana Perps Risk Dashboard
## Hackathon Solana "Perps and Prediction Markets" (submit tutup Rabu 9 Des 2026 04:00 WIB)

**Keputusan koordinator, Kamis 3 Des 2026 ~19:15 WIB.** Sumber: `RESEARCH.md` + `research/apis.md` (keduanya sudah dibaca koordinator).
**Nama kerja produk:** PerpGuard — "Know which of your Solana perps positions gets liquidated first."

## Wedge (dari RESEARCH.md)
Satu skor kesehatan untuk SEMUA posisi perps Solana-mu — bukan terminal trading baru, tapi penjaga yang bilang, dalam bahasa manusia, posisi mana yang akan kena likuidasi duluan, kapan, dan berapa biayanya — sebelum itu terjadi, di semua venue sekaligus.

## Stack
- Next.js (App Router) + TypeScript + Tailwind CSS. `npm run dev` jalan lokal; `npm run build` harus lolos.
- Data: `@drift-labs/sdk` (Drift), REST `perps-api.jup.ag` (Jupiter Perps), `@ellipsis-labs/rise` (Phoenix — FASE 2, stretch), `api.jup.ag/price/v3` (harga live).
- RPC: `https://api.mainnet-beta.solana.com` utama + `https://solana-rpc.publicnode.com` fallback. Hormati limit 100 req/10 dtk (40/metode). Batch via `getMultipleAccounts` / `BulkAccountLoader`. Polling 2–5 dtk, tampilkan timestamp fetch + state "stale/reconnecting" saat RPC gagal.
- Wallet: read-only. Paste address / .SOL, ATAU wallet-adapter read-only (tanpa signer). TIDAK ADA private key, TIDAK ADA transaksi, TIDAK ADA kustodi dana.
- Mobile-first responsive (Septian cuma punya HP) + desktop rapi (juri buka dari laptop).

## Urutan venue (sesuai apis.md — JANGAN dibalik)
1. **Drift dulu sampai tuntas** — posisi + health + liq price + funding + PnL, semua dari method SDK (`user.getPerpPosition`, `getHealth`, `liquidationPrice`, `getUnrealizedPnl`, `getLeverage`, `getFreeCollateral`). Jangan re-implement rumus kecuali cross-check. Sub-akun: iterasi subAccountId sampai `exists()` false. Mark price = oracle Drift.
2. **Jupiter Perps kedua** — REST `/v1/positions?walletAddress=` + `/v1/trades`. GAP: skema field posisi (likuidasi/funding) belum terverifikasi karena wallet contoh kosong — cari wallet aktif berposisi Jupiter, catat skema respons, baru klaim angka likuidasi/funding Jupiter di UI. Rumus likuidasi Jupiter: ambil dari respons API atau `@jup-ag/perpetuals-sdk` 0.1.4, JANGAN dari ingatan. Jupiter punya 2 rulebook (JLP vs Beta) — model terpisah, jangan disamakan.
3. **Phoenix ketiga (stretch)** — Rise SDK + Hawkeye `view_liquidation_price` untuk angka likuidasi otoritatif. Jangan tebak path REST. Kalau waktu mepet: potong Phoenix, demo jalan di 2 venue > setengah jalan di 3 venue.

## Harga
- Utama: **Jupiter Price v3** (`api.jup.ag/price/v3?ids=...`). 
- **Pyth Hermes JANGAN di critical path** — `v2/updates/price/latest` 401 saat diverifikasi. Boleh re-test, tapi jangan blokir build.
- Jangan pakai endpoint lama Jupiter (price v2, price.jup.ag/v6, quote-api/v6 — mati).

## MVP must-have (dari RESEARCH.md §(e) — semuanya harus ada di demo)
1. Paste address / demo mode read-only + tombol "Try demo portfolio" (portofolio contoh di-seed: 1 sehat, 1 kritis, 1 hampir kena likuidasi) — juri bisa menilai tanpa wallet.
2. Tabel posisi lintas venue (venue, market, side, size, entry, mark, liq price, leverage, collateral, PnL, funding rate) — default urut dari yang paling berbahaya. Label rulebook per posisi (Jupiter JLP/Beta, Drift, Phoenix).
3. Health Score 0–100 per posisi & per akun + jarak ke likuidasi dalam % DAN $ ("SOL −4,2% / −$3,10 → likuidasi"). Status Hijau/Kuning/Merah.
4. Funding/borrow bleed meter: biaya $/hari per posisi + total; proyeksi drift liq price ("jika harga diam, liq price menyentuh harga sekarang dalam ±N hari").
5. Pre-trade risk calculator (client-side): ekuitas, budget risiko %, jarak stop → ukuran maksimal, margin, skenario rugi di stop (termasuk fee + slippage).
6. De-risk checklist: untuk tiap posisi kritis, 3 aksi dengan angka sebelum/sesudah (tambah $X collateral → jarak jadi Y%; kurangi ukuran Z%; pasang stop di $P) + deep-link "Open in Jupiter/Drift/Phoenix" (eksekusi tetap di venue).
7. Liquidation heatmap PERSONAL: cluster harga likuidasi posisi wallet sendiri di sekitar mark price (±1/2/5/10%). Jujur: "berdasarkan posisi wallet ini", BUKAN klaim data pasar global.
8. Alerts in-app (+ browser notification opsional): jarak <10% kuning, <5% merah; "posisi baru masuk zona bahaya".
9. "How it's calculated": tooltip/section rumus per venue + label "estimated" untuk estimasi; error state jujur ("data Drift belum termuat"), bukan angka kosong.
10. Landing + submit story: wedge 1 kalimat, README + deskripsi submit yang memetakan kriteria juri ke fitur.

## Out of scope (JANGAN dibangun)
- Bounty PREDICT $1.000 (pm-AMM inti + traksi — tidak cocok, diputuskan di RESEARCH.md).
- Eksekusi dari dashboard (signing, tambah collateral, close) — deep-link saja.
- Chart trading, swap, order execution, AI agent, Telegram/Discord alerts, prediction markets, multi-wallet watchlist (nice-to-have, potong tanpa ragu).

## Verifikasi wajib sebelum dinyatakan selesai
- `npm run build` lolos (0 error).
- App jalan (`npm run dev`), load wallet NYATA yang punya posisi live (cari dari leaderboard publik Drift/Jupiter — catat address yang dipakai di BUILD.md) dan tampilkan angka yang cocok dengan UI venue aslinya (cross-check minimal 1 posisi Drift: liq price + health vs drift.trade).
- Wallet kosong + wallet tanpa posisi: tampilkan empty state yang benar, bukan angka palsu.
- Demo mode jalan tanpa wallet dan tanpa network wallet.
- Tulis `BUILD.md`: apa yang diverifikasi, address test yang dipakai, hasil cross-check, yang belum jalan + alasannya.
- Tulis `DEMO-PLAN.md`: rencana video demo 60–90 dtk (masalah → paste address/demo → dashboard → alert → de-risk checklist). Video dibuat belakangan, setelah app jalan.
- README.md + LICENSE (MIT). JANGAN buat repo GitHub, JANGAN submit ke hackathon.

## Struktur file
```
~/workspace/solana-perps-hackathon/
  RESEARCH.md  research/apis.md  DESIGN.md  README.md  LICENSE  BUILD.md  DEMO-PLAN.md
  app/            (Next.js App Router: page.tsx landing + dashboard)
  lib/            drift.ts  jupiter.ts  phoenix.ts (stretch)  prices.ts  health.ts  demo-data.ts
  components/     (PositionTable, HealthScore, BleedMeter, Calculator, Heatmap, Checklist, Alerts)
  public/
```

## Registrasi + wallet Septian (update 3 Des 19:13 WIB — dari Septian langsung)
- **SUDAH TERDAFTAR** di hackathon: login Gmail `hadiseptian249@gmail.com` + wallet Solana `EJPzmdVUJMm46b2wvqLJcqn8foCLqsUjd4VyphaSs8ia`. Submit nanti pakai akun ini; Septian yang pegang akunnya. JANGAN submit apa pun dulu — submit belakangan setelah app + repo + video siap.
- Wallet terverifikasi on-chain (3 Des ~19:15 WIB, RPC mainnet-beta): ada, saldo **890.880 lamports = 0,000890880 SOL** (~$0,06) — praktis kosong, hampir pasti TIDAK ada posisi perps terbuka. Pakai wallet ini sebagai **alamat default yang sudah terisi di kolom paste-address** (bukti: ini wallet pemilik, real). Karena kemungkinan kosong, wallet ini sekaligus jadi **test case empty state** yang jujur. **Demo mode dengan portofolio contoh yang di-seed TETAP jadi jalur demo utama untuk juri** (juri butuh melihat posisi sehat/kritis/hampir likuidasi tanpa wallet).

## GARIS MERAH — "BISA DIPAKE BENERAN" (penegasan Septian, 3 Des 19:15 WIB)
> "yang penting nanti ini kita bikin bisa dipake beneran."

Ini di atas segalanya. Dashboard harus produk yang **BENAR-BENAR bisa dipakai trader perps setiap hari** — bukan demo pajangan, bukan mock:
- **Data live on-chain di jalur utama, tanpa mock.** Posisi, harga, funding, likuidasi semuanya dari Drift/Jupiter/Phoenix + RPC live. Demo mode dengan portofolio seeded BOLEH ada (untuk juri tanpa wallet), tapi harus JELAS diberi label "Demo — data contoh", dan TIDAK BOLEH ada angka mock yang menyamar sebagai data live di jalur paste-address.
- **Satu alur inti harus jalan end-to-end:** tempel address wallet apa pun yang punya posisi → posisi live muncul → health score + jarak likuidasi benar → alert saat bahaya → aksi de-risk dengan angka. Kalau ada trade-off antara fitur banyak vs satu alur yang beneran jalan, **PILIH ALUR YANG JALAN — potong fitur tanpa ragu.**
- **Uji dengan wallet nyata berposisi** (bukan cuma wallet kosong + demo). Cross-check angka vs UI venue asli. Kalau satu venue tidak bisa diverifikasi live, JANGAN tampilkan angkanya — tampilkan state "belum termuat" yang jujur, atau potong venue itu.
- **Kriteria "bisa dipake harian":** trader buka tiap pagi, tempel address, dalam 30 detik tahu posisi mana paling bahaya + apa yang harus dilakukan. Kalau alur itu tidak mulus, produk belum selesai — fitur tambahan tidak menutupi.
- **Live demo deploy DIUTAMAKAN** (lihat SUBMIT-CHECKLIST.md): saat app jadi, tim putuskan cara deploy (Vercel/dsb) supaya juri bisa buka demo tanpa install. Minimal GitHub + video sudah cukup untuk submit, tapi live demo menaikkan peluang menang jauh.
- Deliverable nyambung ke submit — lihat `SUBMIT-CHECKLIST.md` (ditulis parent): repo GitHub-ready, rencana demo video, dan langkah submit yang butuh Septian (repo + login saat submit).

## PIVOT — Drift mati, diganti Velocity (temuan build, 3 Des ~20:00 WIB)
- Program Drift lama `dRiftyHA39...` **di-pause sejak 1 Apr 2026**; oracle SOL-nya beku di harga April ($83,94, bukan ~$63 live — dibuktikan dari raw bytes: timestamp 1 Apr 2026, slot 410 jt vs 477 jt). `@drift-labs/sdk` 2.163 tidak bisa decode akunnya. **Drift TIDAK dipakai di app.**
- Pengganti: **Velocity** (fork Drift v2), program `vELoC1audYbSYVRXn1vPaV8Axoa9oU6BYmNGZZBDZ1P`, SDK `@velocity-exchange/sdk` **0.26.0** (0.27.0 korup — 871 file kosong di npm, jangan upgrade). `@drift-labs/sdk` di-uninstall. UI menyebut Drift lama eksplisit sebagai "tidak dipakai".
- Urutan venue yang berlaku sekarang: **Velocity dulu, Jupiter kedua, Phoenix DIPOTONG** (Rise SDK jalan tapi tidak ditemukan satu pun trader berposisi terverifikasi — private beta).
- JLP vs Beta Jupiter belum bisa dibedakan dari respons API (tidak ada field-nya); liq price tetap benar karena diambil langsung dari API.
- Verifikasi koordinator (read-through kode + BUILD.md + folder `.next` hasil build ada): route live tanpa mock di jalur utama, demo terpisah dan berlabel jelas, error/empty state jujur. **Re-run `npm run build` mandiri oleh koordinator TIDAK dilakukan — konten workdir gagal execution-risk check; re-run butuh go-ahead Septian dalam kata-kata biasa.**
