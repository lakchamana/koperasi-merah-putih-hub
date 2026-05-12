import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { Badge, Btn, Card, Empty, Input, PageHeader, Select } from "@/components/ui-kit";
import { fmtRp, loadDB, updateDB, type UMKM } from "@/lib/storage";
import { useAuth } from "@/lib/auth";
import { CheckCircle2, MessageCircle, Plus, Search, Star, Trash2 } from "lucide-react";

export const Route = createFileRoute("/_app/umkm/")({
  component: UMKMPage,
});

const cats = ["Semua", "Kuliner", "Fashion", "Kerajinan", "Jasa", "Pertanian"];

function UMKMPage() {
  const { user } = useAuth();
  const isAdmin = user?.role === "admin";
  const [umkm, setUmkm] = useState<UMKM[]>([]);
  const [q, setQ] = useState("");
  const [cat, setCat] = useState("Semua");

  const refresh = () => setUmkm(loadDB().umkm);
  useEffect(refresh, []);

  const list = useMemo(
    () =>
      umkm
        .filter((u) => (isAdmin ? true : u.status === "Aktif"))
        .filter((u) => cat === "Semua" || u.kategori === cat)
        .filter((u) => (u.nama + u.pemilik + u.lokasi + u.deskripsi).toLowerCase().includes(q.toLowerCase())),
    [cat, isAdmin, q, umkm],
  );

  const setStatus = (id: string, status: UMKM["status"]) => {
    updateDB((db) => {
      const item = db.umkm.find((u) => u.id === id);
      if (item) item.status = status;
    });
    refresh();
  };

  const remove = (id: string, name: string) => {
    if (!confirm(`Hapus UMKM "${name}" dari daftar Cimuning?`)) return;
    updateDB((db) => {
      db.umkm = db.umkm.filter((u) => u.id !== id);
    });
    refresh();
  };

  return (
    <div>
      <PageHeader
        title={isAdmin ? "Kelola UMKM Cimuning" : "Direktori UMKM Cimuning"}
        desc={
          isAdmin
            ? "Tambah, verifikasi, dan rapikan daftar UMKM yang tampil di Portal Cimuning."
            : "Daftar usaha warga Cimuning yang bisa dihubungi langsung."
        }
        actions={
          isAdmin ? (
            <Link to="/umkm/daftar" className="w-full sm:w-auto">
              <Btn className="w-full justify-center">
                <Plus size={16} aria-hidden="true" /> Tambah UMKM
              </Btn>
            </Link>
          ) : null
        }
      />

      <Card className="mb-5">
        <div className="flex flex-wrap items-end gap-3">
          <div className="relative min-w-[220px] flex-1">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
            <Input
              aria-label="Cari UMKM berdasarkan nama, pemilik, lokasi, atau deskripsi"
              placeholder="Cari UMKM Cimuning..."
              value={q}
              onChange={(e) => setQ(e.target.value)}
              className="pl-9"
            />
          </div>
          <Select className="w-full sm:w-44" value={cat} onChange={(e) => setCat(e.target.value)} aria-label="Filter kategori UMKM">
            {cats.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </Select>
        </div>
        {isAdmin && (
          <p className="mt-3 text-xs text-muted-foreground">
            Data berstatus Aktif akan tampil di Portal Cimuning untuk warga.
          </p>
        )}
      </Card>

      {list.length === 0 ? (
        <Empty msg="UMKM tidak ditemukan." />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {list.map((u) => (
            <Card key={u.id} className="flex flex-col">
              <div className="gradient-primary -mx-5 -mt-5 mb-3 grid h-32 place-items-center rounded-t-xl text-primary-foreground">
                <div className="font-display text-3xl font-bold">{u.nama.charAt(0)}</div>
              </div>
              <div className="mb-1 flex items-start gap-2">
                <h3 className="flex-1 text-lg font-bold leading-tight">{u.nama}</h3>
                <Badge tone={u.status === "Aktif" ? "success" : "warning"}>{u.status}</Badge>
              </div>
              <div className="mb-2 text-xs text-muted-foreground">
                {u.pemilik} - {u.kategori} - {u.lokasi}
              </div>
              <div className="mb-2 flex items-center gap-1 text-sm text-warning">
                <Star size={14} fill="currentColor" aria-hidden="true" />
                <span className="text-foreground">{u.rating || "Baru"}</span>
              </div>
              <p className="flex-1 text-sm text-muted-foreground">{u.deskripsi}</p>
              {u.produk.length > 0 && (
                <div className="mt-3 border-t border-border pt-2 text-sm">
                  <div className="mb-1 text-xs uppercase text-muted-foreground">Produk</div>
                  {u.produk.slice(0, 2).map((p) => (
                    <div key={p.nama} className="flex justify-between gap-3">
                      <span>{p.nama}</span>
                      <span className="font-semibold">{fmtRp(p.harga)}</span>
                    </div>
                  ))}
                </div>
              )}
              {isAdmin ? (
                <div className="mt-4 grid gap-2 min-[420px]:grid-cols-2">
                  <Btn
                    variant={u.status === "Aktif" ? "outline" : "success"}
                    className="justify-center"
                    onClick={() => setStatus(u.id, u.status === "Aktif" ? "Pending" : "Aktif")}
                    aria-label={`${u.status === "Aktif" ? "Sembunyikan" : "Aktifkan"} ${u.nama} di portal`}
                  >
                    <CheckCircle2 size={16} aria-hidden="true" />
                    {u.status === "Aktif" ? "Sembunyikan" : "Aktifkan"}
                  </Btn>
                  <Btn variant="danger" className="justify-center" onClick={() => remove(u.id, u.nama)} aria-label={`Hapus ${u.nama}`}>
                    <Trash2 size={16} aria-hidden="true" /> Hapus
                  </Btn>
                </div>
              ) : (
                <a href={`https://wa.me/${u.kontak.replace(/^0/, "62")}`} target="_blank" rel="noreferrer" className="mt-3">
                  <Btn variant="success" className="w-full justify-center">
                    <MessageCircle size={16} aria-hidden="true" /> Hubungi WhatsApp
                  </Btn>
                </a>
              )}
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
