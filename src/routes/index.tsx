import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { loadDB, type Berita, type Program, type Kegiatan } from "@/lib/storage";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Portal Berita Desa Cimuning — Koperasi Merah Putih" },
      {
        name: "description",
        content:
          "Portal resmi berita, program, dan kegiatan Desa Cimuning bersama Koperasi Merah Putih.",
      },
    ],
  }),
  component: PublicHome,
});

const fmtTanggal = (iso: string) =>
  new Date(iso).toLocaleDateString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });

const fmtJamSekarang = () =>
  new Date().toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" });

const SPLASH_KEY = "kmp_splash_seen_v1";

function PublicHome() {
  const [showSplash, setShowSplash] = useState<boolean>(() => {
    if (typeof sessionStorage === "undefined") return false;
    return sessionStorage.getItem(SPLASH_KEY) !== "1";
  });
  const [splashFading, setSplashFading] = useState(false);

  useEffect(() => {
    if (!showSplash) return;
    const t1 = setTimeout(() => setSplashFading(true), 1700);
    const t2 = setTimeout(() => {
      setShowSplash(false);
      sessionStorage.setItem(SPLASH_KEY, "1");
    }, 2600);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, [showSplash]);

  return (
    <>
      {showSplash && <IntroSplash fading={splashFading} />}
      <NewsDashboard />
    </>
  );
}

function IntroSplash({ fading }: { fading: boolean }) {
  return (
    <div
      className={`fixed inset-0 z-[100] grid place-items-center bg-[oklch(0.13_0.04_270)] text-white ${
        fading ? "splash-fade-out" : ""
      }`}
    >
      <div className="absolute inset-0 opacity-40 bg-gradient-to-br from-primary/40 via-transparent to-accent/30" />
      <div className="relative text-center px-6">
        <div className="splash-logo">
          <div className="mx-auto w-16 h-16 rounded-2xl bg-primary text-primary-foreground grid place-items-center font-bold font-display text-2xl shadow-elevated">
            C
          </div>
          <h1 className="mt-6 text-3xl sm:text-5xl font-bold font-display tracking-wide">
            DESA <span className="text-primary">CIMUNING</span>
          </h1>
          <p className="mt-2 text-xs sm:text-sm text-white/60 uppercase tracking-[0.4em]">
            Portal Berita Resmi
          </p>
        </div>
        <div className="mt-10 mx-auto w-56 h-0.5 bg-white/10 overflow-hidden rounded">
          <div className="h-full bg-primary splash-bar" />
        </div>
      </div>
    </div>
  );
}

function NewsDashboard() {
  const [berita, setBerita] = useState<Berita[]>([]);
  const [program, setProgram] = useState<Program[]>([]);
  const [kegiatan, setKegiatan] = useState<Kegiatan[]>([]);
  const [tab, setTab] = useState<"semua" | "berita" | "program" | "kegiatan">("semua");
  const [kategori, setKategori] = useState<string>("Semua");
  const [q, setQ] = useState("");
  const [jam, setJam] = useState(fmtJamSekarang());

  useEffect(() => {
    const db = loadDB();
    setBerita(db.berita);
    setProgram(db.program);
    setKegiatan(db.kegiatan);
    const t = setInterval(() => setJam(fmtJamSekarang()), 30_000);
    return () => clearInterval(t);
  }, []);

  const today = new Date().toISOString().slice(0, 10);

  const beritaSorted = useMemo(
    () => [...berita].sort((a, b) => b.tanggal.localeCompare(a.tanggal)),
    [berita]
  );

  const kategoriList = useMemo(
    () => ["Semua", ...Array.from(new Set(berita.map((b) => b.kategori)))],
    [berita]
  );

  const beritaFiltered = useMemo(
    () =>
      beritaSorted.filter(
        (b) =>
          (kategori === "Semua" || b.kategori === kategori) &&
          (b.judul + b.ringkasan + b.kategori).toLowerCase().includes(q.toLowerCase())
      ),
    [beritaSorted, q, kategori]
  );

  const featured = beritaFiltered[0];
  const sideHeadlines = beritaFiltered.slice(1, 4);
  const restNews = beritaFiltered.slice(4);

  const programFiltered = useMemo(
    () => program.filter((p) => (p.nama + p.deskripsi).toLowerCase().includes(q.toLowerCase())),
    [program, q]
  );

  const kegiatanFiltered = useMemo(
    () =>
      kegiatan
        .filter((k) =>
          (k.judul + k.deskripsi + k.lokasi).toLowerCase().includes(q.toLowerCase())
        )
        .sort((a, b) => a.tanggal.localeCompare(b.tanggal)),
    [kegiatan, q]
  );
  const upcoming = kegiatanFiltered.filter((k) => k.tanggal >= today);

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Top utility bar */}
      <div className="bg-[oklch(0.16_0.04_270)] text-white/80 text-xs">
        <div className="max-w-7xl mx-auto px-4 h-9 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="hidden sm:inline">
              {new Date().toLocaleDateString("id-ID", {
                weekday: "long",
                day: "numeric",
                month: "long",
                year: "numeric",
              })}
            </span>
            <span className="text-white/40 hidden sm:inline">•</span>
            <span>{jam} WIB</span>
          </div>
          <div className="flex items-center gap-3">
            <span className="hidden md:inline">📞 (021) 000-0000</span>
            <span className="text-white/40 hidden md:inline">•</span>
            <Link to="/login" className="hover:text-white">
              Masuk Pengurus →
            </Link>
          </div>
        </div>
      </div>

      {/* Header */}
      <header className="sticky top-0 z-30 backdrop-blur bg-background/90 border-b border-border shadow-sm">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-3 group">
            <div className="w-10 h-10 rounded-xl bg-primary text-primary-foreground grid place-items-center font-bold font-display text-lg shadow-soft group-hover:scale-105 transition">
              C
            </div>
            <div>
              <div className="font-bold font-display leading-tight">
                Portal <span className="text-primary">Cimuning</span>
              </div>
              <div className="text-[11px] text-muted-foreground -mt-0.5">
                Koperasi Merah Putih
              </div>
            </div>
          </Link>

          <nav className="flex items-center gap-1 text-sm">
            {[
              { id: "semua", label: "Beranda" },
              { id: "berita", label: "Berita" },
              { id: "program", label: "Program" },
              { id: "kegiatan", label: "Kegiatan" },
            ].map((n) => (
              <button
                key={n.id}
                onClick={() => setTab(n.id as typeof tab)}
                className={`px-3 py-1.5 rounded-md transition hidden sm:inline-flex ${
                  tab === n.id
                    ? "bg-primary/10 text-primary font-semibold"
                    : "hover:bg-muted text-foreground/80"
                }`}
              >
                {n.label}
              </button>
            ))}
            <Link
              to="/umkm"
              className="ml-1 hidden md:inline-flex px-3 py-1.5 rounded-md hover:bg-muted text-foreground/80"
            >
              UMKM
            </Link>
            <Link
              to="/login"
              className="ml-1 inline-flex items-center rounded-md bg-primary px-3 py-1.5 text-sm font-medium text-primary-foreground hover:opacity-90"
            >
              Masuk
            </Link>
          </nav>
        </div>

        {/* Breaking news ticker */}
        <div className="border-t border-border bg-card/50 overflow-hidden">
          <div className="max-w-7xl mx-auto flex items-center">
            <div className="shrink-0 bg-primary text-primary-foreground px-3 py-1.5 text-xs font-bold uppercase tracking-wider">
              Terkini
            </div>
            <div className="flex-1 overflow-hidden relative">
              <div className="ticker flex whitespace-nowrap py-1.5 text-sm">
                {[...beritaSorted, ...beritaSorted].map((b, i) => (
                  <span key={i} className="px-6 text-foreground/80">
                    <span className="text-primary mr-2">●</span>
                    {b.judul}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* HERO with featured story */}
      {(tab === "semua" || tab === "berita") && featured && (
        <section className="border-b border-border bg-gradient-to-b from-muted/40 to-transparent">
          <div className="max-w-7xl mx-auto px-4 py-8 grid lg:grid-cols-3 gap-6">
            {/* Featured */}
            <article className="lg:col-span-2 group cursor-pointer">
              <div className="relative h-72 sm:h-96 rounded-2xl overflow-hidden bg-gradient-to-br from-primary via-primary/70 to-accent">
                <div className="absolute inset-0 opacity-30 mix-blend-overlay bg-[radial-gradient(circle_at_30%_20%,_white,_transparent_60%)]" />
                <div className="absolute top-5 left-5 flex items-center gap-2">
                  <span className="bg-white/95 text-primary text-[11px] font-bold px-2 py-1 rounded uppercase tracking-wider">
                    {featured.kategori}
                  </span>
                  <span className="bg-black/40 backdrop-blur text-white text-[11px] px-2 py-1 rounded">
                    Headline
                  </span>
                </div>
                <div className="absolute bottom-0 inset-x-0 p-6 sm:p-8 text-white bg-gradient-to-t from-black/80 via-black/40 to-transparent">
                  <h1 className="text-2xl sm:text-4xl font-bold font-display leading-tight group-hover:text-primary-foreground/90 transition">
                    {featured.judul}
                  </h1>
                  <p className="mt-2 text-sm sm:text-base text-white/85 line-clamp-2 max-w-3xl">
                    {featured.ringkasan}
                  </p>
                  <div className="mt-3 text-xs text-white/70">
                    Oleh {featured.penulis} • {fmtTanggal(featured.tanggal)}
                  </div>
                </div>
              </div>
            </article>

            {/* Side headlines */}
            <div className="space-y-3">
              <div className="text-xs font-bold uppercase tracking-widest text-primary px-1">
                Berita Pilihan
              </div>
              {sideHeadlines.map((b, i) => (
                <article
                  key={b.id}
                  className="group flex gap-3 p-3 rounded-xl border border-border bg-card hover:shadow-md hover:border-primary/30 transition cursor-pointer"
                >
                  <div className="shrink-0 w-12 h-12 rounded-lg bg-primary/10 text-primary grid place-items-center font-bold font-display">
                    {String(i + 1).padStart(2, "0")}
                  </div>
                  <div className="min-w-0">
                    <div className="text-[10px] font-semibold uppercase tracking-wider text-primary">
                      {b.kategori}
                    </div>
                    <h3 className="font-semibold text-sm leading-snug line-clamp-2 group-hover:text-primary transition">
                      {b.judul}
                    </h3>
                    <div className="mt-1 text-[11px] text-muted-foreground">
                      {fmtTanggal(b.tanggal)}
                    </div>
                  </div>
                </article>
              ))}
              {sideHeadlines.length === 0 && (
                <div className="text-sm text-muted-foreground p-3">
                  Belum ada berita pilihan lain.
                </div>
              )}
            </div>
          </div>
        </section>
      )}

      {/* Stats strip */}
      <div className="bg-card border-b border-border">
        <div className="max-w-7xl mx-auto px-4 py-4 grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[
            { l: "Total Berita", v: berita.length, e: "📰" },
            { l: "Program Aktif", v: program.filter((p) => p.status === "Berjalan").length, e: "🎯" },
            { l: "Agenda Akan Datang", v: upcoming.length, e: "📅" },
            { l: "UMKM Mitra", v: 12, e: "🛍️" },
          ].map((s) => (
            <div key={s.l} className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-primary/10 text-primary grid place-items-center text-xl">
                {s.e}
              </div>
              <div>
                <div className="text-lg font-bold font-display leading-none">{s.v}</div>
                <div className="text-[11px] text-muted-foreground mt-0.5">{s.l}</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Filter bar */}
      <div className="sticky top-16 z-20 bg-background/90 backdrop-blur border-b border-border">
        <div className="max-w-7xl mx-auto px-4 py-3 flex flex-col sm:flex-row gap-3 sm:items-center sm:justify-between">
          <div className="flex flex-wrap gap-1.5 overflow-x-auto">
            {kategoriList.map((k) => (
              <button
                key={k}
                onClick={() => setKategori(k)}
                className={`px-3 py-1.5 rounded-full text-xs font-medium border transition ${
                  kategori === k
                    ? "bg-primary text-primary-foreground border-primary"
                    : "bg-card border-border text-foreground/70 hover:border-primary/40"
                }`}
              >
                {k}
              </button>
            ))}
          </div>
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="🔍  Cari berita, program, kegiatan…"
            className="w-full sm:w-80 rounded-md border border-border bg-card px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/40"
          />
        </div>
      </div>

      <main className="max-w-7xl mx-auto px-4 py-10 space-y-16">
        {/* Berita grid */}
        {(tab === "semua" || tab === "berita") && (
          <section id="berita">
            <SectionHeader
              eyebrow="📰 Berita Terbaru"
              title="Kabar dari Cimuning"
              desc="Update terkini seputar pemerintahan, sosial, dan pembangunan desa."
            />
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 mt-6">
              {restNews.length === 0 && featured == null && (
                <Empty label="Belum ada berita." />
              )}
              {restNews.map((b, i) => (
                <article
                  key={b.id}
                  style={{ animationDelay: `${i * 60}ms` }}
                  className="reveal-up group rounded-xl border border-border bg-card overflow-hidden hover:shadow-lg hover:-translate-y-1 transition cursor-pointer"
                >
                  <div className="h-40 relative bg-gradient-to-br from-primary/20 via-primary/5 to-accent/20 grid place-items-center text-6xl">
                    <span className="float-slow">
                      {b.kategori === "Pengumuman"
                        ? "📢"
                        : b.kategori === "Pembangunan"
                          ? "🏗️"
                          : b.kategori === "Sosial"
                            ? "🤝"
                            : "📰"}
                    </span>
                    <span className="absolute top-3 left-3 bg-card/95 backdrop-blur text-[10px] font-bold uppercase tracking-wider text-primary px-2 py-1 rounded">
                      {b.kategori}
                    </span>
                  </div>
                  <div className="p-5">
                    <h3 className="font-bold font-display group-hover:text-primary transition leading-snug line-clamp-2">
                      {b.judul}
                    </h3>
                    <p className="mt-2 text-sm text-muted-foreground line-clamp-3">
                      {b.ringkasan}
                    </p>
                    <div className="mt-4 flex items-center justify-between text-xs text-muted-foreground border-t border-border pt-3">
                      <span>{b.penulis}</span>
                      <span>{fmtTanggal(b.tanggal)}</span>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </section>
        )}

        {/* Program */}
        {(tab === "semua" || tab === "program") && (
          <section id="program">
            <SectionHeader
              eyebrow="🎯 Program Unggulan"
              title="Program Desa Cimuning"
              desc="Inisiatif pemberdayaan masyarakat dari pemerintah desa & koperasi."
            />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mt-6">
              {programFiltered.length === 0 && <Empty label="Belum ada program." />}
              {programFiltered.map((p, i) => (
                <div
                  key={p.id}
                  style={{ animationDelay: `${i * 60}ms` }}
                  className="reveal-up rounded-xl border border-border bg-card p-5 flex gap-4 hover:shadow-md hover:border-primary/30 transition"
                >
                  <div className="text-4xl shrink-0 w-14 h-14 rounded-xl bg-primary/5 grid place-items-center">
                    {p.icon}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="font-bold font-display">{p.nama}</h3>
                      <StatusBadge status={p.status} />
                    </div>
                    <p className="mt-1 text-sm text-muted-foreground">{p.deskripsi}</p>
                    <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
                      <span>📆 {p.periode}</span>
                      <span>👤 {p.penanggungJawab}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Kegiatan */}
        {(tab === "semua" || tab === "kegiatan") && (
          <section id="kegiatan">
            <SectionHeader
              eyebrow="📅 Agenda Warga"
              title="Kegiatan Desa Cimuning"
              desc="Agenda kegiatan rutin & acara desa yang akan datang."
            />
            <div className="mt-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {kegiatanFiltered.length === 0 && <Empty label="Belum ada kegiatan." />}
              {kegiatanFiltered.map((k, i) => {
                const upcomingFlag = k.tanggal >= today;
                const d = new Date(k.tanggal);
                return (
                  <div
                    key={k.id}
                    style={{ animationDelay: `${i * 50}ms` }}
                    className={`reveal-up rounded-xl border bg-card p-4 flex gap-4 hover:shadow-md transition ${
                      upcomingFlag ? "border-primary/30" : "border-border opacity-80"
                    }`}
                  >
                    <div className="shrink-0 text-center w-14">
                      <div className="rounded-md bg-primary text-primary-foreground py-1">
                        <div className="text-[10px] uppercase tracking-wide">
                          {d.toLocaleDateString("id-ID", { month: "short" })}
                        </div>
                        <div className="text-xl font-bold font-display leading-none">
                          {d.getDate()}
                        </div>
                      </div>
                      <div className="text-[10px] text-muted-foreground mt-1">
                        {d.getFullYear()}
                      </div>
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-[10px] font-medium px-1.5 py-0.5 rounded bg-accent/10 text-accent">
                          {k.kategori}
                        </span>
                        {upcomingFlag && (
                          <span className="text-[10px] font-medium px-1.5 py-0.5 rounded bg-primary/10 text-primary">
                            Akan Datang
                          </span>
                        )}
                      </div>
                      <h3 className="mt-1 font-semibold leading-snug">{k.judul}</h3>
                      <p className="mt-1 text-xs text-muted-foreground line-clamp-2">
                        {k.deskripsi}
                      </p>
                      <div className="mt-2 text-xs text-muted-foreground space-y-0.5">
                        <div>🕒 {k.waktu}</div>
                        <div>📍 {k.lokasi}</div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* CTA */}
        <section className="rounded-2xl overflow-hidden relative bg-[oklch(0.16_0.04_270)] text-white">
          <div className="absolute inset-0 opacity-50 bg-gradient-to-br from-primary/40 via-transparent to-accent/30" />
          <div className="relative p-8 sm:p-12 grid md:grid-cols-2 gap-6 items-center">
            <div>
              <div className="text-xs font-semibold uppercase tracking-widest text-primary-foreground/70">
                Bergabung
              </div>
              <h2 className="mt-2 text-2xl sm:text-3xl font-bold font-display">
                Jadi bagian dari Koperasi Merah Putih Cimuning
              </h2>
              <p className="mt-2 text-white/70 text-sm max-w-lg">
                Daftarkan UMKM Anda atau ajukan keanggotaan koperasi untuk akses
                simpan-pinjam, pelatihan, dan promosi gratis.
              </p>
            </div>
            <div className="flex flex-wrap gap-3 md:justify-end">
              <Link
                to="/umkm/daftar"
                className="rounded-md bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground hover:opacity-90"
              >
                Daftar UMKM
              </Link>
              <Link
                to="/login"
                className="rounded-md border border-white/30 px-5 py-2.5 text-sm font-semibold text-white hover:bg-white/10"
              >
                Login Anggota
              </Link>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-border bg-[oklch(0.16_0.04_270)] text-white/80 mt-10">
        <div className="max-w-7xl mx-auto px-4 py-10 grid sm:grid-cols-4 gap-6 text-sm">
          <div className="sm:col-span-2">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-primary text-primary-foreground grid place-items-center font-bold font-display">
                C
              </div>
              <div>
                <div className="font-bold font-display text-white">Desa Cimuning</div>
                <div className="text-[11px] text-white/50">Koperasi Merah Putih</div>
              </div>
            </div>
            <p className="mt-3 text-white/60 max-w-md">
              Portal resmi informasi Desa Cimuning. Bersama membangun desa yang
              sejahtera, mandiri, dan berkelanjutan.
            </p>
          </div>
          <div>
            <div className="font-semibold mb-2 text-white">Navigasi</div>
            <ul className="space-y-1.5 text-white/60">
              <li><button onClick={() => setTab("berita")} className="hover:text-primary">Berita</button></li>
              <li><button onClick={() => setTab("program")} className="hover:text-primary">Program</button></li>
              <li><button onClick={() => setTab("kegiatan")} className="hover:text-primary">Kegiatan</button></li>
              <li><Link to="/umkm" className="hover:text-primary">Direktori UMKM</Link></li>
            </ul>
          </div>
          <div>
            <div className="font-semibold mb-2 text-white">Kontak</div>
            <ul className="space-y-1.5 text-white/60">
              <li>📍 Kantor Desa Cimuning</li>
              <li>📞 (021) 000-0000</li>
              <li>✉️ info@cimuning.desa.id</li>
            </ul>
          </div>
        </div>
        <div className="border-t border-white/10 py-4 text-center text-xs text-white/50">
          © {new Date().getFullYear()} Koperasi Merah Putih · Desa Cimuning. All rights reserved.
        </div>
      </footer>
    </div>
  );
}

function SectionHeader({
  eyebrow,
  title,
  desc,
}: {
  eyebrow: string;
  title: string;
  desc?: string;
}) {
  return (
    <div className="flex items-end justify-between gap-4 flex-wrap border-b border-border pb-3">
      <div>
        <div className="text-xs font-bold uppercase tracking-widest text-primary">
          {eyebrow}
        </div>
        <h2 className="text-2xl sm:text-3xl font-bold font-display mt-1">{title}</h2>
        {desc && <p className="text-sm text-muted-foreground mt-1 max-w-2xl">{desc}</p>}
      </div>
    </div>
  );
}

function StatusBadge({ status }: { status: Program["status"] }) {
  const cls =
    status === "Berjalan"
      ? "bg-success/10 text-success"
      : status === "Akan Datang"
        ? "bg-warning/15 text-warning-foreground"
        : "bg-muted text-muted-foreground";
  return (
    <span className={`text-[10px] font-medium px-1.5 py-0.5 rounded ${cls}`}>
      {status}
    </span>
  );
}

function Empty({ label }: { label: string }) {
  return (
    <div className="col-span-full text-center text-sm text-muted-foreground py-10 border border-dashed border-border rounded-xl">
      {label}
    </div>
  );
}
