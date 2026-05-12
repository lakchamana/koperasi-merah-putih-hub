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
import { Users, Wallet, HandCoins, ShoppingCart, Plus, UserPlus, FileBarChart, Globe2 } from "lucide-react";
import { fmtRp, loadDB } from "@/lib/storage";
import { useAuth } from "@/lib/auth";
import { Link } from "@tanstack/react-router";

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, ArcElement, Tooltip, Legend, Filler);

export const Route = createFileRoute("/_app/dashboard")({
  component: Dashboard,
});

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

  return (
    <div>
      <PageHeader
        title={`Selamat datang, ${user?.name}`}
        desc="Ringkasan aktivitas Koperasi Merah Putih hari ini."
        actions={
          <Link to="/">
            <Btn variant="primary" className="shadow-elevated hover-scale">
              <Globe2 size={16} /> Buka Portal Cimuning
            </Btn>
          </Link>
        }
      />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Anggota Aktif" value={totalAnggota} icon={<Users size={22} />} />
        <StatCard label="Total Simpanan" value={fmtRp(totalSimpanan)} icon={<Wallet size={22} />} tone="success" />
        <StatCard label="Pinjaman Berjalan" value={fmtRp(pinjamanBerjalan)} icon={<HandCoins size={22} />} tone="accent" />
        <StatCard label="Omset POS Hari Ini" value={fmtRp(omsetHariIni)} icon={<ShoppingCart size={22} />} tone="warning" />
      </div>

      <div className="grid lg:grid-cols-3 gap-4 mt-6">
        <Card className="lg:col-span-2">
          <h3 className="font-semibold mb-3">Transaksi POS · 7 Hari Terakhir</h3>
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
        <Link to="/anggota"><Btn variant="outline" className="w-full justify-center"><UserPlus size={16}/> Tambah Anggota</Btn></Link>
        <Link to="/pos"><Btn variant="outline" className="w-full justify-center"><Plus size={16}/> Catat Transaksi</Btn></Link>
        <Link to="/pinjaman"><Btn variant="outline" className="w-full justify-center"><FileBarChart size={16}/> Ajukan Pinjaman</Btn></Link>
      </div>

      <Card className="mt-6">
        <h3 className="font-semibold mb-3">UMKM Terlaris</h3>
        <div className="grid sm:grid-cols-3 gap-3">
          {db.umkm.slice(0, 3).map((u) => (
            <div key={u.id} className="p-3 rounded-lg border border-border">
              <div className="font-semibold">{u.nama}</div>
              <div className="text-xs text-muted-foreground mb-2">{u.kategori} · ⭐ {u.rating}</div>
              <Badge tone="primary">{u.badge}</Badge>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
