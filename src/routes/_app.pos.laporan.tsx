import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { Card, PageHeader, Btn, Select, Field, Empty, Badge, StatCard } from "@/components/ui-kit";
import { fmtRp, loadDB } from "@/lib/storage";
import { ShoppingCart, TrendingUp, Receipt, Download } from "lucide-react";

export const Route = createFileRoute("/_app/pos/laporan")({
  component: LaporanPOS,
});

function LaporanPOS() {
  const db = loadDB();
  const [periode, setPeriode] = useState<"hari" | "minggu" | "bulan">("hari");

  const filtered = useMemo(() => {
    const now = new Date();
    return db.transaksi.filter((t) => {
      const d = new Date(t.tanggal);
      if (periode === "hari") return d.toDateString() === now.toDateString();
      if (periode === "minggu") return (now.getTime() - d.getTime()) / 86400000 <= 7;
      return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
    });
  }, [db.transaksi, periode]);

  const totalOmset = filtered.reduce((s, t) => s + t.total, 0);
  const totalItem = filtered.reduce((s, t) => s + t.items.reduce((a, i) => a + i.qty, 0), 0);

  const exportCsv = () => {
    const rows = [["ID", "Tanggal", "Kasir", "Metode", "Total"]];
    filtered.forEach((t) => rows.push([t.id, t.tanggal, t.kasir, t.metode, String(t.total)]));
    const csv = rows.map((r) => r.join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = `laporan-pos-${periode}.csv`; a.click();
  };

  return (
    <div>
      <PageHeader
        title="Laporan POS"
        desc="Rekap penjualan, laba, dan grafik per periode."
        actions={
          <>
            <Field label="Periode">
              <Select value={periode} onChange={(e) => setPeriode(e.target.value as "hari" | "minggu" | "bulan")}>
                <option value="hari">Hari ini</option>
                <option value="minggu">7 Hari</option>
                <option value="bulan">Bulan ini</option>
              </Select>
            </Field>
            <Btn variant="outline" onClick={exportCsv}><Download size={16}/> Export CSV</Btn>
          </>
        }
      />
      <div className="grid sm:grid-cols-3 gap-4">
        <StatCard label="Total Transaksi" value={filtered.length} icon={<Receipt size={22}/>} />
        <StatCard label="Total Omset" value={fmtRp(totalOmset)} icon={<TrendingUp size={22}/>} tone="success" />
        <StatCard label="Total Item Terjual" value={totalItem} icon={<ShoppingCart size={22}/>} tone="warning" />
      </div>

      <Card className="mt-6">
        <h3 className="font-semibold mb-3">Daftar Transaksi</h3>
        {filtered.length === 0 ? <Empty msg="Belum ada transaksi pada periode ini." /> : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm stripe-table">
              <thead className="text-left text-xs uppercase text-muted-foreground">
                <tr><th className="py-2 pr-3">ID</th><th className="pr-3">Tanggal</th><th className="pr-3">Kasir</th><th className="pr-3">Metode</th><th className="pr-3">Item</th><th className="text-right">Total</th></tr>
              </thead>
              <tbody>
                {filtered.map((t) => (
                  <tr key={t.id} className="border-t border-border">
                    <td className="py-2 pr-3 font-mono text-xs">{t.id}</td>
                    <td className="pr-3">{t.tanggal.replace("T"," ").slice(0,16)}</td>
                    <td className="pr-3">{t.kasir}</td>
                    <td className="pr-3"><Badge tone="primary">{t.metode}</Badge></td>
                    <td className="pr-3">{t.items.length}</td>
                    <td className="text-right font-semibold">{fmtRp(t.total)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}
