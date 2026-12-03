# RESEARCH — Risk Dashboard Trader Perps Solana
## Hackathon Solana "Perps and Prediction Markets"

**Riset dilakukan:** Kamis, 3 Des 2026 ~19:00 WIB (Kamis, 3 Des 2026 12:00 UTC)
**Sumber utama:** halaman resmi hackathon (dibaca langsung, crawl 3 Des 11:59 UTC),
Crypto Briefing 1 Des 2026, Solana Compass 1 Des 2026, SolanaHub 1 Des 2026.
**Sisa waktu saat riset:** deadline Rabu 9 Des 2026 04:00 WIB → ± 5 hari 9 jam.
**Aturan riset:** web publik saja; tanpa akun, tanpa uang, tanpa API key berbayar.
Tidak ada repo dibuat, tidak ada submit dilakukan dalam riset ini.

---

## (a) Ringkasan Rules Hackathon

### Identitas & hadiah
| Item | Isi |
|---|---|
| Nama | Perps and Prediction Markets |
| Penyelenggara | Solana Foundation |
| Halaman resmi | https://hackathons.solana.com/hackathons/perps-and-prediction-markets |
| Total hadiah | **$51.000** = main track $50.000 + sponsor bounty $1.000 |
| Main track (6 tempat) | 1st $9.900 · 2nd $9.000 · 3rd $8.500 · 4th $8.000 · 5th $7.500 · 6th $7.100 |
| Sponsor bounty | PREDICT Spark — "Best use of the pm-AMM" — **$1.000, dan itu INVESTASI, bukan grant**, + dukungan raise sampai $25.000 di Backable. Jika tidak ada submission yang memenuhi bar, tidak ada pemenang. |
| Juri main track | **Phoenix, World, Solflare** (tertera sebagai partner "Judging the main track" di halaman resmi; post X Solana 1 Des juga menyebut ketiganya "participation and judging") |
| Pendaftar | >1.000 pendaftar di sore hari pertama (Solana Compass); ~1.115 pendaftar + 18 submission awal menurut Crypto Briefing 1 Des 2026 |

### Timeline (verifikasi silang — halaman resmi adalah sumber kebenaran)
| Momen | Waktu |
|---|---|
| Build window dibuka | Senin, 1 Des 2026 |
| **Submissions close** | **Selasa, 8 Des 2026, 16:00 ET = Rabu, 9 Des 2026, 04:00 WIB** (ET = UTC−5 di Desember → 21:00 UTC) |
| Judging | s.d. 15 Des 2026; pemenang diumumkan di halaman hackathon; pemenang dihubungi lewat situs soal payout |

> ⚠️ **Koreksi sumber sekunder yang bertentangan:** beberapa agregator sempat menulis angka lain
> (Solana Daily / KuCoin: "$100K / $101K, deadline 5 Des 21:00 UTC"). Angka itu **tidak cocok**
> dengan halaman resmi ($50.000 main + $1.000 bounty, tutup 8 Des 16:00 ET) dan dengan
> Crypto Briefing + Solana Compass + SolanaHub yang ketiganya konsisten. **Pakai angka halaman resmi.**
> Jangan bangun timeline dari agregator.

### Format submit
- Register dulu di hackathons.solana.com, lalu **Submit Project** sebelum deadline.
- Minimal **satu link**: GitHub, live demo, ATAU video.
- Bisa undang teammate dari form submit; **edit masih boleh sampai submissions close**.
- Kalau membangun di atas proyek yang sudah ada, **jelaskan di deskripsi apa yang baru ditambahkan selama hackathon** — juri hanya menilai yang dibangun selama hackathon.

### Eligibility
- Individu maupun tim; **satu submission per tim**.
- Proyek baru maupun fitur baru di proyek lama, **asalkan dikerjakan selama hackathon (1–8 Des)**.
- Komponen open-source boleh dipakai **asalkan disebutkan**.

### Hal yang dilarang / batasan (dari halaman resmi)
- Halaman resmi **tidak memuat daftar larangan eksplisit** (tidak ada daftar "dilarang" seperti di beberapa hackathon lain). Yang ada adalah batasan implisit:
  - Karya harus dibangun selama hackathon — **bukan proyek lama yang di-rebrand**.
  - Satu submission per tim.
  - Untuk bounty PREDICT: pm-AMM harus jadi **bagian inti produk, bukan fitur sampingan atau mock**; wajib working code + public repo + demo singkat.
- Tidak ada larangan tertulis soal AI coding tools, dan Solana Playground (dengan AI assistant built-in) justru direkomendasikan resmi sebagai tempat build tanpa setup lokal.

