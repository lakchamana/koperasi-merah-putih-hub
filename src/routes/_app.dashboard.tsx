import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { Line, Doughnut } from "react-chartjs-2";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  ArcElement,
  Tooltip,
  Legend,
  Filler,
} from "chart.js";
import { Card, PageHeader, StatCard, Badge, Btn, Empty } from "@/components/ui-kit";
import {
  CalendarDays,
  FileBarChart,
  HandCoins,
  Newspaper,
  Package,
  Plus,
  ShieldCheck,
  ShoppingCart,
  Store,
  UserPlus,
  Users,
  Wallet,
  type LucideIcon,
} from "lucide-react";
import { PortalLink } from "@/components/PortalLink";
import { fmtRp, loadDB } from "@/lib/storage";
import { useAuth } from "@/lib/auth";
import { Link } from "@tanstack/react-router";

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, ArcElement, Tooltip, Legend, Filler);

export const Route = createFileRoute("/_app/dashboard")({
  component: Dashboard,
});

const roleGuide: Record<string, { title: string; desc: string; steps: string[] }> = {
  admin: {
    title: "Ruang kerja admin Cimuning",
    desc: "Mulai dari data warga, berita portal, sampai laporan koperasi dalam satu tempat.",
    steps: ["Cek ringkasan hari ini", "Perbarui berita atau kegiatan", "Kelola pengguna sesuai tugasnya"],
  },
  kasir: {
    title: "Ruang kerja kasir",
    desc: "Fokus ke transaksi harian, produk, dan layanan warga yang datang ke koperasi.",
    steps: ["Catat transaksi", "Cek stok produk", "Pastikan pembayaran tersimpan"],
  },
  anggota: {
    title: "Ruang anggota",
    desc: "Akses informasi simpanan, pinjaman, UMKM, dan portal warga dengan lebih mudah.",
    steps: ["Pantau simpanan", "Lihat status pinjaman", "Buka Portal Cimuning untuk kabar desa"],
  },
};

const quickActions: Record<string, Array<{ to: string; title: string; desc: string; icon: LucideIcon }>> = {
  admin: [
    { to: "/admin/pengguna", title: "Kelola pengguna", desc: "Atur role admin, kasir, dan anggota.", icon: ShieldCheck },
    { to: "/admin/berita", title: "Update berita", desc: "Tampilkan kabar terbaru ke portal warga.", icon: Newspaper },
    { to: "/admin/kegiatan", title: "Agenda desa", desc: "Kelola kegiatan dan banner countdown.", icon: CalendarDays },
    { to: "/umkm", title: "Kelola UMKM", desc: "Tambah dan kelola daftar UMKM Cimuning.", icon: Store },
  ],
  kasir: [
    { to: "/pos", title: "Catat transaksi", desc: "Buka kasir dan simpan penjualan.", icon: ShoppingCart },
    { to: "/pos/produk", title: "Cek produk", desc: "Perbarui harga dan stok barang.", icon: Package },
    { to: "/umkm", title: "Direktori UMKM", desc: "Bantu warga menemukan pelaku usaha.", icon: Store },
  ],
  anggota: [
    { to: "/simpanan", title: "Simpanan saya", desc: "Lihat riwayat simpanan koperasi.", icon: Wallet },
    { to: "/pinjaman", title: "Pinjaman", desc: "Pantau status dan angsuran.", icon: HandCoins },
    { to: "/umkm", title: "UMKM Cimuning", desc: "Temukan usaha warga sekitar.", icon: Store },
  ],
};

