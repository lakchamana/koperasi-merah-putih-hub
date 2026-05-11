import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Card, PageHeader, Btn, Input, Field, Empty, Badge, Select } from "@/components/ui-kit";
import { loadDB, updateDB, nextAnggotaId, todayISO, type Anggota } from "@/lib/storage";
import { Plus, Pencil, Trash2, X } from "lucide-react";

export const Route = createFileRoute("/_app/anggota")({
  component: AnggotaPage,
});

const empty: Anggota = { id: "", nik: "", nama: "", alamat: "", hp: "", status: "Aktif", joined: todayISO() };

function AnggotaPage() {
  const [tick, setTick] = useState(0);
  const db = loadDB();
  void tick;
  const [editing, setEditing] = useState<Anggota | null>(null);
  const [q, setQ] = useState("");
  const list = db.anggota.filter((a) => a.nama.toLowerCase().includes(q.toLowerCase()) || a.id.includes(q));

  const save = () => {
    if (!editing) return;
    updateDB((d) => {
      if (editing.id) {
        d.anggota = d.anggota.map((a) => a.id === editing.id ? editing : a);
      } else {
        const id = nextAnggotaId(d);
        d.anggota.push({ ...editing, id });
      }
    });
    setEditing(null); setTick((t) => t + 1);
  };
  const del = (id: string) => {
    if (!confirm("Hapus anggota?")) return;
    updateDB((d) => { d.anggota = d.anggota.filter((a) => a.id !== id); });
    setTick((t) => t + 1);
  };

  return (
    <div>
      <PageHeader title="Anggota Koperasi" desc="Kelola data dan status keanggotaan."
        actions={<Btn onClick={() => setEditing({ ...empty })}><Plus size={16}/> Tambah Anggota</Btn>} />

      <Card>
        <Input className="max-w-sm mb-4" placeholder="Cari nama atau ID..." value={q} onChange={(e)=>setQ(e.target.value)}/>
        <div className="overflow-x-auto">
          <table className="w-full text-sm stripe-table">
            <thead className="text-left text-xs uppercase text-muted-foreground">
              <tr><th className="py-2 pr-3">No. Anggota</th><th className="pr-3">Nama</th><th className="pr-3">NIK</th><th className="pr-3">No. HP</th><th className="pr-3">Status</th><th></th></tr>
            </thead>
            <tbody>
              {list.map((a)=>(
                <tr key={a.id} className="border-t border-border">
                  <td className="py-2 pr-3 font-mono text-xs">{a.id}</td>
                  <td className="pr-3 font-medium">{a.nama}</td>
                  <td className="pr-3">{a.nik}</td>
                  <td className="pr-3">{a.hp}</td>
                  <td className="pr-3"><Badge tone={a.status==="Aktif"?"success":a.status==="Keluar"?"danger":"warning"}>{a.status}</Badge></td>
                  <td className="text-right whitespace-nowrap">
                    <button className="p-1.5 hover:bg-muted rounded" onClick={()=>setEditing(a)}><Pencil size={14}/></button>
                    <button className="p-1.5 hover:bg-muted rounded text-destructive" onClick={()=>del(a.id)}><Trash2 size={14}/></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {list.length===0 && <Empty msg="Belum ada anggota."/>}
        </div>
      </Card>

      {editing && (
        <div className="fixed inset-0 bg-black/40 z-50 grid place-items-center p-4">
          <div className="bg-card rounded-xl p-6 w-full max-w-lg">
            <div className="flex justify-between items-center mb-4"><h3 className="font-bold">{editing.id ? "Edit" : "Tambah"} Anggota</h3><button onClick={()=>setEditing(null)}><X size={18}/></button></div>
            <div className="grid sm:grid-cols-2 gap-3">
              <Field label="Nama"><Input value={editing.nama} onChange={(e)=>setEditing({...editing,nama:e.target.value})}/></Field>
              <Field label="NIK"><Input value={editing.nik} onChange={(e)=>setEditing({...editing,nik:e.target.value})}/></Field>
              <Field label="No. HP"><Input value={editing.hp} onChange={(e)=>setEditing({...editing,hp:e.target.value})}/></Field>
              <Field label="Status">
                <Select value={editing.status} onChange={(e)=>setEditing({...editing,status:e.target.value as Anggota["status"]})}>
                  <option>Aktif</option><option>Tidak Aktif</option><option>Keluar</option>
                </Select>
              </Field>
              <Field label="Alamat"><Input value={editing.alamat} onChange={(e)=>setEditing({...editing,alamat:e.target.value})}/></Field>
              <Field label="Tanggal Bergabung"><Input type="date" value={editing.joined} onChange={(e)=>setEditing({...editing,joined:e.target.value})}/></Field>
            </div>
            <div className="flex justify-end gap-2 mt-5"><Btn variant="outline" onClick={()=>setEditing(null)}>Batal</Btn><Btn onClick={save}>Simpan</Btn></div>
          </div>
        </div>
      )}
    </div>
  );
}