### Cara penilaian / judging (main track)
**Satu pertanyaan juri, dikutip verbatim dari halaman resmi:**

> **"Could this be a real product that people will actually use?"**

Juri melihat 4 hal (verbatim dari halaman):
1. **A real user and problem** — pengguna nyata + masalah nyata.
2. **A working end-to-end demo** — demo yang jalan ujung-ke-ujung (bukan whitepaper/slide).
3. **A reason it belongs on Solana** — alasan produk ini memang pantas ada di Solana.
4. **Quality of execution** — kualitas eksekusi.

Ditambah dari bagian "How to win" / "What to build":
- "Build a perpetuals or prediction markets product on Solana that people would actually use."
- "Pick one wedge and make it excellent." — **satu wedge, dibuat sangat bagus**, bukan banyak fitur setengah jadi.
- Kategori yang disarankan halaman: perps (perp DEX/order book, margin & risk engine, liquidations & keepers), prediction markets, trading (terminal, aggregator, router, bot/agent, mobile), **infrastructure (price feeds, data & analytics, risk dashboards, settlement)**, consumer (social & copy trading). **Risk dashboard disebut eksplisit sebagai kategori yang diinginkan.**

### Infrastruktur gratis untuk peserta
- **OrbitFlare:** Developer plan ($49/bln) gratis 1 minggu — daftar di orbitflare.com, join Discord, buka support ticket dengan email + nama hackathon. Low-latency RPC + WebSocket.
- **Helius:** Developer plan ($49/bln) gratis 1 bulan — 10M credits/bln, 50 req/detik, staked connections. Daftar di dashboard.helius.dev, message Brady di Telegram (@bradyowen) dengan email pendaftaran.
- **Solana Playground:** playground.solana.com — tulis/build/deploy program Solana di browser, ada AI assistant, tanpa setup.

### Bounty PREDICT Spark — keputusan kita: JANGAN dikejar
Kriteria bounty ini (bobot terbesar = **Traction**: jumlah user/trades/volume/fees on-chain NYATA di pm-AMM, bukan rencana) mensyaratkan pm-AMM sebagai inti produk. Risk dashboard kita tidak memakai pm-AMM sebagai inti — memaksakannya akan merusak wedge dan tidak mungkin menghasilkan traksi on-chain dalam 5 hari. **Fokus 100% ke main track $50.000.** Bounty ini hanya dicatat agar tidak ada yang mengusulkan pivot ke sana di tengah jalan.

---

## Launch video — apa yang terverifikasi vs asumsi

| # | Klaim | Status |
|---|---|---|
| 1 | Halaman resmi menulis "Start with the launch video." dengan link ke post X akun Solana. | ✅ Terverifikasi (teks halaman resmi, dibaca langsung). |
| 2 | Post X Solana terbit 1 Des 2026 ~15:05 UTC / 16:05 Berlin, menyebut Phoenix, World, Solflare ikut serta dan menjadi juri. | ✅ Terverifikasi via SolanaHub + Solana Compass (keduanya mengutip post itu). |
| 3 | Isi/transkrip video launch (apa yang dikatakan, demo apa yang ditampilkan, penekanan juri di luar teks halaman). | ❌ **TIDAK bisa diverifikasi dalam riset ini.** `browser.open` ke x.com gagal: "Domain x.com is blocked by policy". Tidak ada transkrip video di Crypto Briefing, Solana Compass, maupun SolanaHub — ketiganya hanya merangkum halaman hackathon. |
| 4 | Engagement post launch: ~91,8K views, 652 likes, 63 repost, 234 replies (angka dari AskSurf). | ⚠️ Sekunder, satu sumber agregator AI — jangan dikutip sebagai fakta resmi. |
| 5 | Konteks pasar (Solana perp OI ~$235M vs Hyperliquid $6,39B; 77% volume 7 hari Solana berasal dari GMTrade yang sedang menjalankan program poin; TVL prediction market Solana ~$2,2M vs Polymarket ~$305,7M). | ⚠️ Dari AskSurf (agregator AI, 1 Des 2026) — arahnya masuk akal dan konsisten dengan posisi Solana yang kecil di perps, tapi angkanya belum diverifikasi ke sumber primer. Dipakai di sini hanya sebagai konteks, bukan klaim. |

**Asumsi yang BOLEH dipakai (ditandai jelas):** karena video tidak bisa ditonton, kita asumsikan isi video = sama dengan teks halaman "How to win" (satu pertanyaan juri + "pick one wedge and make it excellent"). Jika koordinator build sempat menonton video lewat browser, perbarui bagian ini — tapi **tidak ada keputusan produk yang boleh bergantung pada isi video yang belum dilihat**.

