# DEMO-PLAN — Video demo PerpGuard (60–90 detik)

**Tujuan:** juri menjawab "Could this be a real product that people will actually use?" dengan YA
setelah menonton. Video = screen recording + voiceover singkat (Bahasa Inggris, karena juri
internasional; subtitle Inggris). Dibuat SETELAH app final + (ideal) setelah deploy live.
**Durasi target: 75 detik.** Satu alur, tanpa basa-basi.

## Naskah (detik per detik)

| Detik | Layar | Voiceover (EN) |
|---|---|---|
| 0–8 | Landing PerpGuard (wedge 1 kalimat). | "Solana perps traders lose money not because they're wrong — but because they don't see liquidation coming. Positions are scattered across venues, and funding quietly eats their margin." |
| 8–18 | Paste wallet `H6vnSMKR…` (wallet Velocity berposisi live) → klik "Cek Risiko". Posisi muncul: SOL-PERP short, health 74, jarak 50%. | "Paste any wallet address. No connect, no signing. PerpGuard reads live on-chain positions from Velocity and Jupiter Perps." |
| 18–32 | Tabel posisi: sorot posisi kritis Jupiter (wallet `CHq7sweZ…`, short 34x, jarak 2,7% — merah, paling atas). Banner alert merah. | "The most dangerous position is always on top. This 34x short is 2.7% — about $1.70 — away from liquidation. PerpGuard flags it before it happens." |
| 32–48 | Klik posisi kritis → panel de-risk checklist: "Tambah collateral ~$X → jarak jadi Y%", "Kurangi 50%", "Pasang stop". Klik "Buka di Jupiter". | "And it tells you exactly what to do: add this much collateral, cut size in half, or set a stop — with the numbers before and after. One click takes you to the venue to act." |
| 48–60 | Bleed meter + heatmap personal: "$27.71/hari funding", bar heatmap ±1/2/5/10%. | "It also shows the silent cost — funding and borrow fees draining your margin every day — and which price moves would liquidate your own positions." |
| 60–70 | Klik "Try demo portfolio" → 3 posisi seed (sehat/kritis/waspada) + kalkulator risiko singkat. | "No wallet? Try the demo portfolio — same flow, with sample data, clearly labelled." |
| 70–75 | Kembali ke landing + teks: "PerpGuard — Know which position gets liquidated first. Read-only. Live on Solana." + link GitHub/live demo. | "PerpGuard. Know which of your Solana perps positions gets liquidated first." |

## Setup perekaman
- Rekam layar laptop 1920×1080, browser Chrome, zoom 100%. Tutup tab lain; matikan notifikasi.
- Urutan rekaman (tanpa jeda panjang — potong di edit):
  1. Landing (5 dtk) → paste `H6vnSMKRdy3rzE4ogpCnyd685ovxXUNfdRyxG93gJA4Z` → Cek Risiko.
  2. Ganti address ke `CHq7sweZ5nvSsbAi43CaSd55zdoWwbZ77QFiHvTtSnVv` → Cek Risiko → posisi kritis + alert.
  3. Klik baris kritis → checklist → hover "Buka di Jupiter" (jangan klik sampai keluar — atau klik lalu kembali).
  4. Scroll ke bleed + heatmap.
  5. Klik "Try demo portfolio".
  6. Kalkulator: ubah risiko 1% → 2% (angka berubah live).
- **Risiko saat rekam:** posisi live bisa berubah/tutup di tengah rekaman (terjadi 3 Des: wallet 8C8F menutup
  posisi dalam 30 menit). Mitigasi: cek kedua wallet masih berposisi H-5 menit sebelum rekam (via
  `/api/positions`); kalau kosong, pakai wallet cadangan dari
  `research/scratch/velocity-positioned-wallets.json` (57 wallet Velocity) atau top-trader Jupiter terbaru
  (`/v1/top-traders`). Demo mode selalu jadi cadangan yang tidak pernah gagal.
- Voiceover direkam terpisah (suara jelas, tanpa musik keras); musik latar pelan opsional.
- File akhir: MP4 1080p ≤ 100 MB (untuk form submit). Simpan juga di repo (`docs/demo.mp4` — atau link
  YouTube unlisted bila repo membengkak).

## Checklist sebelum rekam
- [ ] App production jalan (deploy live lebih bagus; kalau belum, `npm run start` lokal).
- [ ] Kedua wallet test masih berposisi (cek via API).
- [ ] Demo mode jalan (klik "Try demo portfolio").
- [ ] Tidak ada data error/stale di layar saat rekam (refresh dulu).
- [ ] Judul video + deskripsi submit memetakan kriteria juri → fitur (tabel RESEARCH.md §(b)).
