import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { fmtRp, loadDB, type Berita, type Program, type Kegiatan, type UMKM } from "@/lib/storage";
import logo from "@/assets/logo-cimuning.png";
import {
  Bell,
  Building2,
  CalendarDays,
  ChevronRight,
  Clock,
  Dot,
  Flame,
  HandHeart,
  Hammer,
  HeartPulse,
  LogIn,
  MessageCircle,
  MapPin,
  Megaphone,
  Newspaper,
  PartyPopper,
  Phone,
  Recycle,
  Search,
  ShoppingBag,
  Sparkles,
  Sprout,
  Store,
  Target,
  TrendingUp,
  Trophy,
  UserPlus,
  Users,
  UsersRound,
} from "lucide-react";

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
const portalTabs = [
  { id: "semua", label: "Beranda" },
  { id: "berita", label: "Berita" },
  { id: "program", label: "Program" },
  { id: "kegiatan", label: "Kegiatan" },
] as const;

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
      className={`fixed inset-0 z-[100] grid place-items-center bg-black text-white ${
        fading ? "splash-fade-out" : ""
      }`}
    >
      <div className="absolute inset-0 opacity-50 bg-gradient-to-br from-primary/40 via-transparent to-primary/10" />
      <div className="relative text-center px-6">
        <div className="splash-logo">
          <img
            src={logo}
            alt="Cimuning"
            className="mx-auto h-24 w-24 drop-shadow-[0_8px_24px_rgba(220,0,0,0.4)]"
            width={96}
            height={96}
          />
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

const beritaIcon = (k: Berita["kategori"]) =>
  k === "Pengumuman" ? Megaphone
    : k === "Pembangunan" ? Hammer
      : k === "Sosial" ? HandHeart
        : Newspaper;

const programIconMap: Record<string, React.ComponentType<{ size?: number; className?: string }>> = {
  "🏥": HeartPulse,
  "🛍️": ShoppingBag,
  "🎓": Trophy,
  "♻️": Recycle,
  "🌾": Sprout,
};
const programIcon = (raw: string) => programIconMap[raw] ?? Sparkles;

const kegiatanIcon = (k: Kegiatan["kategori"]) =>
  k === "Gotong Royong" ? UsersRound
    : k === "Posyandu" ? HeartPulse
      : k === "Rapat" ? Users
        : k === "Pelatihan" ? Sparkles
          : k === "Olahraga" ? TrendingUp
            : PartyPopper;

function useCountdown(targetIso: string | null) {
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);
  if (!targetIso) return null;
  const target = new Date(targetIso + "T00:00:00").getTime();
  const diff = Math.max(0, target - now);
  const d = Math.floor(diff / 86_400_000);
  const h = Math.floor((diff % 86_400_000) / 3_600_000);
  const m = Math.floor((diff % 3_600_000) / 60_000);
  const s = Math.floor((diff % 60_000) / 1000);
  return { d, h, m, s, finished: diff === 0 };
}