function Dashboard() {
  const { user } = useAuth();
  const [, force] = useState(0);
  useEffect(() => {
    const t = setInterval(() => force((n) => n + 1), 30000);
    return () => clearInterval(t);
  }, []);
  const db = loadDB();

  const totalAnggota = db.anggota.filter((a) => a.status === "Aktif").length;
  const totalSimpanan = db.simpanan.reduce((s, x) => s + (x.tipe === "Setor" ? x.jumlah : -x.jumlah), 0);
  const pinjamanBerjalan = db.pinjaman.filter((p) => p.status === "Cair").reduce((s, p) => s + p.jumlah, 0);
  const today = new Date().toISOString().slice(0, 10);
  const omsetHariIni = db.transaksi.filter((t) => t.tanggal.startsWith(today)).reduce((s, t) => s + t.total, 0);

  const last7 = useMemo(() => {
    const days: { d: string; total: number }[] = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const key = d.toISOString().slice(0, 10);
      const total = db.transaksi.filter((t) => t.tanggal.startsWith(key)).reduce((s, t) => s + t.total, 0);
      days.push({ d: key.slice(5), total });
    }
    return days;
  }, [db.transaksi]);

  const simpanByJenis = ["Pokok", "Wajib", "Sukarela"].map((j) =>
    db.simpanan.filter((s) => s.jenis === j).reduce((sum, s) => sum + (s.tipe === "Setor" ? s.jumlah : -s.jumlah), 0),
  );

  const last5 = [...db.transaksi].slice(-5).reverse();
  const jatuhTempo = db.pinjaman
    .flatMap((p) => p.angsuran.filter((a) => !a.bayar && a.tanggal === today).map((a) => ({ ...a, anggotaId: p.anggotaId, pid: p.id })))
    .slice(0, 5);
  const guide = roleGuide[user?.role ?? "anggota"] ?? roleGuide.anggota;
  const actions = quickActions[user?.role ?? "anggota"] ?? quickActions.anggota;

  return (
    <div>
      <PageHeader
        title={`Selamat datang, ${user?.name}`}
        desc="Ringkasan aktivitas Koperasi Merah Putih hari ini."
        actions={<PortalLink variant="block" label="Buka Portal Cimuning" />}
      />

      <Card className="mb-6">
        <div className="grid gap-4 lg:grid-cols-[1fr_1.6fr] lg:items-start">
          <div>
            <Badge tone="primary">{user?.role ?? "anggota"}</Badge>
            <h3 className="mt-3 font-display text-xl font-bold">{guide.title}</h3>
            <p className="mt-1 text-sm text-muted-foreground">{guide.desc}</p>
            <ol className="mt-4 space-y-2 text-sm text-muted-foreground">
              {guide.steps.map((step, index) => (
                <li key={step} className="flex gap-2">
                  <span className="grid h-6 w-6 shrink-0 place-items-center rounded-md bg-primary/10 text-xs font-bold text-primary">
                    {index + 1}
                  </span>
                  <span>{step}</span>
                </li>
              ))}
            </ol>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            {actions.map((action) => {
              const Icon = action.icon;
              return (
                <Link
                  key={action.to}
                  to={action.to}
                  className="group rounded-lg border border-border bg-background p-4 transition hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  aria-label={`${action.title}. ${action.desc}`}
                >
                  <div className="flex items-start gap-3">
                    <span className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-primary/10 text-primary transition group-hover:bg-primary group-hover:text-primary-foreground">
                      <Icon size={18} aria-hidden="true" />
                    </span>
                    <span className="min-w-0">
                      <span className="block font-semibold">{action.title}</span>
                      <span className="mt-1 block text-xs leading-relaxed text-muted-foreground">{action.desc}</span>
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </Card>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Anggota Aktif" value={totalAnggota} icon={<Users size={22} aria-hidden="true" />} />
        <StatCard label="Total Simpanan" value={fmtRp(totalSimpanan)} icon={<Wallet size={22} aria-hidden="true" />} tone="success" />
        <StatCard label="Pinjaman Berjalan" value={fmtRp(pinjamanBerjalan)} icon={<HandCoins size={22} aria-hidden="true" />} tone="accent" />
        <StatCard label="Omset POS Hari Ini" value={fmtRp(omsetHariIni)} icon={<ShoppingCart size={22} aria-hidden="true" />} tone="warning" />
      </div>

      <div className="grid lg:grid-cols-3 gap-4 mt-6">
        <Card className="lg:col-span-2">
          <h3 className="font-semibold mb-3">Transaksi POS - 7 Hari Terakhir</h3>
          <Line
            data={{
              labels: last7.map((d) => d.d),
              datasets: [
                {
                  label: "Omset (Rp)",
                  data: last7.map((d) => d.total),
                  borderColor: "rgb(204,0,0)",
                  backgroundColor: "rgba(204,0,0,0.15)",
                  fill: true,
                  tension: 0.35,
                },
              ],
            }}
            options={{ responsive: true, plugins: { legend: { display: false } } }}
            height={120}
          />
        </Card>
        <Card>
          <h3 className="font-semibold mb-3">Komposisi Simpanan</h3>
          <Doughnut
            data={{
              labels: ["Pokok", "Wajib", "Sukarela"],
              datasets: [
                {
                  data: simpanByJenis,
                  backgroundColor: ["#CC0000", "#1A1A2E", "#28A745"],
                },
              ],
            }}
          />
        </Card>
      </div>

      <div className="grid lg:grid-cols-3 gap-4 mt-6">
        <Card className="lg:col-span-2">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-semibold">5 Transaksi Terakhir</h3>
            <Link to="/pos/laporan" className="text-xs text-primary font-medium">Lihat semua</Link>
          </div>
          {last5.length === 0 ? (
            <Empty msg="Belum ada transaksi." />
          ) : (
            <table className="w-full text-sm stripe-table">
              <thead className="text-left text-muted-foreground text-xs uppercase">
                <tr>
                  <th className="py-2">Tanggal</th>
                  <th>Kasir</th>
                  <th>Metode</th>
                  <th className="text-right">Total</th>
                </tr>
              </thead>
              <tbody>
                {last5.map((t) => (
                  <tr key={t.id} className="border-t border-border">
                    <td className="py-2">{t.tanggal.replace("T", " ").slice(0, 16)}</td>
                    <td>{t.kasir}</td>
                    <td><Badge tone="primary">{t.metode}</Badge></td>
                    <td className="text-right font-semibold">{fmtRp(t.total)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </Card>

        <Card>
          <h3 className="font-semibold mb-3">Angsuran Jatuh Tempo Hari Ini</h3>
          {jatuhTempo.length === 0 ? <Empty msg="Tidak ada angsuran jatuh tempo." /> : (
            <ul className="space-y-2 text-sm">
              {jatuhTempo.map((a, i) => (
                <li key={i} className="flex justify-between border-b border-border pb-2">
                  <span>{a.anggotaId}</span>
                  <span className="font-semibold">{fmtRp(a.pokok + a.bunga)}</span>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>

      <div className="grid sm:grid-cols-3 gap-3 mt-6">
        <Link to="/anggota"><Btn variant="outline" className="w-full justify-center"><UserPlus size={16} aria-hidden="true" /> Tambah Anggota</Btn></Link>
        <Link to="/pos"><Btn variant="outline" className="w-full justify-center"><Plus size={16} aria-hidden="true" /> Catat Transaksi</Btn></Link>
        <Link to="/pinjaman"><Btn variant="outline" className="w-full justify-center"><FileBarChart size={16} aria-hidden="true" /> Ajukan Pinjaman</Btn></Link>
      </div>

      <Card className="mt-6">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="font-semibold">UMKM Cimuning</h3>
            <p className="text-xs text-muted-foreground">Ringkasan data UMKM yang dikelola di sistem.</p>
          </div>
          {user?.role === "admin" && (
            <Link to="/umkm" className="text-xs font-medium text-primary hover:underline">
              Kelola UMKM
            </Link>
          )}
        </div>
        <div className="grid sm:grid-cols-3 gap-3">
          {db.umkm.slice(0, 3).map((u) => (
            <div key={u.id} className="p-3 rounded-lg border border-border">
              <div className="font-semibold">{u.nama}</div>
              <div className="text-xs text-muted-foreground mb-2">{u.kategori} - Rating {u.rating}</div>
              <Badge tone="primary">{u.badge}</Badge>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