---

## (b) Pemetaan kriteria juri → fitur produk kita

Satu pertanyaan juri dipecah menjadi 4 kriteria halaman + 2 kriteria implisit ("one wedge, excellent" dan sponsor/juri adalah operator). Setiap kriteria dipetakan ke fitur konkret yang harus TERLIHAT di demo.

| # | Kriteria juri (sumber) | Apa yang juri cari / bukti yang meyakinkan | Fitur produk kita yang menjawabnya | Bukti di demo (apa yang juri klik/lihat) |
|---|---|---|---|---|
| 1 | **Real user and problem** | Trader perps ritel Solana yang posisi tersebar di banyak venue dan tidak sadar kapan kena likuidasi / berapa biaya funding yang menggerogoti margin | **Cross-venue position view**: semua posisi (Drift + Jupiter Perps + Phoenix, bila sempat) dalam satu layar, dengan entry / mark / liq price / leverage / PnL berdampingan | Paste address → langsung muncul posisi nyata dari mainnet; tiap posisi berlabel venue |
| 2 | **Real user and problem** | Masalahnya terasa: likuidasi itu mendadak, biayanya tersembunyi | **Health Score + "paling bahaya dulu"**: satu skor 0–100 per posisi & per akun; daftar diurutkan dari yang paling dekat likuidasi; jarak ke likuidasi dalam % DAN dalam $ pergerakan harga | Posisi paling kritis di paling atas dengan warna merah + "SOL turun $X lagi → posisi ini kena likuidasi" |
| 3 | **Real user and problem** | Biaya yang tidak terlihat: funding/borrow fee menggeser harga likuidasi makin dekat tiap jam | **Funding/borrow bleed meter**: biaya $/hari per posisi + proyeksi "harga likuidasi akan sampai ke harga sekarang dalam N hari jika harga diam" | Angka "$/hari" + garis proyeksi liq-price drift; contoh: posisi 10x+ yang dipegang berminggu-minggu |
| 4 | **Working end-to-end demo** | Demo jalan tanpa akun, tanpa setup, tanpa wallet sungguhan | **Demo mode + paste-address (read-only)**: mode demo dengan portofolio contoh yang sudah di-seed; paste address .SOL/wallet apa pun langsung load posisi nyata; tidak perlu connect wallet untuk melihat nilai | Tombol "Try demo portfolio" di landing; juri tidak perlu wallet / tidak perlu sign apa pun |
| 5 | **Working end-to-end demo** | Juri bisa mencoba alur lengkap, bukan screenshot | **Pre-trade risk calculator**: input ekuitas, budget risiko %, jarak stop → keluar ukuran maksimal + margin + skenario rugi di stop (termasuk fee & slippage) | Juri ubah leverage/stop → angka ukuran berubah live; ada tabel skenario harga |
| 6 | **Working end-to-end demo** | Ada aksi yang bisa dilakukan dari insight, bukan sekadar pajangan | **De-risk checklist (guided action)**: untuk tiap posisi kritis, 3 aksi konkret — tambah collateral / kurangi ukuran / pasang stop — dengan angka ("tambah $X collateral → jarak likuidasi jadi Y%"); eksekusi via deep-link ke venue (bukan auto-trade di MVP) | Klik posisi kritis → panel aksi menampilkan angka sebelum/sesudah; tombol "Open in Jupiter/Drift" |
| 7 | **Reason it belongs on Solana** | Hanya bisa/masuk akal di Solana: data posisi publik on-chain, multi-venue, latensi rendah | **On-chain, multi-venue, real-time**: baca posisi langsung dari program Solana (Drift/Jupiter/Phoenix) via RPC gratis Helius/OrbitFlare; tidak ada data yang hanya ada di CEX; refresh tiap beberapa detik | Footer demo menampilkan sumber data per venue + timestamp fetch ("data 4 detik lalu, dari Jupiter Perps API / Drift"); sebutkan di submit: "tidak mungkin dibangun di CEX karena posisi tidak publik" |
| 8 | **Reason it belongs on Solana** | Produk ini membantu ekosistem Solana sendiri, bukan sekadar numpang | **Fokus Solana-native**: venue Solana saja (bukan agregator multichain generik); aturan likuidasi per venue dimodelkan terpisah — Jupiter punya 2 rulebook (JLP vs Beta: borrow fee vs funding, liq fee 0,75–1%, ADL), Drift hybrid orderbook, Phoenix orderbook | Tiap posisi berlabel rulebook-nya (JLP / Beta / Drift / Phoenix) dengan penjelasan biaya yang berlaku |
| 9 | **Quality of execution** | Akurat: angka likuidasi benar, bukan perkiraan kasar | **Rumus likuidasi per venue yang benar**: pakai rumus resmi (khususnya Jupiter: collateral setelah fee, borrow fee terakumulasi, max lev 500, liq price bisa melewati entry jika fee > sisa collateral) + tampilkan asumsi model secara jujur | Halaman "How it's calculated" / tooltip rumus per posisi; angka yang tidak bisa dihitung ditandai "estimated", bukan dipalsukan |
| 10 | **Quality of execution** | Cepat, rapi, tidak error di tangan juri | **Satu layar, loading state jelas, error state jujur**: jika RPC lambat / venue tidak merespons, tampilkan "data venue X belum termuat" bukan angka kosong yang menyesatkan | Demo diuji dengan wallet kosong, wallet tanpa posisi, dan RPC lambat sebelum submit |
| 11 | **"Pick one wedge and make it excellent"** | Satu hal yang sangat bagus, bukan 10 fitur medioker | **Wedge = risiko likuidasi lintas venue** (lihat §(d)). Semua fitur MVP melayani wedge ini; fitur di luar wedge dipotong ke nice-to-have | Tidak ada chart trading, tidak ada order execution, tidak ada swap — landing page menjelaskan wedge dalam 1 kalimat |
| 12 | **Juri adalah operator (Phoenix, World, Solflare)** | Mereka menilai sebagai calon distributor: "bisakah ini ditaruh di depan user kami?" | **Embeddable / wallet-friendly**: desain ringkas yang masuk akal sebagai tab di wallet (seperti Solflare Perps) atau panel di venue; shareable risk snapshot (link read-only berisi ringkasan risiko sebuah address) | Demo menyertakan "Share risk snapshot" (link) + catatan di submit: integrasi sebagai widget/tab wallet |

