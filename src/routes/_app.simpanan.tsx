import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Card, PageHeader, Btn, Input, Select, Field, Empty, Badge, StatCard } from "@/components/ui-kit";
import { fmtRp, loadDB, updateDB, uid, todayISO, type Simpanan } from "@/lib/storage";
import { Plus, Wallet, X } from "lucide-react";
import { useAuth } from "@/lib/auth";

export const Route = createFileRoute("/_app/simpanan")({
  component: SimpananPage,
});

function SimpananPage() {
  const { user } = useAuth();
  const [tick, setTick] = useState(0);
  void tick;
  const db = loadDB();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState<Simpanan>({ id: "", anggotaId: db.anggota[0]?.id ?? "", jenis: "Sukarela", jumlah: 0, tipe: "Setor", tanggal: todayISO() });

  const list = user?.role === "anggota"
    ? db.simpanan.filter((s) => s.anggotaId === user.anggotaId)
    : db.simpanan;

  const total = list.reduce((s, x) => s + (x.tipe === "Setor" ? x.jumlah : -x.jumlah), 0);

  const save = () => {
    if (!form.jumlah) return;
    updateDB((d) => { d.simpanan.push({ ...form, id: uid("S-") }); });
    setOpen(false); setTick((t)=>t+1);
  };

  return (
    <div>
      <PageHeader title="Simpanan Anggota" desc="Catat setoran dan penarikan simpanan."
        actions={user?.role !== "anggota" && <Btn onClick={()=>setOpen(true)}><Plus size={16}/> Catat Simpanan</Btn>} />

      <div className="grid sm:grid-cols-3 gap-4">
        <StatCard label="Saldo Total" value={fmtRp(total)} icon={<Wallet size={22}/>} tone="success"/>
        <StatCard label="Total Setoran" value={list.filter(x=>x.tipe==="Setor").length} icon={<Wallet size={22}/>}/>
        <StatCard label="Total Penarikan" value={list.filter(x=>x.tipe==="Tarik").length} icon={<Wallet size={22}/>} tone="warning"/>
      </div>

      <Card className="mt-6">
        <h3 className="font-semibold mb-3">Buku Tabungan Digital</h3>
        {list.length === 0 ? <Empty msg="Belum ada transaksi simpanan."/> : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm stripe-table">
              <thead className="text-left text-xs uppercase text-muted-foreground">
                <tr><th className="py-2 pr-3">Tanggal</th><th className="pr-3">Anggota</th><th className="pr-3">Jenis</th><th className="pr-3">Tipe</th><th className="text-right">Jumlah</th></tr>
              </thead>
              <tbody>
                {list.map((s)=>(
                  <tr key={s.id} className="border-t border-border">
                    <td className="py-2 pr-3">{s.tanggal}</td>
                    <td className="pr-3 font-mono text-xs">{s.anggotaId}</td>
                    <td className="pr-3"><Badge tone="primary">{s.jenis}</Badge></td>
                    <td className="pr-3"><Badge tone={s.tipe==="Setor"?"success":"warning"}>{s.tipe}</Badge></td>
                    <td className="text-right font-semibold">{fmtRp(s.jumlah)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {open && (
        <div className="fixed inset-0 bg-black/40 z-50 grid place-items-center p-4">
          <div className="bg-card rounded-xl p-6 w-full max-w-md">
            <div className="flex justify-between items-center mb-4"><h3 className="font-bold">Catat Simpanan</h3><button onClick={()=>setOpen(false)}><X size={18}/></button></div>
            <div className="grid gap-3">
              <Field label="Anggota">
                <Select value={form.anggotaId} onChange={(e)=>setForm({...form,anggotaId:e.target.value})}>
                  {db.anggota.map(a=><option key={a.id} value={a.id}>{a.id} — {a.nama}</option>)}
                </Select>
              </Field>
              <Field label="Jenis">
                <Select value={form.jenis} onChange={(e)=>setForm({...form,jenis:e.target.value as Simpanan["jenis"]})}>
                  <option>Pokok</option><option>Wajib</option><option>Sukarela</option><option>Berjangka</option>
                </Select>
              </Field>
              <Field label="Tipe">
                <Select value={form.tipe} onChange={(e)=>setForm({...form,tipe:e.target.value as Simpanan["tipe"]})}>
                  <option>Setor</option><option>Tarik</option>
                </Select>
              </Field>
              <Field label="Jumlah"><Input type="number" value={form.jumlah} onChange={(e)=>setForm({...form,jumlah:Number(e.target.value)})}/></Field>
              <Field label="Tanggal"><Input type="date" value={form.tanggal} onChange={(e)=>setForm({...form,tanggal:e.target.value})}/></Field>
            </div>
            <div className="flex justify-end gap-2 mt-4"><Btn variant="outline" onClick={()=>setOpen(false)}>Batal</Btn><Btn onClick={save}>Simpan</Btn></div>
          </div>
        </div>
      )}
    </div>
  );
}
