import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Card, PageHeader, Btn, Input, Select, Field, Empty, Badge } from "@/components/ui-kit";
import { fmtRp, loadDB, updateDB, uid, type Produk } from "@/lib/storage";
import { Plus, Pencil, Trash2, X, AlertTriangle } from "lucide-react";

export const Route = createFileRoute("/_app/pos/produk")({
  component: ProdukPage,
});

const empty: Produk = { id: "", kode: "", nama: "", kategori: "Sembako", hargaBeli: 0, hargaJual: 0, stok: 0, stokMin: 5 };

function ProdukPage() {
  const [tick, setTick] = useState(0);
  const db = loadDB();
  void tick;
  const [q, setQ] = useState("");
  const [editing, setEditing] = useState<Produk | null>(null);
  const list = db.produk.filter((p) => p.nama.toLowerCase().includes(q.toLowerCase()) || p.kode.toLowerCase().includes(q.toLowerCase()));

  const save = () => {
    if (!editing) return;
    updateDB((d) => {
      if (editing.id) {
        d.produk = d.produk.map((p) => (p.id === editing.id ? editing : p));
      } else {
        d.produk.push({ ...editing, id: uid("P-") });
      }
    });
    setEditing(null);
    setTick((t) => t + 1);
  };

  const del = (id: string) => {
    if (!confirm("Hapus produk ini?")) return;
    updateDB((d) => { d.produk = d.produk.filter((p) => p.id !== id); });
    setTick((t) => t + 1);
  };

  return (
    <div>
      <PageHeader
        title="Manajemen Produk"
        desc="Kelola katalog produk koperasi, harga, dan stok."
        actions={<Btn onClick={() => setEditing({ ...empty })}><Plus size={16}/> Tambah Produk</Btn>}
      />

      <Card>
        <Input placeholder="Cari produk..." value={q} onChange={(e) => setQ(e.target.value)} className="mb-4 max-w-sm" />
        <div className="overflow-x-auto">
          <table className="w-full text-sm stripe-table">
            <thead className="text-left text-xs uppercase text-muted-foreground">
              <tr>
                <th className="py-2 pr-3">Kode</th><th className="pr-3">Nama</th><th className="pr-3">Kategori</th>
                <th className="pr-3 text-right">Harga Beli</th><th className="pr-3 text-right">Harga Jual</th>
                <th className="pr-3 text-right">Stok</th><th></th>
              </tr>
            </thead>
            <tbody>
              {list.map((p) => (
                <tr key={p.id} className="border-t border-border">
                  <td className="py-2 pr-3 font-mono text-xs">{p.kode}</td>
                  <td className="pr-3 font-medium">{p.nama}</td>
                  <td className="pr-3"><Badge>{p.kategori}</Badge></td>
                  <td className="pr-3 text-right">{fmtRp(p.hargaBeli)}</td>
                  <td className="pr-3 text-right font-semibold">{fmtRp(p.hargaJual)}</td>
                  <td className="pr-3 text-right">
                    {p.stok <= p.stokMin ? (
                      <span className="inline-flex items-center gap-1 text-destructive font-semibold"><AlertTriangle size={14}/>{p.stok}</span>
                    ) : p.stok}
                  </td>
                  <td className="text-right whitespace-nowrap">
                    <button className="p-1.5 hover:bg-muted rounded" onClick={() => setEditing(p)}><Pencil size={14}/></button>
                    <button className="p-1.5 hover:bg-muted rounded text-destructive" onClick={() => del(p.id)}><Trash2 size={14}/></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {list.length === 0 && <Empty msg="Belum ada produk." />}
        </div>
      </Card>

      {editing && (
        <div className="fixed inset-0 bg-black/40 z-50 grid place-items-center p-4">
          <div className="bg-card rounded-xl p-6 w-full max-w-lg">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold">{editing.id ? "Edit" : "Tambah"} Produk</h3>
              <button onClick={() => setEditing(null)}><X size={18}/></button>
            </div>
            <div className="grid sm:grid-cols-2 gap-3">
              <Field label="Kode"><Input value={editing.kode} onChange={(e) => setEditing({ ...editing, kode: e.target.value })}/></Field>
              <Field label="Kategori">
                <Select value={editing.kategori} onChange={(e) => setEditing({ ...editing, kategori: e.target.value })}>
                  <option>Sembako</option><option>ATK</option><option>Elektronik</option><option>Lainnya</option>
                </Select>
              </Field>
              <Field label="Nama"><Input value={editing.nama} onChange={(e) => setEditing({ ...editing, nama: e.target.value })}/></Field>
              <Field label="Harga Beli"><Input type="number" value={editing.hargaBeli} onChange={(e) => setEditing({ ...editing, hargaBeli: Number(e.target.value) })}/></Field>
              <Field label="Harga Jual"><Input type="number" value={editing.hargaJual} onChange={(e) => setEditing({ ...editing, hargaJual: Number(e.target.value) })}/></Field>
              <Field label="Stok"><Input type="number" value={editing.stok} onChange={(e) => setEditing({ ...editing, stok: Number(e.target.value) })}/></Field>
              <Field label="Stok Minimum"><Input type="number" value={editing.stokMin} onChange={(e) => setEditing({ ...editing, stokMin: Number(e.target.value) })}/></Field>
            </div>
            <div className="flex gap-2 mt-5 justify-end">
              <Btn variant="outline" onClick={() => setEditing(null)}>Batal</Btn>
              <Btn onClick={save}>Simpan</Btn>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