---

## (c) Tabel kompetitor + celah

Riset: web publik 3 Des 2026. "Sudah dilakukan" = berdasarkan halaman produk/dokumentasi/review yang dibaca; "Celah" = yang tidak mereka lakukan (sejauh riset publik ini).

| Kompetitor | Apa yang sudah mereka lakukan | CELAH — apa yang TIDAK mereka lakukan (peluang kita) |
|---|---|---|
| **Drift** (drift.trade) — venue perps Solana, 40+ market, s.d. 101x di SOL/BTC/ETH; "real-time risk engine with circuit breakers", liquidation engine; mobile app | Terminal trading lengkap + risk engine tingkat protokol (melindungi protokol, bukan dompet trader); menampilkan liq price per posisi di venue-nya sendiri | **Hanya posisi Drift.** Tidak ada pandangan lintas venue; risk engine-nya untuk protokol, bukan peringatan personal untuk trader. Catatan risiko: CoinPerps (Nov 2026) melaporkan Drift kehilangan $295,4 jt pada 1 Apr 2026 (dituding peretas terkait Korut, via approval transaksi di muka, bukan bug kode trading) dan relaunch sebagai Velocity — **verifikasi live endpoint/data Drift sebelum build di atasnya; jangan asumsikan SDK lama masih berlaku.** |
| **Jupiter Perps** (jup.ag) — venue perps terbesar di Solana; JLP markets (oracle-priced, borrow fee per jam, fee buka/tutup 0,06% + price impact s.d. 0,44%) + Beta markets (orderbook GUM, funding per jam, liq fee 0,75–1%, ADL, tanpa TP/SL); preview order lengkap (entry, liq price, fee, borrow fee) sebelum sign; Portfolio tab bisa menutup perps dari satu view | Preview risiko per trade SANGAT lengkap, tapi **per trade, per venue, dan hanya saat mau buka posisi** — bukan monitoring portofolio yang sudah berjalan; tidak ada peringatan saat liq price mendekat setelah posisi dibuka; tidak ada agregasi dengan posisi Drift/Phoenix; dua rulebook (JLP vs Beta) membingungkan — tidak ada yang menjelaskannya dalam bahasa manusia | **Tidak ada "penjaga" pasca-buka posisi; tidak ada lintas venue; tidak ada proyeksi drift liq price akibat borrow/funding.** |
| **Phoenix Trade + Solflare Perps** (phoenix.trade; Solflare wallet) — orderbook perps on-chain Solana, 65–80+ market (kripto, saham, komoditas), leverage s.d. 25x; di dalam wallet Solflare: preview mark/execution/liq price + fee sebelum sign, TP/SL, tambah/kurangi collateral, isolated margin, riwayat posisi + PnL akun, push notification saat posisi berubah | Perps paling mudah diakses (di dalam wallet, tanpa bridging, Solflare menanggung fee jaringan); preview sebelum sign lengkap | **Hanya posisi Phoenix.** Tidak ada skor kesehatan lintas venue; push notification = "ada yang berubah", bukan "posisi ini akan kena likuidasi dalam X%"; tidak ada kalkulator sizing berbasis budget risiko; tidak ada heatmap likuidasi. Juri Solflare justru membuat ini relevan: mereka butuh alat risiko yang bisa hidup sebagai tab wallet. |
| **Ranger Finance** — agregator perps Solana PERTAMA; smart order router ke Drift, Flash, Adrena, Jupiter; unified API; **position aggregation** (lihat + kelola posisi lintas venue dari satu interface); data likuidasi, funding, OI; MCP server untuk AI agent | Satu-satunya yang sudah agregasi posisi lintas venue + routing eksekusi terbaik; punya endpoint data likuidasi | **Fokusnya eksekusi & harga terbaik, BUKAN risiko.** Tidak ada health score, tidak ada jarak-ke-likuidasi gabungan, tidak ada proyeksi funding bleed, tidak ada alert likuidasi, tidak ada kalkulator sizing untuk ritel. Produknya untuk trader aktif/API — bukan "penjaga" sederhana. **Ini kompetitor terdekat; wedge kita harus tegas "risk-first, bukan execution-first".** |
| **Step Finance** — "front page of Solana"; dashboard portofolio: token, LP, farm, staking, lending, margin di banyak protokol; chart historis; swap & staking di dalam app; gratis | Cakupan portofolio Solana terdalam; menampilkan margin/lending health ratio | **Tidak ada analisis risiko perps yang serius**: tidak ada liq price, tidak ada funding bleed, tidak ada alert portofolio, UI terasa dated, "limited analytics beyond basic position display" (CleanSky). Murni tracker, bukan penjaga risiko. |
| **Sonar Watch** — portfolio tracker Solana, deteksi posisi DeFi di banyak protokol (Jupiter, Kamino, Marinade, Jito, Raydium, Orca, Drift, Marginfi, dll); interface bersih; cepat dukung protokol baru | Deteksi posisi DeFi terbaik di kelasnya; gratis | **"No risk analysis or position scoring, limited historical data. Purely a tracker"** (CleanSky). Tidak ada perps risk, tidak ada alert, tidak ada aksi. |
| **Sonar (sonar.exchange)** — "AI Perps Terminal": 4 agen (Scout: scan funding/OI/basis; Sizer: tiket + invalidation + liq buffer; Guard: monitor margin/korelasi/funding drift + de-risk; Scribe: jurnal + grading edge); 200+ market, s.d. 50x, reaksi agen <1 detik | Satu-satunya yang punya konsep Guard (risk sentinel) + Sizer + jurnal otomatis — paling dekat dengan ide kita secara fungsi | **AI-agent terminal yang kompleks & berat** (mandate → agen → approve → autonomy); bukan alat gratis sederhana yang dibuka 30 detik untuk cek "apakah saya aman?"; risiko: butuh kepercayaan pada agen + kemungkinan paywall/kompleksitas; tidak ada bukti ia lintas venue Solana (posisinya sebagai terminal sendiri). **Celah: versi gratis, sederhana, tanpa agen, tanpa autopilot — manusia yang memutuskan.** |
| **SolanaFM** — explorer Solana dengan visual flow transaksi & data real-time; analitik wallet/DeFi | Melihat aliran transaksi & aktivitas wallet dengan sangat baik | **Explorer, bukan risk tool.** Tidak menghitung liq price, funding, atau kesehatan posisi; tidak ada alert; tidak ada agregasi perps. |
| **CoinGlass (+ Liquidator Analytics, Vike.io)** — data derivatif: OI, funding, likuidasi live & historis, liquidation map/heatmap (model dari OI + leverage), long/short ratio, whale position (Hyperliquid); CoinGlass mencakup 30 venue termasuk Drift; Liquidator Analytics $49–$349/bln | Heatmap likuidasi + data likuidasi pasar PALING matang; dipakai harian oleh trader | **CEX-centric & model-estimasi, bukan posisi ANDA.** Heatmap = model (bukan resting order), versi lengkap berbayar (Prime); tidak ada koneksi ke wallet Solana Anda; tidak ada alert personal "posisi kamu di Drift akan kena likuidasi"; tidak ada lintas venue Solana yang personal. **Celah: heatmap yang dipersonalisasi — cluster likuidasi di sekitar posisi wallet sendiri.** |
| **JigsPerps** (jigsperps.fun) — terminal perps Solana di atas Jupiter Perps API; preview risiko sebelum sign, kalkulator sizing berbasis stop & budget risiko, jurnal on-device, price alert di tab terbuka | Bukti bahwa kalkulator sizing + preview + jurnal bisa dibangun di atas Jupiter API publik; paling dekat dengan sebagian MVP kita | **Hanya Jupiter, hanya satu venue.** Alert hanya jalan kalau tab terbuka; tidak ada lintas venue, tidak ada health score gabungan, tidak ada funding bleed, tidak ada heatmap. Proyek kecil (indie) — membuktikan wedge ini bisa dibangun cepat, tapi belum ada yang mengeksekusinya lintas venue. |
| **Phantom Perps / MetaMask Perps** — tab perps di wallet, tapi venue-nya **Hyperliquid** (bukan Solana; dana pindah chain) | Membuktikan pola "perps di dalam wallet" diminati wallet besar | Bukan Solana-native; tidak relevan sebagai kompetitor langsung, tapi relevan sebagai **bukti pola distribusi**: alat risiko yang hidup di wallet akan dipakai. |
| **Birdeye / Jupiter Portfolio** — Birdeye: harga/token analytics real-time; Jupiter Portfolio: lacak posisi DeFi + PnL + tutup perps/repay loan dari satu view | Visibilitas posisi bagus | Tidak ada risk scoring, tidak ada proyeksi likuidasi, tidak ada alert risiko. |

