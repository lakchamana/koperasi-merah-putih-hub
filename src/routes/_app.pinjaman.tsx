import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { Card, PageHeader, Btn, Input, Select, Field, Empty, Badge } from "@/components/ui-kit";
import { fmtRp, loadDB, updateDB, uid, todayISO, type Pinjaman } from "@/lib/storage";
import { Plus, X, CheckCircle, FileText } from "lucide-react";

export const Route = createFileRoute("/_app/pinjaman")({
  component: PinjamanPage,
});

function buildAngsuran(jumlah: number, tenor: number, bunga: number, jenis: "flat" | "efektif", mulai: string) {
  const list: Pinjaman["angsuran"] = [];
  const start = new Date(mulai);
  if (jenis === "flat") {
    const pokok = jumlah / tenor;
    const bulanan = (jumlah * (bunga/100)) / 12;
    for (let i=1;i<=tenor;i++){
      const d = new Date(start); d.setMonth(d.getMonth()+i);
      list.push({ke:i,tanggal:d.toISOString().slice(0,10),pokok,bunga:bulanan,bayar:false});
    }
  } else {
    let sisa = jumlah;
    const r = bunga/100/12;
    const angsuran = (jumlah*r)/(1-Math.pow(1+r,-tenor));
    for (let i=1;i<=tenor;i++){
      const bun = sisa*r;
      const pok = angsuran-bun;
      sisa -= pok;
      const d = new Date(start); d.setMonth(d.getMonth()+i);
      list.push({ke:i,tanggal:d.toISOString().slice(0,10),pokok:pok,bunga:bun,bayar:false});
    }
  }
  return list;
}

