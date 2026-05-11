import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { Card, PageHeader, Btn, Input, Select, Badge, Empty } from "@/components/ui-kit";
import { fmtRp, loadDB } from "@/lib/storage";
import { MessageCircle, Star, Plus } from "lucide-react";

export const Route = createFileRoute("/_app/umkm/")({
  component: UMKMPage,
});

const cats = ["Semua","Kuliner","Fashion","Kerajinan","Jasa","Pertanian"];

function UMKMPage() {
  const db = loadDB();
  const [q,setQ]=useState("");
  const [cat,setCat]=useState("Semua");
  const list = db.umkm.filter(u => u.status==="Aktif" && (cat==="Semua"||u.kategori===cat) && u.nama.toLowerCase().includes(q.toLowerCase()));

  return (
    <div>
      <PageHeader title="Direktori UMKM" desc="Marketplace dan direktori UMKM anggota Koperasi Merah Putih."
        actions={<Link to="/umkm/daftar"><Btn><Plus size={16}/> Daftarkan UMKM</Btn></Link>} />

      <Card className="mb-5">
        <div className="flex flex-wrap gap-3 items-end">
          <div className="flex-1 min-w-[200px]">
            <Input placeholder="Cari UMKM..." value={q} onChange={(e)=>setQ(e.target.value)}/>
          </div>
          <Select className="w-44" value={cat} onChange={(e)=>setCat(e.target.value)}>
            {cats.map(c=><option key={c}>{c}</option>)}
          </Select>
        </div>
      </Card>

      {list.length===0 ? <Empty msg="UMKM tidak ditemukan."/> : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {list.map(u=>(
            <Card key={u.id} className="flex flex-col">
              <div className="h-32 -mx-5 -mt-5 mb-3 rounded-t-xl gradient-primary grid place-items-center text-primary-foreground">
                <div className="text-3xl font-display font-bold">{u.nama.charAt(0)}</div>
              </div>
              <div className="flex items-center gap-2 mb-1">
                <h3 className="font-bold text-lg flex-1">{u.nama}</h3>
                {u.badge && <Badge tone="primary">{u.badge}</Badge>}
              </div>
              <div className="text-xs text-muted-foreground mb-2">{u.pemilik} · {u.lokasi}</div>
              <div className="flex items-center gap-1 text-warning text-sm mb-2"><Star size={14} fill="currentColor"/> <span className="text-foreground">{u.rating}</span></div>
              <p className="text-sm text-muted-foreground flex-1">{u.deskripsi}</p>
              {u.produk.length>0 && (
                <div className="mt-3 text-sm border-t border-border pt-2">
                  <div className="text-xs uppercase text-muted-foreground mb-1">Produk</div>
                  {u.produk.slice(0,2).map((p,i)=><div key={i} className="flex justify-between"><span>{p.nama}</span><span className="font-semibold">{fmtRp(p.harga)}</span></div>)}
                </div>
              )}
              <a href={`https://wa.me/${u.kontak.replace(/^0/,"62")}`} target="_blank" rel="noreferrer" className="mt-3">
                <Btn variant="success" className="w-full justify-center"><MessageCircle size={16}/> Hubungi WhatsApp</Btn>
              </a>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