### Pola celah (ringkasan)
1. **Semua venue hanya melihat posisinya sendiri.** Tidak ada yang memberi satu skor kesehatan lintas Drift + Jupiter + Phoenix (+ Adrena/Flash).
2. **Risiko hanya ditampilkan saat buka posisi** (preview), bukan dijaga setelah posisi berjalan — padahal liq price BERGESER karena borrow/funding fee.
3. **Tidak ada yang menerjemahkan risiko ke bahasa manusia + waktu + uang** ("posisi ini kena likuidasi kalau SOL turun 4,2% / $3,10; kamu rugi $12/hari cuma karena funding").
4. **Heatmap likuidasi = data pasar generik & berbayar**, bukan dipersonalisasi ke wallet sendiri.
5. **Tidak ada alat risiko gratis, sederhana, read-only, tanpa agen/AI dan tanpa autopilot** — semua yang "pintar" (Sonar) kompleks; semua yang sederhana (Step/Sonar Watch) tidak punya risiko sama sekali.

---

## (d) Wedge pembeda

> **Satu skor kesehatan untuk SEMUA posisi perps Solana-mu — bukan terminal trading baru, tapi penjaga yang bilang, dalam bahasa manusia, posisi mana yang akan kena likuidasi duluan, kapan, dan berapa biayanya — sebelum itu terjadi, di semua venue sekaligus.**