function NewsDashboard() {
  const [berita, setBerita] = useState<Berita[]>([]);
  const [program, setProgram] = useState<Program[]>([]);
  const [kegiatan, setKegiatan] = useState<Kegiatan[]>([]);
  const [umkm, setUmkm] = useState<UMKM[]>([]);
  const [tab, setTab] = useState<"semua" | "berita" | "program" | "kegiatan">("semua");
  const [kategori, setKategori] = useState<string>("Semua");
  const [q, setQ] = useState("");
  const [jam, setJam] = useState(fmtJamSekarang());

  useEffect(() => {
    const db = loadDB();
    setBerita(db.berita);
    setProgram(db.program);
    setKegiatan(db.kegiatan);
    setUmkm(db.umkm);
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
  const activeUmkm = useMemo(
    () =>
      umkm
        .filter((u) => u.status === "Aktif")
        .filter((u) => (u.nama + u.pemilik + u.kategori + u.lokasi + u.deskripsi).toLowerCase().includes(q.toLowerCase())),
    [umkm, q]
  );

  const banner =
    kegiatan.find((k) => k.highlight && k.tanggal >= today) ||
    kegiatan
      .filter((k) => k.tanggal >= today)
      .sort((a, b) => a.tanggal.localeCompare(b.tanggal))[0] ||
    null;
  const countdown = useCountdown(banner?.tanggal ?? null);
  const showUmkmSection = () => {
    setTab("semua");
    window.requestAnimationFrame(() => {
      document.getElementById("umkm-cimuning")?.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  };

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Top utility bar */}
      <div className="bg-black text-white/80 text-xs">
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
            <Dot size={12} className="text-white/30 hidden sm:inline" />
            <span className="inline-flex items-center gap-1">
              <Clock size={12} /> {jam} WIB
            </span>
          </div>
          <div className="flex items-center gap-3">
            <span className="hidden md:inline-flex items-center gap-1">
              <Phone size={12} /> (021) 000-0000
            </span>
            <Dot size={12} className="text-white/30 hidden md:inline" />
            <Link to="/login" className="hover:text-primary inline-flex items-center gap-1">
              <LogIn size={12} /> Login Anggota
            </Link>
          </div>
        </div>
      </div>

      {/* Header */}
      <header className="sticky top-0 z-30 backdrop-blur bg-background/95 border-b border-border shadow-sm">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-3 group">
            <img
              src={logo}
              alt="Cimuning"
              className="h-10 w-10 group-hover:scale-105 transition"
              width={40}
              height={40}
            />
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
            {portalTabs.map((n) => (
              <button
                type="button"
                key={n.id}
                onClick={() => setTab(n.id as typeof tab)}
                aria-pressed={tab === n.id}
                className={`px-3 py-1.5 rounded-md transition hidden sm:inline-flex ${
                  tab === n.id
                    ? "bg-primary/10 text-primary font-semibold"
                    : "hover:bg-muted text-foreground/80"
                }`}
              >
                {n.label}
              </button>
            ))}
            <button
              type="button"
              onClick={showUmkmSection}
              className="ml-1 hidden rounded-md px-3 py-1.5 text-foreground/80 hover:bg-muted md:inline-flex"
            >
              UMKM
            </button>
            <Link
              to="/login"
              className="ml-1 inline-flex items-center gap-1.5 rounded-md bg-primary px-3 py-1.5 text-sm font-medium text-primary-foreground hover:opacity-90"
            >
              <LogIn size={14} /> Login Anggota
            </Link>
          </nav>
        </div>

        <div className="border-t border-border bg-card/95 px-3 py-2 sm:hidden">
          <div className="grid grid-cols-4 gap-1">
            {portalTabs.map((n) => (
              <button
                type="button"
                key={n.id}
                onClick={() => setTab(n.id as typeof tab)}
                aria-pressed={tab === n.id}
                className={`min-h-10 rounded-md px-2 text-xs font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 ${
                  tab === n.id
                    ? "bg-primary text-primary-foreground"
                    : "bg-background text-foreground/75 hover:bg-muted"
                }`}
              >
                {n.label}
              </button>
            ))}
          </div>
        </div>

        {/* Breaking news ticker */}
        <div className="border-t border-border bg-card overflow-hidden">
          <div className="max-w-7xl mx-auto flex items-center">
            <div className="shrink-0 bg-primary text-primary-foreground px-3 py-1.5 text-xs font-bold uppercase tracking-wider inline-flex items-center gap-1.5">
              <Flame size={12} /> Terkini
            </div>
            <div className="flex-1 overflow-hidden relative">
              <div className="ticker flex whitespace-nowrap py-1.5 text-sm">
                {[...beritaSorted, ...beritaSorted].map((b, i) => (
                  <span key={i} className="px-6 text-foreground/80 inline-flex items-center gap-2">
                    <Dot size={20} className="text-primary -mx-2" />
                    {b.judul}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Countdown Banner */}
      {banner && countdown && !countdown.finished && (
        <section className="bg-black text-white relative overflow-hidden">
          {banner.banner && (
            <img
              src={banner.banner}
              alt={banner.judul}
              className="absolute inset-0 w-full h-full object-cover opacity-25"
            />
          )}
          <div className="absolute inset-0 bg-gradient-to-r from-black via-black/85 to-black/40" />
          <div className="relative max-w-7xl mx-auto px-4 py-6 sm:py-8 grid sm:grid-cols-[1fr_auto] gap-6 items-center">
            <div>
              <div className="inline-flex items-center gap-1.5 text-[11px] uppercase tracking-widest text-primary font-bold">
                <Bell size={12} /> Akan Datang
              </div>
              <h2 className="mt-1 text-xl sm:text-3xl font-bold font-display leading-tight">
                {banner.judul}
              </h2>
              <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs sm:text-sm text-white/70">
                <span className="inline-flex items-center gap-1.5">
                  <CalendarDays size={14} /> {fmtTanggal(banner.tanggal)}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Clock size={14} /> {banner.waktu}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <MapPin size={14} /> {banner.lokasi}
                </span>
              </div>
            </div>
            <div className="grid grid-cols-4 gap-2 sm:gap-3">
              {[
                { l: "Hari", v: countdown.d },
                { l: "Jam", v: countdown.h },
                { l: "Menit", v: countdown.m },
                { l: "Detik", v: countdown.s },
              ].map((t) => (
                <div
                  key={t.l}
                  className="bg-white/10 backdrop-blur border border-white/15 rounded-lg w-14 sm:w-20 py-2 sm:py-3 text-center"
                >
                  <div className="text-xl sm:text-3xl font-bold font-display tabular-nums">
                    {String(t.v).padStart(2, "0")}
                  </div>
                  <div className="text-[10px] uppercase tracking-wider text-white/60">{t.l}</div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* HERO with featured story */}
      {(tab === "semua" || tab === "berita") && featured && (
        <section className="border-b border-border bg-gradient-to-b from-muted/40 to-transparent">
          <div className="max-w-7xl mx-auto px-4 py-8 grid lg:grid-cols-3 gap-6">
            {/* Featured */}
            <article className="lg:col-span-2 group cursor-pointer">
              <div className="relative h-72 sm:h-96 rounded-2xl overflow-hidden bg-black">
                {featured.gambar ? (
                  <img
                    src={featured.gambar}
                    alt={featured.judul}
                    className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition duration-700"
                  />
                ) : (
                  <div className="absolute inset-0 bg-gradient-to-br from-primary via-primary/70 to-black" />
                )}
                <div className="absolute top-5 left-5 flex items-center gap-2">
                  <span className="bg-white/95 text-primary text-[11px] font-bold px-2 py-1 rounded uppercase tracking-wider">
                    {featured.kategori}
                  </span>
                  <span className="bg-black/60 backdrop-blur text-white text-[11px] px-2 py-1 rounded inline-flex items-center gap-1">
                    <Flame size={11} /> Headline
                  </span>
                </div>
                <div className="absolute bottom-0 inset-x-0 p-6 sm:p-8 text-white bg-gradient-to-t from-black/90 via-black/50 to-transparent">
                  <h1 className="text-2xl sm:text-4xl font-bold font-display leading-tight">
                    {featured.judul}
                  </h1>
                  <p className="mt-2 text-sm sm:text-base text-white/85 line-clamp-2 max-w-3xl">
                    {featured.ringkasan}
                  </p>
                  <div className="mt-3 text-xs text-white/70">
                    Oleh {featured.penulis} · {fmtTanggal(featured.tanggal)}
                  </div>
                </div>
              </div>
            </article>

            {/* Side headlines */}
            <div className="space-y-3">
              <div className="text-xs font-bold uppercase tracking-widest text-primary px-1 inline-flex items-center gap-1.5">
                <Sparkles size={12} /> Berita Pilihan
              </div>
              {sideHeadlines.map((b, i) => {
                const Icon = beritaIcon(b.kategori);
                return (
                  <article
                    key={b.id}
                    className="group flex gap-3 p-3 rounded-xl border border-border bg-card hover:shadow-md hover:border-primary/30 transition cursor-pointer"
                  >
                    {b.gambar ? (
                      <img src={b.gambar} alt={b.judul} className="shrink-0 w-16 h-16 rounded-lg object-cover" />
                    ) : (
                      <div className="shrink-0 w-16 h-16 rounded-lg bg-primary/10 text-primary grid place-items-center">
                        <Icon size={22} />
                      </div>
                    )}
                    <div className="min-w-0">
                      <div className="text-[10px] font-semibold uppercase tracking-wider text-primary">
                        #{String(i + 1).padStart(2, "0")} · {b.kategori}
                      </div>
                      <h3 className="font-semibold text-sm leading-snug line-clamp-2 group-hover:text-primary transition">
                        {b.judul}
                      </h3>
                      <div className="mt-1 text-[11px] text-muted-foreground">
                        {fmtTanggal(b.tanggal)}
                      </div>
                    </div>
                  </article>
                );
              })}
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
            { l: "Total Berita", v: berita.length, icon: Newspaper },
            { l: "Program Aktif", v: program.filter((p) => p.status === "Berjalan").length, icon: Target },
            { l: "Agenda Akan Datang", v: upcoming.length, icon: CalendarDays },
            { l: "UMKM Mitra", v: activeUmkm.length, icon: Store },
          ].map((s) => (
            <div key={s.l} className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-primary/10 text-primary grid place-items-center">
                <s.icon size={18} />
              </div>
              <div>
                <div className="text-lg font-bold font-display leading-none">{s.v}</div>
                <div className="text-[11px] text-muted-foreground mt-0.5">{s.l}</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <section className="border-b border-border bg-card/60">
        <div className="mx-auto max-w-7xl px-4 py-5">
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-6">
            <button
              type="button"
              onClick={() => setTab("berita")}
              className="group rounded-lg border border-border bg-background p-4 text-left transition hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50"
              aria-label="Lihat berita terbaru Desa Cimuning"
            >
              <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <Newspaper size={20} aria-hidden="true" />
              </span>
              <div className="mt-3 flex items-center justify-between gap-2">
                <span className="font-semibold">Baca berita</span>
                <ChevronRight size={16} className="text-muted-foreground transition group-hover:translate-x-0.5 group-hover:text-primary" />
              </div>
              <div className="mt-1 text-xs leading-relaxed text-muted-foreground">Kabar dan pengumuman terbaru.</div>
            </button>
            <button
              type="button"
              onClick={() => setTab("program")}
              className="group rounded-lg border border-border bg-background p-4 text-left transition hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50"
              aria-label="Lihat program Desa Cimuning"
            >
              <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <Target size={20} aria-hidden="true" />
              </span>
              <div className="mt-3 flex items-center justify-between gap-2">
                <span className="font-semibold">Program desa</span>
                <ChevronRight size={16} className="text-muted-foreground transition group-hover:translate-x-0.5 group-hover:text-primary" />
              </div>
              <div className="mt-1 text-xs leading-relaxed text-muted-foreground">Info layanan dan pemberdayaan.</div>
            </button>
            <button
              type="button"
              onClick={() => setTab("kegiatan")}
              className="group rounded-lg border border-border bg-background p-4 text-left transition hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50"
              aria-label="Lihat agenda kegiatan Desa Cimuning"
            >
              <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <CalendarDays size={20} aria-hidden="true" />
              </span>
              <div className="mt-3 flex items-center justify-between gap-2">
                <span className="font-semibold">Agenda warga</span>
                <ChevronRight size={16} className="text-muted-foreground transition group-hover:translate-x-0.5 group-hover:text-primary" />
              </div>
              <div className="mt-1 text-xs leading-relaxed text-muted-foreground">Jadwal kegiatan yang akan datang.</div>
            </button>
            <button
              type="button"
              onClick={showUmkmSection}
              className="group rounded-lg border border-border bg-background p-4 text-left transition hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50"
              aria-label="Lihat daftar UMKM Cimuning"
            >
              <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <Store size={20} aria-hidden="true" />
              </span>
              <div className="mt-3 flex items-center justify-between gap-2">
                <span className="font-semibold">UMKM Cimuning</span>
                <ChevronRight size={16} className="text-muted-foreground transition group-hover:translate-x-0.5 group-hover:text-primary" />
              </div>
              <div className="mt-1 text-xs leading-relaxed text-muted-foreground">Temukan usaha warga sekitar.</div>
            </button>
            <a
              href="/login?tab=register"
              className="group rounded-lg border border-border bg-background p-4 transition hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50"
              aria-label="Daftar akun anggota baru"
            >
              <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-success/10 text-success">
                <UserPlus size={20} aria-hidden="true" />
              </span>
              <div className="mt-3 flex items-center justify-between gap-2">
                <span className="font-semibold">Daftar anggota</span>
                <ChevronRight size={16} className="text-muted-foreground transition group-hover:translate-x-0.5 group-hover:text-primary" />
              </div>
              <div className="mt-1 text-xs leading-relaxed text-muted-foreground">Buat akun anggota koperasi.</div>
            </a>
            <Link
              to="/login"
              className="group rounded-lg border border-primary bg-primary p-4 text-primary-foreground transition hover:-translate-y-0.5 hover:shadow-elevated focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50"
              aria-label="Login sebagai anggota koperasi"
            >
              <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-white/15 text-white">
                <LogIn size={20} aria-hidden="true" />
              </span>
              <div className="mt-3 flex items-center justify-between gap-2">
                <span className="font-semibold">Login anggota</span>
                <ChevronRight size={16} className="text-white/70 transition group-hover:translate-x-0.5 group-hover:text-white" />
              </div>
              <div className="mt-1 text-xs leading-relaxed text-white/75">Masuk ke layanan anggota.</div>
            </Link>
          </div>
        </div>
      </section>

      {/* Filter bar */}
      <div className="sticky top-[142px] z-20 bg-background/95 backdrop-blur border-b border-border sm:top-[96px]">
        <div className="max-w-7xl mx-auto px-4 py-3 flex flex-col sm:flex-row gap-3 sm:items-center sm:justify-between">
          <div className="flex flex-wrap gap-1.5 overflow-x-auto">
            {kategoriList.map((k) => (
              <button
                type="button"
                key={k}
                onClick={() => setKategori(k)}
                aria-pressed={kategori === k}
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
          <div className="relative w-full sm:w-80">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Cari berita, program, kegiatan…"
              aria-label="Cari berita, program, atau kegiatan"
              className="w-full rounded-md border border-border bg-card pl-9 pr-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/40"
            />
          </div>
        </div>
      </div>

      <main className="max-w-7xl mx-auto px-4 py-10 space-y-16">
        {/* Berita grid */}
        {(tab === "semua" || tab === "berita") && (
          <section id="berita">
            <SectionHeader
              icon={Newspaper}
              eyebrow="Berita Terbaru"
              title="Kabar dari Cimuning"
              desc="Update terkini seputar pemerintahan, sosial, dan pembangunan desa."
            />
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 mt-6">
              {restNews.length === 0 && featured == null && (
                <Empty label="Belum ada berita." />
              )}
              {restNews.map((b, i) => {
                const Icon = beritaIcon(b.kategori);
                return (
                  <article
                    key={b.id}
                    style={{ animationDelay: `${i * 60}ms` }}
                    className="reveal-up group rounded-xl border border-border bg-card overflow-hidden hover:shadow-lg hover:-translate-y-1 transition cursor-pointer"
                  >
                    <div className="h-44 relative bg-muted">
                      {b.gambar ? (
                        <img
                          src={b.gambar}
                          alt={b.judul}
                          className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                        />
                      ) : (
                        <div className="w-full h-full grid place-items-center bg-gradient-to-br from-primary/15 to-black/5 text-primary">
                          <Icon size={42} />
                        </div>
                      )}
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
                );
              })}
            </div>
          </section>
        )}

        {/* Program */}
        {(tab === "semua" || tab === "program") && (
          <section id="program">
            <SectionHeader
              icon={Target}
              eyebrow="Program Unggulan"
              title="Program Desa Cimuning"
              desc="Inisiatif pemberdayaan masyarakat dari pemerintah desa & koperasi."
            />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mt-6">
              {programFiltered.length === 0 && <Empty label="Belum ada program." />}
              {programFiltered.map((p, i) => {
                const Icon = programIcon(p.icon);
                return (
                  <div
                    key={p.id}
                    style={{ animationDelay: `${i * 60}ms` }}
                    className="reveal-up rounded-xl border border-border bg-card p-5 flex gap-4 hover:shadow-md hover:border-primary/30 transition"
                  >
                    <div className="shrink-0 w-14 h-14 rounded-xl bg-primary/10 text-primary grid place-items-center">
                      <Icon size={26} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3 className="font-bold font-display">{p.nama}</h3>
                        <StatusBadge status={p.status} />
                      </div>
                      <p className="mt-1 text-sm text-muted-foreground">{p.deskripsi}</p>
                      <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
                        <span className="inline-flex items-center gap-1">
                          <CalendarDays size={12} /> {p.periode}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Users size={12} /> {p.penanggungJawab}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* Kegiatan */}
        {(tab === "semua" || tab === "kegiatan") && (
          <section id="kegiatan">
            <SectionHeader
              icon={CalendarDays}
              eyebrow="Agenda Warga"
              title="Kegiatan Desa Cimuning"
              desc="Agenda kegiatan rutin & acara desa yang akan datang."
            />
            <div className="mt-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {kegiatanFiltered.length === 0 && <Empty label="Belum ada kegiatan." />}
              {kegiatanFiltered.map((k, i) => {
                const upcomingFlag = k.tanggal >= today;
                const Icon = kegiatanIcon(k.kategori);
                const d = new Date(k.tanggal);
                return (
                  <div
                    key={k.id}
                    style={{ animationDelay: `${i * 50}ms` }}
                    className={`reveal-up rounded-xl border bg-card overflow-hidden hover:shadow-md transition ${
                      upcomingFlag ? "border-primary/30" : "border-border opacity-80"
                    }`}
                  >
                    {k.banner && (
                      <div className="h-32 bg-muted">
                        <img src={k.banner} alt={k.judul} className="w-full h-full object-cover" />
                      </div>
                    )}
                    <div className="p-4 flex gap-4">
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
                          <span className="text-[10px] font-medium px-1.5 py-0.5 rounded bg-accent text-accent-foreground inline-flex items-center gap-1">
                            <Icon size={10} /> {k.kategori}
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
                          <div className="inline-flex items-center gap-1.5">
                            <Clock size={11} /> {k.waktu}
                          </div>
                          <div className="inline-flex items-center gap-1.5">
                            <MapPin size={11} /> {k.lokasi}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {tab === "semua" && (
          <section id="umkm-cimuning">
            <SectionHeader
              icon={Store}
              eyebrow="UMKM Cimuning"
              title="Daftar Usaha Warga Cimuning"
              desc="Direktori usaha warga yang bisa dihubungi langsung oleh masyarakat."
            />
            <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
              {activeUmkm.length === 0 && <Empty label="Belum ada UMKM yang cocok dengan pencarian." />}
              {activeUmkm.map((u, index) => (
                <article
                  key={u.id}
                  style={{ animationDelay: `${index * 50}ms` }}
                  className="reveal-up rounded-xl border border-border bg-card p-5 transition hover:-translate-y-1 hover:border-primary/30 hover:shadow-md"
                >
                  <div className="flex items-start gap-4">
                    <div className="grid h-14 w-14 shrink-0 place-items-center rounded-xl bg-primary/10 text-xl font-bold text-primary">
                      {u.nama.charAt(0)}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-display text-lg font-bold leading-tight">{u.nama}</h3>
                        {u.badge && (
                          <span className="rounded bg-primary/10 px-2 py-0.5 text-[10px] font-semibold text-primary">
                            {u.badge}
                          </span>
                        )}
                      </div>
                      <p className="mt-1 text-xs text-muted-foreground">
                        {u.kategori} - {u.pemilik} - {u.lokasi}
                      </p>
                    </div>
                  </div>
                  <p className="mt-4 text-sm leading-relaxed text-muted-foreground">{u.deskripsi}</p>
                  {u.produk.length > 0 && (
                    <div className="mt-4 rounded-lg bg-muted/60 p-3">
                      <div className="mb-2 text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                        Produk utama
                      </div>
                      <div className="space-y-1 text-sm">
                        {u.produk.slice(0, 2).map((p) => (
                          <div key={p.nama} className="flex justify-between gap-3">
                            <span>{p.nama}</span>
                            <span className="font-semibold">{fmtRp(p.harga)}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                  <a
                    href={`https://wa.me/${u.kontak.replace(/^0/, "62")}`}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-4 inline-flex min-h-10 w-full items-center justify-center gap-2 rounded-md bg-success px-4 py-2 text-sm font-semibold text-success-foreground transition hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50"
                    aria-label={`Hubungi ${u.nama} melalui WhatsApp`}
                  >
                    <MessageCircle size={16} aria-hidden="true" /> Hubungi UMKM
                  </a>
                </article>
              ))}
            </div>
          </section>
        )}

        {/* CTA */}
        <section className="overflow-hidden rounded-2xl bg-black text-white">
          <div className="grid gap-6 p-8 sm:p-12 md:grid-cols-[1fr_auto] md:items-center">
            <div>
              <div className="text-xs font-semibold uppercase tracking-widest text-primary inline-flex items-center gap-1.5">
                <Sparkles size={12} /> Bergabung
              </div>
              <h2 className="mt-2 text-2xl sm:text-3xl font-bold font-display">
                Jadi bagian dari Koperasi Merah Putih Cimuning
              </h2>
              <p className="mt-2 text-white/70 text-sm max-w-lg">
                Lihat daftar UMKM Cimuning atau masuk sebagai anggota untuk akses
                simpan-pinjam, pelatihan, dan layanan koperasi.
              </p>
            </div>
            <div className="grid gap-3 sm:grid-cols-3 md:min-w-[430px]">
              <button
                type="button"
                onClick={showUmkmSection}
                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground transition hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/50"
              >
                <Store size={16} aria-hidden="true" /> Lihat UMKM
              </button>
              <a
                href="/login?tab=register"
                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-white px-5 py-2.5 text-sm font-semibold text-black transition hover:bg-white/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/50"
              >
                <UserPlus size={16} aria-hidden="true" /> Daftar
              </a>
              <Link
                to="/login"
                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-white/30 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/50"
              >
                <LogIn size={16} aria-hidden="true" /> Login Anggota
              </Link>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-border bg-black text-white/80 mt-10">
        <div className="max-w-7xl mx-auto px-4 py-10 grid sm:grid-cols-4 gap-6 text-sm">
          <div className="sm:col-span-2">
            <div className="flex items-center gap-3">
              <img src={logo} alt="Cimuning" className="h-12 w-12" width={48} height={48} />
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
              <li><button onClick={() => setTab("berita")} className="hover:text-primary inline-flex items-center gap-1"><ChevronRight size={12} /> Berita</button></li>
              <li><button onClick={() => setTab("program")} className="hover:text-primary inline-flex items-center gap-1"><ChevronRight size={12} /> Program</button></li>
              <li><button onClick={() => setTab("kegiatan")} className="hover:text-primary inline-flex items-center gap-1"><ChevronRight size={12} /> Kegiatan</button></li>
              <li><button type="button" onClick={showUmkmSection} className="hover:text-primary inline-flex items-center gap-1"><ChevronRight size={12} /> Direktori UMKM</button></li>
            </ul>
          </div>
          <div>
            <div className="font-semibold mb-2 text-white">Kontak</div>
            <ul className="space-y-1.5 text-white/60">
              <li className="inline-flex items-center gap-2"><Building2 size={14} /> Kantor Desa Cimuning</li>
              <li className="inline-flex items-center gap-2"><Phone size={14} /> (021) 000-0000</li>
              <li>✉ info@cimuning.desa.id</li>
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
  icon: Icon,
  eyebrow,
  title,
  desc,
}: {
  icon: React.ComponentType<{ size?: number; className?: string }>;
  eyebrow: string;
  title: string;
  desc?: string;
}) {
  return (
    <div className="flex items-end justify-between gap-4 flex-wrap border-b border-border pb-3">
      <div>
        <div className="text-xs font-bold uppercase tracking-widest text-primary inline-flex items-center gap-1.5">
          <Icon size={12} /> {eyebrow}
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
