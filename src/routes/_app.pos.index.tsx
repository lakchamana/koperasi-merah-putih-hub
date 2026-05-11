import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { Card, PageHeader, Btn, Input, Select, Field, Empty, Badge } from "@/components/ui-kit";
import { fmtRp, loadDB, updateDB, uid, todayISO, type TrxItem } from "@/lib/storage";
import { useAuth } from "@/lib/auth";
import { Search, Trash2, Printer, Save, X } from "lucide-react";

export const Route = createFileRoute("/_app/pos/")({
  component: POSPage,
});

function POSPage() {
  const { user } = useAuth();
  const [tick, setTick] = useState(0);
  const db = useMemo(() => loadDB(), [tick]);
  const [q, setQ] = useState("");
  const [cart, setCart] = useState<TrxItem[]>([]);
  const [metode, setMetode] = useState<"Tunai" | "Transfer" | "Debit" | "Kredit Anggota">("Tunai");
  const [bayar, setBayar] = useState(0);
  const [diskon, setDiskon] = useState(0);
  const [showStruk, setShowStruk] = useState<null | { items: TrxItem[]; total: number; bayar: number; metode: string; tanggal: string }>(null);

  const filtered = db.produk.filter(
    (p) => p.nama.toLowerCase().includes(q.toLowerCase()) || p.kode.toLowerCase().includes(q.toLowerCase()),
  );

  const addToCart = (id: string) => {
    const p = db.produk.find((x) => x.id === id);
    if (!p || p.stok <= 0) return;
    setCart((c) => {
      const ex = c.find((i) => i.produkId === id);
      if (ex) return c.map((i) => (i.produkId === id ? { ...i, qty: Math.min(i.qty + 1, p.stok) } : i));
      return [...c, { produkId: id, nama: p.nama, qty: 1, harga: p.hargaJual }];
    });
  };

  const subtotal = cart.reduce((s, i) => s + i.qty * i.harga, 0);
  const total = Math.max(0, subtotal - diskon);
  const kembali = metode === "Tunai" ? Math.max(0, bayar - total) : 0;

  const proses = () => {
    if (cart.length === 0) return;
    if (metode === "Tunai" && bayar < total) {
      alert("Pembayaran kurang");
      return;
    }
    const id = uid("TRX-");
    const tanggal = new Date().toISOString();
    updateDB((d) => {
      d.transaksi.push({
        id,
        tanggal,
        items: cart,
        total,
        bayar: metode === "Tunai" ? bayar : total,
        metode,
        kasir: user?.name ?? "Kasir",
        diskon,
      });
      cart.forEach((it) => {
        const p = d.produk.find((x) => x.id === it.produkId);
        if (p) p.stok -= it.qty;
      });
    });
    setShowStruk({ items: cart, total, bayar: metode === "Tunai" ? bayar : total, metode, tanggal });
    setCart([]);
    setBayar(0);
    setDiskon(0);
    setTick((t) => t + 1);
  };

  return (
    <div>
      <PageHeader title="Point of Selling" desc="Kasir digital dengan keranjang dan metode pembayaran lengkap." />
      <div className="grid lg:grid-cols-5 gap-4">
        <Card className="lg:col-span-3">
          <div className="relative mb-3">
            <Search size={16} className="absolute left-3 top-3 text-muted-foreground" />
            <Input className="pl-9" placeholder="Cari nama atau kode produk..." value={q} onChange={(e) => setQ(e.target.value)} />
          </div>
          <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-3 max-h-[60vh] overflow-y-auto">
            {filtered.map((p) => (
              <button
                key={p.id}
                onClick={() => addToCart(p.id)}
                className="text-left p-3 rounded-lg border border-border hover:border-primary hover:shadow-soft transition-all bg-card"
              >
                <div className="text-xs text-muted-foreground">{p.kode}</div>
                <div className="font-semibold text-sm leading-tight line-clamp-2">{p.nama}</div>
                <div className="mt-2 flex justify-between items-end">
                  <span className="text-primary font-bold text-sm">{fmtRp(p.hargaJual)}</span>
                  <Badge tone={p.stok <= p.stokMin ? "danger" : "default"}>Stok {p.stok}</Badge>
                </div>
              </button>
            ))}
            {filtered.length === 0 && <Empty msg="Produk tidak ditemukan." />}
          </div>
        </Card>

        <Card className="lg:col-span-2 flex flex-col">
          <h3 className="font-semibold mb-3">Keranjang ({cart.length})</h3>
          <div className="flex-1 overflow-y-auto max-h-[40vh]">
            {cart.length === 0 ? (
              <Empty msg="Keranjang kosong." />
            ) : (
              <ul className="space-y-2">
                {cart.map((it) => (
                  <li key={it.produkId} className="flex items-center gap-2 text-sm border-b border-border pb-2">
                    <div className="flex-1 min-w-0">
                      <div className="font-medium truncate">{it.nama}</div>
                      <div className="text-xs text-muted-foreground">{fmtRp(it.harga)} × {it.qty}</div>
                    </div>
                    <input
                      type="number"
                      min={1}
                      value={it.qty}
                      onChange={(e) => setCart((c) => c.map((x) => x.produkId === it.produkId ? { ...x, qty: Math.max(1, Number(e.target.value)) } : x))}
                      className="w-16 px-2 py-1 border border-input rounded-md text-sm"
                    />
                    <button onClick={() => setCart((c) => c.filter((x) => x.produkId !== it.produkId))} className="text-destructive p-1"><Trash2 size={16}/></button>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="mt-3 space-y-2 text-sm border-t border-border pt-3">
            <div className="flex justify-between"><span>Subtotal</span><span>{fmtRp(subtotal)}</span></div>
            <Field label="Diskon (Rp)">
              <Input type="number" value={diskon} onChange={(e) => setDiskon(Number(e.target.value))} />
            </Field>
            <div className="flex justify-between font-bold text-base text-primary"><span>Total</span><span>{fmtRp(total)}</span></div>
            <Field label="Metode Bayar">
              <Select value={metode} onChange={(e) => setMetode(e.target.value as "Tunai" | "Transfer" | "Debit" | "Kredit Anggota")}>
                <option>Tunai</option>
                <option>Transfer</option>
                <option>Debit</option>
                <option>Kredit Anggota</option>
              </Select>
            </Field>
            {metode === "Tunai" && (
              <>
                <Field label="Bayar">
                  <Input type="number" value={bayar} onChange={(e) => setBayar(Number(e.target.value))} />
                </Field>
                <div className="flex justify-between"><span>Kembali</span><span className="font-semibold">{fmtRp(kembali)}</span></div>
              </>
            )}
            <div className="flex gap-2 pt-2">
              <Btn variant="outline" className="flex-1 justify-center"><Save size={16}/> Tahan</Btn>
              <Btn className="flex-1 justify-center" onClick={proses}>Proses Bayar</Btn>
            </div>
          </div>
        </Card>
      </div>

      {showStruk && (
        <div className="fixed inset-0 bg-black/40 grid place-items-center z-50 p-4">
          <div className="bg-card text-card-foreground max-w-sm w-full rounded-xl p-6 print:shadow-none print:border-0">
            <div className="flex items-center justify-between mb-3 print:hidden">
              <h3 className="font-bold">Struk Pembayaran</h3>
              <button onClick={() => setShowStruk(null)}><X size={18}/></button>
            </div>
            <div className="text-center border-b border-dashed border-border pb-2 mb-2">
              <div className="font-bold">KOPERASI MERAH PUTIH</div>
              <div className="text-xs">{showStruk.tanggal.replace("T", " ").slice(0, 16)}</div>
            </div>
            <div className="space-y-1 text-sm">
              {showStruk.items.map((it) => (
                <div key={it.produkId} className="flex justify-between">
                  <span>{it.nama} × {it.qty}</span>
                  <span>{fmtRp(it.harga * it.qty)}</span>
                </div>
              ))}
            </div>
            <div className="border-t border-dashed border-border my-2 pt-2 text-sm">
              <div className="flex justify-between font-bold"><span>Total</span><span>{fmtRp(showStruk.total)}</span></div>
              <div className="flex justify-between"><span>Bayar ({showStruk.metode})</span><span>{fmtRp(showStruk.bayar)}</span></div>
              <div className="flex justify-between"><span>Kembali</span><span>{fmtRp(showStruk.bayar - showStruk.total)}</span></div>
            </div>
            <div className="text-center text-xs mt-3 text-muted-foreground">Terima kasih telah berbelanja</div>
            <div className="flex gap-2 mt-4 print:hidden">
              <Btn variant="outline" className="flex-1 justify-center" onClick={() => window.print()}><Printer size={16}/> Cetak</Btn>
              <Btn className="flex-1 justify-center" onClick={() => setShowStruk(null)}>Tutup</Btn>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