Satu kalimat alternatif (untuk submit/deskripsi):
> **"Know which of your Solana perps positions gets liquidated first — and what it costs you every day you hold it — across Drift, Jupiter and Phoenix, in one read-only dashboard."**

Kenapa wedge ini menang menurut kriteria juri:
- **Real problem:** trader ritel kehilangan uang bukan karena salah arah, tapi karena tidak sadar liq price mendekat + funding menggerogoti margin — dan posisinya tersebar di 3 venue.
- **Belongs on Solana:** hanya mungkin karena posisi Solana publik on-chain & multi-venue; di CEX produk ini tidak bisa dibangun.
- **Excellent, satu hal:** bukan terminal ke-15; tidak ada eksekusi, tidak ada chart, tidak ada swap — hanya jawaban atas "apakah saya aman?".
- **Bisa didistribusikan juri:** Solflare/Phoenix bisa menaruh ini sebagai tab risiko di wallet/venue mereka.

Yang wedge ini BUKAN: bukan DEX baru, bukan agregator eksekusi (itu Ranger), bukan AI agent (itu Sonar), bukan heatmap pasar generik (itu CoinGlass), bukan portfolio tracker (itu Step/Sonar Watch).

---

## (e) Fitur MVP terprioritas

Prinsip: **read-only dulu, tanpa custody, tanpa auto-trade.** Semua yang butuh signing/eksekusi ditunda ke nice-to-have. Demo harus jalan untuk juri tanpa wallet.