function PinjamanPage() {
  const [tick,setTick]=useState(0); void tick;
  const db = loadDB();
  const [open,setOpen]=useState(false);
  const [detail,setDetail]=useState<Pinjaman|null>(null);
  const [form,setForm]=useState({ anggotaId: db.anggota[0]?.id ?? "", jumlah: 5000000, tenor: 12, bunga: 12, jenisBunga: "flat" as "flat"|"efektif", tujuan:"Modal usaha" });

  const sim = useMemo(()=>buildAngsuran(form.jumlah,form.tenor,form.bunga,form.jenisBunga,todayISO()),[form]);
  const totalBayar = sim.reduce((s,a)=>s+a.pokok+a.bunga,0);

  const ajukan = () => {
    updateDB((d)=>{
      d.pinjaman.push({ id: uid("L-"), ...form, status:"Diajukan", tanggal: todayISO(), angsuran: sim });
    });
    setOpen(false); setTick(t=>t+1);
  };

  const setStatus = (id: string, status: Pinjaman["status"]) => {
    updateDB((d)=>{ d.pinjaman = d.pinjaman.map(p=>p.id===id?{...p,status}:p); });
    setTick(t=>t+1);
  };

  const bayarAngsuran = (pid: string, ke: number) => {
    updateDB((d)=>{
      const p = d.pinjaman.find(x=>x.id===pid); if(!p) return;
      p.angsuran = p.angsuran.map(a=>a.ke===ke?{...a,bayar:true}:a);
      if (p.angsuran.every(a=>a.bayar)) p.status = "Lunas";
    });
    setTick(t=>t+1);
    if (detail) setDetail({ ...detail, angsuran: detail.angsuran.map(a=>a.ke===ke?{...a,bayar:true}:a) });
  };

  return (
    <div>
      <PageHeader title="Pinjaman" desc="Pengajuan, persetujuan, dan jadwal angsuran pinjaman anggota."
        actions={<Btn onClick={()=>setOpen(true)}><Plus size={16}/> Ajukan Pinjaman</Btn>} />

      <Card>
        {db.pinjaman.length===0 ? <Empty msg="Belum ada pengajuan pinjaman."/> : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm stripe-table">
              <thead className="text-left text-xs uppercase text-muted-foreground">
                <tr><th className="py-2 pr-3">ID</th><th className="pr-3">Anggota</th><th className="pr-3 text-right">Jumlah</th><th className="pr-3">Tenor</th><th className="pr-3">Status</th><th></th></tr>
              </thead>
              <tbody>
                {db.pinjaman.map(p=>{
                  const lunas = p.angsuran.filter(a=>a.bayar).length;
                  return (
                    <tr key={p.id} className="border-t border-border">
                      <td className="py-2 pr-3 font-mono text-xs">{p.id}</td>
                      <td className="pr-3">{p.anggotaId}</td>
                      <td className="pr-3 text-right font-semibold">{fmtRp(p.jumlah)}</td>
                      <td className="pr-3">{lunas}/{p.tenor} bln</td>
                      <td className="pr-3"><Badge tone={p.status==="Cair"?"success":p.status==="Ditolak"?"danger":p.status==="Lunas"?"primary":"warning"}>{p.status}</Badge></td>
                      <td className="text-right whitespace-nowrap">
                        {p.status==="Diajukan" && <>
                          <Btn variant="success" className="!py-1 !px-2 text-xs" onClick={()=>setStatus(p.id,"Disetujui")}><CheckCircle size={12}/></Btn>
                          <Btn variant="danger" className="!py-1 !px-2 text-xs ml-1" onClick={()=>setStatus(p.id,"Ditolak")}>Tolak</Btn>
                        </>}
                        {p.status==="Disetujui" && <Btn className="!py-1 !px-2 text-xs" onClick={()=>setStatus(p.id,"Cair")}>Cairkan</Btn>}
                        <Btn variant="outline" className="!py-1 !px-2 text-xs ml-1" onClick={()=>setDetail(p)}><FileText size={12}/></Btn>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {open && (
        <div className="fixed inset-0 bg-black/40 z-50 grid place-items-center p-4">
          <div className="bg-card rounded-xl p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-4"><h3 className="font-bold">Ajukan Pinjaman</h3><button onClick={()=>setOpen(false)}><X size={18}/></button></div>
            <div className="grid sm:grid-cols-2 gap-3">
              <Field label="Anggota">
                <Select value={form.anggotaId} onChange={(e)=>setForm({...form,anggotaId:e.target.value})}>
                  {db.anggota.map(a=><option key={a.id} value={a.id}>{a.id} — {a.nama}</option>)}
                </Select>
              </Field>
              <Field label="Tujuan"><Input value={form.tujuan} onChange={(e)=>setForm({...form,tujuan:e.target.value})}/></Field>
              <Field label="Jumlah Pinjaman"><Input type="number" value={form.jumlah} onChange={(e)=>setForm({...form,jumlah:Number(e.target.value)})}/></Field>
              <Field label="Tenor (bulan)"><Input type="number" value={form.tenor} onChange={(e)=>setForm({...form,tenor:Number(e.target.value)})}/></Field>
              <Field label="Bunga (% / tahun)"><Input type="number" value={form.bunga} onChange={(e)=>setForm({...form,bunga:Number(e.target.value)})}/></Field>
              <Field label="Jenis Bunga">
                <Select value={form.jenisBunga} onChange={(e)=>setForm({...form,jenisBunga:e.target.value as "flat"|"efektif"})}>
                  <option value="flat">Flat</option><option value="efektif">Efektif/Anuitas</option>
                </Select>
              </Field>
            </div>
            <Card className="mt-4 !p-3">
              <div className="text-xs text-muted-foreground mb-2">Simulasi total bayar: <b>{fmtRp(totalBayar)}</b> · Cicilan ≈ <b>{fmtRp(totalBayar/form.tenor)}</b>/bulan</div>
              <div className="max-h-40 overflow-y-auto">
                <table className="w-full text-xs">
                  <thead><tr className="text-muted-foreground"><th className="text-left">Ke</th><th className="text-left">Tanggal</th><th className="text-right">Pokok</th><th className="text-right">Bunga</th><th className="text-right">Total</th></tr></thead>
                  <tbody>{sim.map(a=><tr key={a.ke} className="border-t border-border"><td>{a.ke}</td><td>{a.tanggal}</td><td className="text-right">{fmtRp(a.pokok)}</td><td className="text-right">{fmtRp(a.bunga)}</td><td className="text-right font-semibold">{fmtRp(a.pokok+a.bunga)}</td></tr>)}</tbody>
                </table>
              </div>
            </Card>
            <div className="flex justify-end gap-2 mt-4"><Btn variant="outline" onClick={()=>setOpen(false)}>Batal</Btn><Btn onClick={ajukan}>Ajukan</Btn></div>
          </div>
        </div>
      )}

      {detail && (
        <div className="fixed inset-0 bg-black/40 z-50 grid place-items-center p-4">
          <div className="bg-card rounded-xl p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-4"><h3 className="font-bold">Jadwal Angsuran · {detail.id}</h3><button onClick={()=>setDetail(null)}><X size={18}/></button></div>
            <div className="text-sm text-muted-foreground mb-3">Anggota: {detail.anggotaId} · {fmtRp(detail.jumlah)} · {detail.tenor} bulan ({detail.jenisBunga})</div>
            <table className="w-full text-sm stripe-table">
              <thead><tr className="text-xs uppercase text-muted-foreground text-left"><th className="py-1">#</th><th>Tanggal</th><th className="text-right">Pokok</th><th className="text-right">Bunga</th><th className="text-right">Total</th><th>Status</th></tr></thead>
              <tbody>{detail.angsuran.map(a=>(
                <tr key={a.ke} className="border-t border-border">
                  <td className="py-1">{a.ke}</td><td>{a.tanggal}</td>
                  <td className="text-right">{fmtRp(a.pokok)}</td><td className="text-right">{fmtRp(a.bunga)}</td>
                  <td className="text-right font-semibold">{fmtRp(a.pokok+a.bunga)}</td>
                  <td>{a.bayar ? <Badge tone="success">Lunas</Badge> : <button onClick={()=>bayarAngsuran(detail.id,a.ke)} className="text-primary text-xs font-medium">Bayar</button>}</td>
                </tr>
              ))}</tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
