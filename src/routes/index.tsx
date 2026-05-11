import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { loadDB, type Berita, type Program, type Kegiatan } from "@/lib/storage";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Portal Desa Cimuning — Koperasi Merah Putih" },
      {
        name: "description",
        content:
          "Berita, program, dan kegiatan terbaru Desa Cimuning bersama Koperasi Merah Putih.",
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

function PublicHome() {
  const [berita, setBerita] = useState<Berita[]>([]);
  const [program, setProgram] = useState<Program[]>([]);
  const [kegiatan, setKegiatan] = useState<Kegiatan[]>([]);
  const [tab, setTab] = useState<"semua" | "berita" | "program" | "kegiatan">(
    "semua"
  );
  const [q, setQ] = useState("");

  useEffect(() => {
    const db = loadDB();
    setBerita(db.berita);
    setProgram(db.program);
    setKegiatan(db.kegiatan);
  }, []);

  const beritaFiltered = useMemo(
    () =>
      berita.filter((b) =>
        (b.judul + b.ringkasan + b.kategori).toLowerCase().includes(q.toLowerCase())
      ),
    [berita, q]
  );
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

  const upcoming = kegiatanFiltered.filter((k) => k.tanggal >= new Date().toISOString().slice(0, 10));

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Header */}
      <header className="sticky top-0 z-30 backdrop-blur bg-background/85 border-b border-border">
        <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-primary text-primary-foreground grid place-items-center font-bold font-display">
              C
            </div>
            <div>
              <div className="font-bold font-display leading-tight">Desa Cimuning</div>
              <div className="text-[11px] text-muted-foreground -mt-0.5">
                Koperasi Merah Putih
              </div>
            </div>
          </div>
          <nav className="flex items-center gap-1 sm:gap-2 text-sm">
            <a href="#berita" className="px-3 py-1.5 rounded-md hover:bg-muted hidden sm:inline">
              Berita
            </a>
            <a href="#program" className="px-3 py-1.5 rounded-md hover:bg-muted hidden sm:inline">
              Program
            </a>
            <a href="#kegiatan" className="px-3 py-1.5 rounded-md hover:bg-muted hidden sm:inline">
              Kegiatan
            </a>
            <Link
              to="/login"
              className="ml-1 inline-flex items-center rounded-md bg-primary px-3 py-1.5 text-sm font-medium text-primary-foreground hover:opacity-90"
            >
              Masuk
            </Link>
          </nav>
        </div>
      </header>

      {/* Hero */}
      <section className="relative overflow-hidden border-b border-border">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/15 via-background to-accent/10" />
        <div className="relative max-w-6xl mx-auto px-4 py-12 sm:py-16">
          <div className="inline-flex items-center gap-2 rounded-full bg-primary/10 text-primary px-3 py-1 text-xs font-medium">
            <span className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />
            Portal Resmi Warga
          </div>
          <h1 className="mt-4 text-3xl sm:text-5xl font-bold font-display leading-tight">
            Selamat Datang di <span className="text-primary">Desa Cimuning</span>
          </h1>
          <p className="mt-3 max-w-2xl text-muted-foreground">
            Pusat informasi terkini seputar berita, program pembangunan, dan kegiatan
            warga bersama Koperasi Merah Putih Cimuning.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <a
              href="#berita"
              className="inline-flex items-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:opacity-90"
            >
              Lihat Berita Terbaru
            </a>
            <Link
              to="/umkm"
              className="inline-flex items-center rounded-md border border-border bg-card px-4 py-2 text-sm font-medium hover:bg-muted"
            >
              Direktori UMKM
            </Link>
          </div>

          {/* Stats */}
          <div className="mt-10 grid grid-cols-2 sm:grid-cols-4 gap-3">
            {[
              { l: "Berita", v: berita.length, e: "📰" },
              { l: "Program", v: program.length, e: "🎯" },
              { l: "Kegiatan", v: kegiatan.length, e: "📅" },
              { l: "Akan Datang", v: upcoming.length, e: "⏰" },
            ].map((s) => (
              <div
                key={s.l}
                className="rounded-xl border border-border bg-card/70 backdrop-blur p-4"
              >
                <div className="text-2xl">{s.e}</div>
                <div className="mt-1 text-2xl font-bold font-display">{s.v}</div>
                <div className="text-xs text-muted-foreground">{s.l}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Search + Tabs */}
      <div className="sticky top-16 z-20 bg-background/85 backdrop-blur border-b border-border">
        <div className="max-w-6xl mx-auto px-4 py-3 flex flex-col sm:flex-row gap-3 sm:items-center sm:justify-between">
          <div className="flex flex-wrap gap-1 bg-muted rounded-lg p-1">
            {(["semua", "berita", "program", "kegiatan"] as const).map((t) => (
              <button
                key={t}
                onClick={() => setTab(t)}
                className={`px-3 py-1.5 rounded-md text-sm capitalize transition ${
                  tab === t
                    ? "bg-card shadow-sm font-medium"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {t}
              </button>
            ))}
          </div>
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Cari berita, program, kegiatan..."
            className="w-full sm:w-72 rounded-md border border-border bg-card px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/40"
          />
        </div>
      </div>

      <main className="max-w-6xl mx-auto px-4 py-10 space-y-14">
        {/* Berita */}
        {(tab === "semua" || tab === "berita") && (
          <section id="berita">
            <SectionHeader
              eyebrow="📰 Informasi Terkini"
              title="Berita Desa Cimuning"
              desc="Kabar terbaru seputar pemerintahan, sosial, dan pembangunan desa."
            />
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 mt-6">
              {beritaFiltered.length === 0 && <Empty label="Belum ada berita." />}
              {beritaFiltered.map((b) => (
                <article
                  key={b.id}
                  className="group rounded-xl border border-border bg-card overflow-hidden hover:shadow-lg hover:-translate-y-0.5 transition"
                >
                  <div className="h-32 bg-gradient-to-br from-primary/20 via-primary/5 to-accent/10 grid place-items-center text-5xl">
                    {b.kategori === "Pengumuman"
                      ? "📢"
                      : b.kategori === "Pembangunan"
                        ? "🏗️"
                        : b.kategori === "Sosial"
                          ? "🤝"
                          : "📰"}
                  </div>
                  <div className="p-5">
                    <div className="flex items-center gap-2 text-xs">
                      <span className="px-2 py-0.5 rounded-full bg-primary/10 text-primary font-medium">
                        {b.kategori}
                      </span>
                      <span className="text-muted-foreground">{fmtTanggal(b.tanggal)}</span>
                    </div>
                    <h3 className="mt-2 font-bold font-display group-hover:text-primary transition leading-snug">
                      {b.judul}
                    </h3>
                    <p className="mt-2 text-sm text-muted-foreground line-clamp-3">
                      {b.ringkasan}
                    </p>
                    <div className="mt-3 text-xs text-muted-foreground">
                      Oleh {b.penulis}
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
              desc="Program pemberdayaan dan pelayanan untuk seluruh warga."
            />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mt-6">
              {programFiltered.length === 0 && <Empty label="Belum ada program." />}
              {programFiltered.map((p) => (
                <div
                  key={p.id}
                  className="rounded-xl border border-border bg-card p-5 flex gap-4 hover:shadow-md transition"
                >
                  <div className="text-4xl shrink-0">{p.icon}</div>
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
              desc="Agenda kegiatan rutin dan acara desa yang akan datang."
            />
            <div className="mt-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {kegiatanFiltered.length === 0 && <Empty label="Belum ada kegiatan." />}
              {kegiatanFiltered.map((k) => {
                const upcomingFlag = k.tanggal >= new Date().toISOString().slice(0, 10);
                const d = new Date(k.tanggal);
                return (
                  <div
                    key={k.id}
                    className={`rounded-xl border bg-card p-4 flex gap-4 ${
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
      </main>

      {/* Footer */}
      <footer className="border-t border-border bg-card mt-10">
        <div className="max-w-6xl mx-auto px-4 py-8 grid sm:grid-cols-3 gap-6 text-sm">
          <div>
            <div className="font-bold font-display">Desa Cimuning</div>
            <p className="text-muted-foreground mt-1">
              Bersama Koperasi Merah Putih membangun desa yang sejahtera, mandiri, dan
              berkelanjutan.
            </p>
          </div>
          <div>
            <div className="font-semibold mb-2">Tautan Cepat</div>
            <ul className="space-y-1 text-muted-foreground">
              <li><a href="#berita" className="hover:text-primary">Berita</a></li>
              <li><a href="#program" className="hover:text-primary">Program</a></li>
              <li><a href="#kegiatan" className="hover:text-primary">Kegiatan</a></li>
              <li><Link to="/umkm" className="hover:text-primary">Direktori UMKM</Link></li>
            </ul>
          </div>
          <div>
            <div className="font-semibold mb-2">Kontak</div>
            <ul className="space-y-1 text-muted-foreground">
              <li>📍 Kantor Desa Cimuning, Bekasi</li>
              <li>📞 (021) 000-0000</li>
              <li>✉️ info@cimuning.desa.id</li>
            </ul>
          </div>
        </div>
        <div className="border-t border-border py-4 text-center text-xs text-muted-foreground">
          © {new Date().getFullYear()} Koperasi Merah Putih · Desa Cimuning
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
    <div className="flex items-end justify-between gap-4 flex-wrap">
      <div>
        <div className="text-xs font-medium text-primary">{eyebrow}</div>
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