### MUST-HAVE (harus ada di demo saat submit, 8 Des 16:00 ET)
| # | Fitur | Detail konkret | Sumber data (gratis) |
|---|---|---|---|
| 1 | **Paste address / demo mode (read-only)** | Tempel wallet address atau .SOL → load posisi. Tombol "Try demo portfolio" dengan portofolio contoh yang di-seed (campuran posisi sehat, kritis, dan satu yang hampir kena likuidasi) supaya juri tanpa wallet tetap bisa menilai. TIDAK perlu connect wallet untuk melihat nilai. | Jupiter Perps API (publik); Drift SDK/API; Phoenix API; RPC gratis Helius/OrbitFlare |
| 2 | **Cross-venue positions table** | Satu tabel: venue, market, side, size, entry, mark, liq price, leverage, collateral, unrealized PnL, funding/borrow rate. Diurutkan default dari yang paling berbahaya. Label rulebook per posisi (Jupiter JLP vs Beta, Drift, Phoenix). | Jupiter Perps API + Drift + Phoenix (prioritas: Jupiter dulu, Drift kedua, Phoenix ketiga — potong venue yang API-nya tidak stabil saat build) |
| 3 | **Health Score + distance-to-liquidation** | Skor 0–100 per posisi & per akun; jarak ke likuidasi dalam % dan dalam $ pergerakan harga ("SOL −4,2% / −$3,10 → likuidasi"); status Hijau/Kuning/Merah; posisi paling kritis paling atas | Dihitung dari data posisi + rumus liq per venue |
| 4 | **Funding/borrow bleed meter** | Biaya $/hari per posisi + total akun; proyeksi drift harga likuidasi ("jika harga diam, liq price menyentuh harga sekarang dalam ±N hari"); tandai posisi yang "rugi walau harga diam" | Funding/borrow rate per venue (Jupiter: borrow fee JLP vs funding Beta — model terpisah) |
| 5 | **Pre-trade risk calculator** | Input: ekuitas, budget risiko % per trade, jarak stop → output: ukuran maksimal, margin, skenario rugi di stop (termasuk fee + slippage). Sama seperti pola JigsPerps, tapi venue-neutral | Murni perhitungan client-side |
| 6 | **De-risk checklist (guided action)** | Untuk tiap posisi kritis: 3 aksi dengan angka sebelum/sesudah — tambah $X collateral → jarak jadi Y%; kurangi ukuran Z% → jarak jadi Y%; pasang stop di $P. Tombol deep-link "Open in Jupiter / Drift / Phoenix" (eksekusi tetap di venue) | Perhitungan client-side + deep link venue |
| 7 | **Liquidation heatmap (personal)** | Cluster harga likuidasi posisi wallet sendiri di sekitar mark price per market (berapa $ posisi yang kena likuidasi jika harga turun/naik 1/2/5/10%). Tandai jujur "berdasarkan posisi wallet ini" — BUKAN klaim data pasar global | Posisi wallet sendiri (data yang sudah diambil) |
| 8 | **Alerts (in-app + browser)** | Peringatan saat jarak ke likuidasi < ambang (mis. <10% kuning, <5% merah); browser notification opsional; tampilkan juga "posisi yang baru masuk zona bahaya" | Evaluasi client-side + polling; tanpa backend berbayar |
| 9 | **"How it's calculated" / kejujuran model** | Tooltip/section rumus per venue + label "estimated" untuk angka yang memang estimasi; state error jujur ("data Drift belum termuat") bukan angka kosong | — |
| 10 | **Landing + submit story** | 1 kalimat wedge, 60-detik video demo (screen recording), README + deskripsi submit yang memetakan tiap kriteria juri ke fitur (tabel §(b) di atas) | — |

