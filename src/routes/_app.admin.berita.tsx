import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import {
  loadDB,
  updateDB,
  uid,
  todayISO,
  type Berita,
} from "@/lib/storage";
import { Btn, Field, Input, Select, Badge, Card } from "@/components/ui-kit";
import { PageHeader } from "@/components/ui-kit";
import { fileToDataUrl } from "@/lib/upload";
import { Image as ImageIcon, Pencil, Plus, Trash2, Upload, X } from "lucide-react";

export const Route = createFileRoute("/_app/admin/berita")({
  component: AdminBerita,
});

const KATEGORI: Berita["kategori"][] = ["Pengumuman", "Berita", "Sosial", "Pembangunan"];

function AdminBerita() {
  const [items, setItems] = useState<Berita[]>([]);
  const [editing, setEditing] = useState<Berita | null>(null);
  const [q, setQ] = useState("");

  const refresh = () => setItems(loadDB().berita);
  useEffect(refresh, []);

  const filtered = useMemo(
    () =>
      [...items]
        .sort((a, b) => b.tanggal.localeCompare(a.tanggal))
        .filter((b) => (b.judul + b.kategori).toLowerCase().includes(q.toLowerCase())),
    [items, q]
  );

  const onSave = (b: Berita) => {
    updateDB((db) => {
      const i = db.berita.findIndex((x) => x.id === b.id);
      if (i >= 0) db.berita[i] = b;
      else db.berita.unshift(b);
    });
    setEditing(null);
    refresh();
  };

  const onDelete = (id: string) => {
    if (!confirm("Hapus berita ini?")) return;
    updateDB((db) => {
      db.berita = db.berita.filter((b) => b.id !== id);
    });
    refresh();
  };

  return (
    <div>
      <PageHeader
        title="Kelola Berita"
        desc="Tambah, edit, dan unggah foto berita Desa Cimuning."
        actions={
          <Btn onClick={() => setEditing(blank())}>
            <Plus size={16} /> Berita Baru
          </Btn>
        }
      />

      <Card className="mb-5">
        <Input
          placeholder="Cari judul atau kategori..."
          value={q}
          onChange={(e) => setQ(e.target.value)}
        />
      </Card>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map((b) => (
          <article
            key={b.id}
            className="rounded-xl border border-border bg-card overflow-hidden flex flex-col"
          >
            <div className="aspect-[16/9] bg-muted relative">
              {b.gambar ? (
                <img src={b.gambar} alt={b.judul} className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full grid place-items-center text-muted-foreground">
                  <ImageIcon size={32} />
                </div>
              )}
              <div className="absolute top-2 left-2">
                <Badge tone="primary">{b.kategori}</Badge>
              </div>
            </div>
            <div className="p-4 flex-1 flex flex-col">
              <h3 className="font-semibold leading-snug line-clamp-2">{b.judul}</h3>
              <p className="mt-1 text-xs text-muted-foreground line-clamp-2">{b.ringkasan}</p>
              <div className="mt-2 text-[11px] text-muted-foreground">
                {b.penulis} · {b.tanggal}
              </div>
              <div className="mt-3 flex gap-2">
                <Btn variant="outline" className="flex-1" onClick={() => setEditing(b)}>
                  <Pencil size={14} /> Edit
                </Btn>
                <Btn variant="danger" onClick={() => onDelete(b.id)}>
                  <Trash2 size={14} />
                </Btn>
              </div>
            </div>
          </article>
        ))}
        {filtered.length === 0 && (
          <div className="col-span-full text-center text-sm text-muted-foreground py-10 border border-dashed rounded-xl">
            Belum ada berita.
          </div>
        )}
      </div>

      {editing && <Editor item={editing} onSave={onSave} onClose={() => setEditing(null)} />}
    </div>
  );
}

const blank = (): Berita => ({
  id: "B" + uid(),
  judul: "",
  ringkasan: "",
  isi: "",
  kategori: "Berita",
  tanggal: todayISO(),
  penulis: "Admin Cimuning",
});

