import Dashboard from '@/components/Dashboard';

export default function Home() {
  return (
    <main className="min-h-screen bg-zinc-950 text-zinc-100">
      {/* ---- Landing ---- */}
      <header className="border-b border-zinc-800">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 px-3 py-3 sm:px-6">
          <p className="text-lg font-black tracking-tight">
            PerpGuard <span className="text-emerald-400">🛡️</span>
          </p>
          <p className="text-xs text-zinc-400">Risk dashboard · Solana perps · read-only</p>
        </div>
        <div className="mx-auto max-w-6xl px-3 pb-8 pt-6 sm:px-6 sm:pt-10">
          <h1 className="max-w-3xl text-3xl font-black leading-tight sm:text-5xl">
            Tahu posisi mana yang kena likuidasi duluan — sebelum itu terjadi.
          </h1>
          <p className="mt-3 max-w-2xl text-base leading-relaxed text-zinc-400 sm:text-lg">
            Satu skor kesehatan untuk <b className="text-zinc-200">semua posisi perps Solana-mu</b> — Velocity +
            Jupiter Perps — dalam bahasa manusia: posisi mana paling bahaya, berapa biayanya per hari, dan apa yang
            harus dilakukan sekarang.
          </p>
          <div className="mt-4 flex flex-wrap gap-2 text-xs">
            {['Tanpa connect wallet', 'Tanpa private key', 'Tanpa kustodi dana', 'Data live on-chain'].map((t) => (
              <span key={t} className="rounded-full border border-zinc-700 bg-zinc-900 px-3 py-1 text-zinc-300">
                {t}
              </span>
            ))}
          </div>
        </div>
      </header>

      <Dashboard />

      <footer className="border-t border-zinc-800 py-6 text-center text-xs leading-relaxed text-zinc-500">
        <p>PerpGuard — dibangun selama hackathon Solana “Perps and Prediction Markets” (1–8 Des 2026).</p>
        <p className="mt-1">
          Data: Velocity SDK + Jupiter Perps API + Jupiter Price v3 · Bukan saran finansial · Posisi ditampilkan apa
          adanya dari venue; angka estimasi selalu diberi label.
        </p>
      </footer>
    </main>
  );
}