### NICE-TO-HAVE (hanya jika must-have sudah jalan & teruji — potong tanpa ragu)
| # | Fitur | Alasan ditunda |
|---|---|---|
| 1 | Alert Telegram / Discord / webhook | Butuh backend + bot; alert browser cukup untuk demo |
| 2 | Korelasi & konsentrasi portofolio (mis. long SOL di 3 venue = eksposur 3x) | Analitik bagus, tapi bukan inti wedge likuidasi |
| 3 | Jurnal trade + grading/post-mortem otomatis (ala Sonar Scribe) | Butuh histori; demo 5 hari tidak punya data histori yang meyakinkan |
| 4 | Eksekusi dari dashboard (tambah collateral / close via wallet signing) | Risiko keamanan + waktu; deep-link ke venue sudah cukup untuk demo |
| 5 | Posisi prediction market (Jupiter Predict / Polymarket-style) | Memperluas scope; fokus perps dulu sesuai wedge |
| 6 | Multi-wallet watchlist + shareable risk snapshot link | Bagus untuk distribusi (juri wallet), tapi hanya jika ada waktu setelah MVP stabil |
| 7 | Backtesting "apa yang terjadi jika…" / stress-test skenario (SOL −10% dalam 1 jam) | Versi sederhana (tabel skenario di kalkulator) sudah ada di must-have #5 |
| 8 | Mobile PWA / notifikasi push mobile | Web responsif dulu; PWA jika sempat |
| 9 | Export CSV / riwayat likuidasi akun | Berguna, bukan penentu kemenangan |
| 10 | Integrasi pm-AMM PREDICT (bounty $1.000) | **Sengaja tidak diambil** — lihat keputusan di §(a); akan merusak wedge dan tidak bisa memenuhi kriteria traksi bounty |

### Risiko build & mitigasi (untuk koordinator)
1. **Drift pasca-insiden Apr 2026 / relaunch Velocity** — verifikasi live apakah endpoint/SDK Drift yang dipakai masih aktif sebelum menulis kode di atasnya; siapkan fallback "Jupiter + Phoenix saja" dan tampilkan venue yang gagal dimuat secara jujur.
2. **Jupiter punya 2 rulebook (JLP vs Beta)** — jangan pakai satu rumus untuk keduanya (borrow fee vs funding, liq fee, ADL). Salah rumus = angka liq salah = juri (operator venue) langsung tahu.
3. **RPC publik lambat / rate limit** — klaim RPC gratis Helius (1 bulan) / OrbitFlare (1 minggu) di hari pertama build; cache + tampilkan timestamp fetch.
4. **Jangan klaim heatmap pasar global** — heatmap kita hanya dari posisi wallet sendiri; klaim lebih = tidak jujur dan mudah dibantah juri.
5. **Waktu: ±5 hari** — potong venue ketiga/keempat jika integrasi venue kedua belum stabil di hari ke-3; demo yang jalan di 2 venue > demo setengah jalan di 4 venue.

---

## Sumber (yang dibaca langsung / dikutip)
- Halaman resmi: https://hackathons.solana.com/hackathons/perps-and-prediction-markets (dibaca 3 Des 2026, crawl 11:59 UTC)
- Crypto Briefing, 1 Des 2026: https://cryptobriefing.com/solana-hackathon-perps-prediction-markets/
- Solana Compass, 1 Des 2026: https://solanacompass.com/news/solana-perps-and-prediction-markets-hackathon-offers-51k-as-superteam-and-coingecko-open-the-long-tail-hackathon
- SolanaHub, 1 Des 2026: https://solanahub.de/en/news/perps-hackathon-long-tail-dezember/
- Jupiter Perps docs (FAQ & Liquidation): https://docs.jup.ag/user-docs/trade/perps/faq dan https://docs.jup.ag/user-docs/trade/perps/liquidation
- Solsmint, "Solana Perps: Funding, Fees and Liquidations" (24 Nov 2026): https://blog.solsmint.com/blog/solana-perpetual-futures-funding-liquidations
- Drift: https://www.drift.trade/
- Solflare Perps: https://www.solflare.com/perps/ dan https://www.solflare.com/blog/introducing-solflare-perps/
- Solana Compass, perps di wallet: https://solanacompass.com/trading/perps/perps-in-wallets
- Ranger Finance: https://cryptoskills.dev/skills/ranger-finance dan https://www.quicknode.com/builders-guide/tools/ranger-finance-by-ranger-labs
- Sonar AI Perps Terminal: https://www.sonar.exchange/
- Step Finance / Sonar Watch: https://www.cleansky.io/compare/best-solana-portfolio-tracker/ dan https://www.chainpick.io/defi-dashboards/step-finance
- CoinGlass: https://www.cryptensive.com/tools/coinglass/ dan https://www.coinglass.com/liquidation-levels/HYPER
- JigsPerps: https://www.jigsperps.fun/
- CoinPerps, "Best DEXs on Solana Ranked (2026)": https://www.coinperps.com/learn/best-dexs-on-solana (soal insiden Drift Apr 2026 — sekunder, perlu verifikasi live sebelum dikutip di submit)
- AskSurf: https://asksurf.ai/pulse/en/solana-hackathon-deal-flow-thin-liquidity (konteks pasar sekunder, angka belum terverifikasi primer)