function Editor({
  item,
  onSave,
  onClose,
}: {
  item: Berita;
  onSave: (b: Berita) => void;
  onClose: () => void;
}) {
  const [draft, setDraft] = useState<Berita>(item);
  const [err, setErr] = useState<string | null>(null);

  const handleFile = async (f: File | undefined) => {
    if (!f) return;
    try {
      setErr(null);
      const url = await fileToDataUrl(f);
      setDraft((d) => ({ ...d, gambar: url }));
    } catch (e) {
      setErr((e as Error).message);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm grid place-items-center p-4 fade-in">
      <div className="w-full max-w-2xl bg-card rounded-2xl shadow-elevated border border-border max-h-[90vh] overflow-y-auto">
        <div className="sticky top-0 bg-card border-b border-border px-5 py-3 flex items-center justify-between z-10">
          <h3 className="font-bold font-display">
            {item.judul ? "Edit Berita" : "Berita Baru"}
          </h3>
          <button onClick={onClose} className="p-2 rounded-md hover:bg-muted">
            <X size={18} />
          </button>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!draft.judul.trim() || !draft.ringkasan.trim()) {
              setErr("Judul dan ringkasan wajib diisi");
              return;
            }
            onSave(draft);
          }}
          className="p-5 space-y-4"
        >
          <Field label="Foto Berita">
            <div className="rounded-xl border border-dashed border-border bg-muted/30 p-4">
              {draft.gambar ? (
                <div className="relative">
                  <img
                    src={draft.gambar}
                    alt="preview"
                    className="w-full max-h-64 object-cover rounded-lg"
                  />
                  <button
                    type="button"
                    onClick={() => setDraft((d) => ({ ...d, gambar: undefined }))}
                    className="absolute top-2 right-2 p-1.5 rounded-full bg-black/70 text-white hover:bg-black"
                  >
                    <X size={14} />
                  </button>
                </div>
              ) : (
                <label className="flex flex-col items-center justify-center py-8 cursor-pointer text-muted-foreground hover:text-foreground transition">
                  <Upload size={28} />
                  <div className="mt-2 text-sm font-medium">Unggah Foto</div>
                  <div className="text-xs">JPG/PNG · maks 1.5 MB</div>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => handleFile(e.target.files?.[0])}
                  />
                </label>
              )}
            </div>
          </Field>

          <Field label="Judul">
            <Input value={draft.judul} onChange={(e) => setDraft({ ...draft, judul: e.target.value })} required maxLength={140} />
          </Field>

          <div className="grid grid-cols-2 gap-3">
            <Field label="Kategori">
              <Select
                value={draft.kategori}
                onChange={(e) => setDraft({ ...draft, kategori: e.target.value as Berita["kategori"] })}
              >
                {KATEGORI.map((k) => (
                  <option key={k} value={k}>
                    {k}
                  </option>
                ))}
              </Select>
            </Field>
            <Field label="Tanggal">
              <Input
                type="date"
                value={draft.tanggal}
                onChange={(e) => setDraft({ ...draft, tanggal: e.target.value })}
              />
            </Field>
          </div>

          <Field label="Penulis">
            <Input value={draft.penulis} onChange={(e) => setDraft({ ...draft, penulis: e.target.value })} maxLength={80} />
          </Field>

          <Field label="Ringkasan">
            <textarea
              value={draft.ringkasan}
              onChange={(e) => setDraft({ ...draft, ringkasan: e.target.value })}
              rows={3}
              maxLength={300}
              required
              className="w-full px-3 py-2 rounded-lg border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring"
            />
          </Field>

          <Field label="Isi Berita">
            <textarea
              value={draft.isi}
              onChange={(e) => setDraft({ ...draft, isi: e.target.value })}
              rows={6}
              maxLength={4000}
              className="w-full px-3 py-2 rounded-lg border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring"
            />
          </Field>

          {err && (
            <div className="p-3 rounded-lg bg-primary/10 text-primary text-sm">{err}</div>
          )}

          <div className="flex justify-end gap-2 pt-2 border-t border-border">
            <Btn type="button" variant="outline" onClick={onClose}>
              Batal
            </Btn>
            <Btn type="submit">Simpan</Btn>
          </div>
        </form>
      </div>
    </div>
  );
}
