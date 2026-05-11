import { createFileRoute } from "@tanstack/react-router";
import { Card, PageHeader, StatCard, Btn } from "@/components/ui-kit";
import { fmtRp, loadDB } from "@/lib/storage";
import { Wallet, HandCoins, TrendingUp, Download } from "lucide-react";

export const Route = createFileRoute("/_app/laporan")({
  component: LaporanPage,
});

function LaporanPage() {
  const db = loadDB();
  const totalSimpanan = db.simpanan.reduce((s,x)=>s+(x.tipe==="Setor"?x.jumlah:-x.jumlah),0);
  const totalPinjaman = db.pinjaman.filter(p=>p.status==="Cair").reduce((s,p)=>s+p.jumlah,0);
  const totalOmset = db.transaksi.reduce((s,t)=>s+t.total,0);
  const totalLaba = db.transaksi.reduce((s,t)=>s + t.items.reduce((a,i)=>{
    const p = db.produk.find(x=>x.id===i.produkId);
    return a + (p ? (p.hargaJual - p.hargaBeli) * i.qty : 0);
  },0),0);
  const shu = totalLaba * 0.7;

  const exportPdf = () => window.print();

  return (
    <div>
      <PageHeader title="Laporan Keuangan" desc="Neraca, arus kas, dan rekap SHU koperasi."
        actions={<Btn variant="outline" onClick={exportPdf}><Download size={16}/> Cetak / PDF</Btn>} />

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Total Simpanan" value={fmtRp(totalSimpanan)} icon={<Wallet size={22}/>} tone="success"/>
        <StatCard label="Total Pinjaman Cair" value={fmtRp(totalPinjaman)} icon={<HandCoins size={22}/>} tone="accent"/>
        <StatCard label="Omset POS Total" value={fmtRp(totalOmset)} icon={<TrendingUp size={22}/>} tone="warning"/>
        <StatCard label="Estimasi SHU" value={fmtRp(shu)} icon={<Wallet size={22}/>} />
      </div>

      <div className="grid lg:grid-cols-2 gap-4 mt-6">
        <Card>
          <h3 className="font-semibold mb-3">Neraca Sederhana</h3>
          <table className="w-full text-sm stripe-table">
            <tbody>
              <tr className="border-b border-border"><td className="py-2 font-semibold">AKTIVA</td><td className="text-right"></td></tr>
              <tr><td className="py-1">Kas POS</td><td className="text-right">{fmtRp(totalOmset)}</td></tr>
              <tr><td className="py-1">Piutang Pinjaman</td><td className="text-right">{fmtRp(totalPinjaman)}</td></tr>
              <tr className="border-t border-border font-semibold"><td className="py-2">PASIVA</td><td className="text-right"></td></tr>
              <tr><td className="py-1">Simpanan Anggota</td><td className="text-right">{fmtRp(totalSimpanan)}</td></tr>
              <tr><td className="py-1">Laba Ditahan</td><td className="text-right">{fmtRp(totalLaba)}</td></tr>
            </tbody>
          </table>
        </Card>
        <Card>
          <h3 className="font-semibold mb-3">Arus Kas Ringkas</h3>
          <table className="w-full text-sm stripe-table">
            <tbody>
              <tr><td className="py-1">Kas Masuk Setoran</td><td className="text-right text-success">{fmtRp(db.simpanan.filter(s=>s.tipe==="Setor").reduce((a,s)=>a+s.jumlah,0))}</td></tr>
              <tr><td className="py-1">Kas Keluar Penarikan</td><td className="text-right text-destructive">{fmtRp(db.simpanan.filter(s=>s.tipe==="Tarik").reduce((a,s)=>a+s.jumlah,0))}</td></tr>
              <tr><td className="py-1">Kas Masuk POS</td><td className="text-right text-success">{fmtRp(totalOmset)}</td></tr>
              <tr><td className="py-1">Kas Keluar Pinjaman Cair</td><td className="text-right text-destructive">{fmtRp(totalPinjaman)}</td></tr>
            </tbody>
          </table>
        </Card>
      </div>
    </div>
  );
}
