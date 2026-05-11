import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import {
  loadDB,
  updateDB,
  uid,
  todayISO,
  type Kegiatan,
} from "@/lib/storage";
import { Btn, Field, Input, Select, Badge, Card, PageHeader } from "@/components/ui-kit";
import { fileToDataUrl } from "@/lib/upload";
import { CalendarDays, Image as ImageIcon, Pencil, Plus, Star, Trash2, Upload, X } from "lucide-react";

export const Route = createFileRoute("/_app/admin/kegiatan")({
  component: AdminKegiatan,
});

const KATEGORI: Kegiatan["kategori"][] = [
  "Gotong Royong",
  "Posyandu",
  "Rapat",
  "Pelatihan",
  "Perayaan",
  "Olahraga",
];

function AdminKegiatan() {
  const [items, setItems] = useState<Kegiatan[]>([]);
  const [editing, setEditing] = useState<Kegiatan | null>(null);
  const [q, setQ] = useState("");

  const refresh = () => setItems(loadDB().kegiatan);
  useEffect(refresh, []);

  const filtered = useMemo(
    () =>
      [...items]
        .sort((a, b) => a.tanggal.localeCompare(b.tanggal))
        .filter((k) => (k.judul + k.kategori + k.lokasi).toLowerCase().includes(q.toLowerCase())),
    [items, q]
  );

  const onSave = (k: Kegiatan) => {
    updateDB((db) => {
      // only one highlight at a time
      if (k.highlight) db.kegiatan.forEach((x) => (x.highlight = false));
      const i = db.kegiatan.findIndex((x) => x.id === k.id);
      if (i >= 0) db.kegiatan[i] = k;
      else db.kegiatan.unshift(k);
    });
    setEditing(null);
    refresh();
  };

  const onDelete = (id: string) => {
    if (!confirm("Hapus kegiatan ini?")) return;
    updateDB((db) => {
      db.kegiatan = db.kegiatan.filter((k) => k.id !== id);
    });
    refresh();
  };

  const toggleHighlight = (id: string) => {
    updateDB((db) => {
      const target = db.kegiatan.find((k) => k.id === id);
      const willBe = !target?.highlight;
      db.kegiatan.forEach((k) => (k.highlight = false));
      if (target) target.highlight = willBe;
    });
    refresh();
  };

  return (
    <div>
      <PageHeader
        title="Kelola Kegiatan"
        desc="Atur agenda kegiatan, unggah banner, dan tentukan kegiatan unggulan untuk countdown."
        actions={
          <Btn onClick={() => setEditing(blank())}>
            <Plus size={16} /> Kegiatan Baru
          </Btn>
        }
      />

      <Card className="mb-5">
        <Input
          placeholder="Cari judul, kategori, lokasi..."
          value={q}
          onChange={(e) => setQ(e.target.value)}
        />
      </Card>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map((k) => (
          <article
            key={k.id}
            className={`rounded-xl border bg-card overflow-hidden flex flex-col ${
              k.highlight ? "border-primary ring-1 ring-primary/30" : "border-border"
            }`}
          >
            <div className="aspect-[16/9] bg-muted relative">
              {k.banner ? (
                <img src={k.banner} alt={k.judul} className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full grid place-items-center text-muted-foreground">
                  <ImageIcon size={32} />
                </div>
              )}
              <div className="absolute top-2 left-2 flex gap-1">
                <Badge tone="primary">{k.kategori}</Badge>
                {k.highlight && <Badge tone="danger">Unggulan</Badge>}
              </div>
            </div>
            <div className="p-4 flex-1 flex flex-col">
              <h3 className="font-semibold leading-snug line-clamp-2">{k.judul}</h3>
              <div className="mt-1 flex items-center gap-2 text-xs text-muted-foreground">
                <CalendarDays size={12} /> {k.tanggal} · {k.waktu}
              </div>
              <div className="mt-1 text-xs text-muted-foreground">📍 {k.lokasi}</div>
              <div className="mt-3 grid grid-cols-3 gap-2">
                <Btn variant="outline" onClick={() => setEditing(k)}>
                  <Pencil size={14} />
                </Btn>
                <Btn
                  variant={k.highlight ? "primary" : "outline"}
                  onClick={() => toggleHighlight(k.id)}
                  title="Jadikan banner countdown"
                >
                  <Star size={14} />
                </Btn>
                <Btn variant="danger" onClick={() => onDelete(k.id)}>
                  <Trash2 size={14} />
                </Btn>
              </div>
            </div>
          </article>
        ))}
        {filtered.length === 0 && (
          <div className="col-span-full text-center text-sm text-muted-foreground py-10 border border-dashed rounded-xl">
            Belum ada kegiatan.
          </div>
        )}
      </div>

      {editing && <Editor item={editing} onSave={onSave} onClose={() => setEditing(null)} />}
    </div>
  );
}

const blank = (): Kegiatan => ({
  id: "K" + uid(),
  judul: "",
  deskripsi: "",
  tanggal: todayISO(),
  waktu: "08.00 - 12.00",
  lokasi: "",
  kategori: "Perayaan",
  highlight: false,
});

function Editor({
  item,
  onSave,
  onClose,
}: {
  item: Kegiatan;
  onSave: (k: Kegiatan) => void;
  onClose: () => void;
}) {
  const [draft, setDraft] = useState<Kegiatan>(item);
  const [err, setErr] = useState<string | null>(null);

  const handleFile = async (f: File | undefined) => {
    if (!f) return;
    try {
      setErr(null);
      const url = await fileToDataUrl(f);
      setDraft((d) => ({ ...d, banner: url }));
    } catch (e) {
      setErr((e as Error).message);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm grid place-items-center p-4 fade-in">
      <div className="w-full max-w-2xl bg-card rounded-2xl shadow-elevated border border-border max-h-[90vh] overflow-y-auto">
        <div className="sticky top-0 bg-card border-b border-border px-5 py-3 flex items-center justify-between z-10">
          <h3 className="font-bold font-display">
            {item.judul ? "Edit Kegiatan" : "Kegiatan Baru"}
          </h3>
          <button onClick={onClose} className="p-2 rounded-md hover:bg-muted">
            <X size={18} />
          </button>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!draft.judul.trim() || !draft.lokasi.trim()) {
              setErr("Judul dan lokasi wajib diisi");
              return;
            }
            onSave(draft);
          }}
          className="p-5 space-y-4"
        >
          <Field label="Banner Kegiatan">
            <div className="rounded-xl border border-dashed border-border bg-muted/30 p-4">
              {draft.banner ? (
                <div className="relative">
                  <img
                    src={draft.banner}
                    alt="preview"
                    className="w-full max-h-64 object-cover rounded-lg"
                  />
                  <button
                    type="button"
                    onClick={() => setDraft((d) => ({ ...d, banner: undefined }))}
                    className="absolute top-2 right-2 p-1.5 rounded-full bg-black/70 text-white hover:bg-black"
                  >
                    <X size={14} />
                  </button>
                </div>
              ) : (
                <label className="flex flex-col items-center justify-center py-8 cursor-pointer text-muted-foreground hover:text-foreground transition">
                  <Upload size={28} />
                  <div className="mt-2 text-sm font-medium">Unggah Banner</div>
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
            <Field label="Tanggal">
              <Input
                type="date"
                value={draft.tanggal}
                onChange={(e) => setDraft({ ...draft, tanggal: e.target.value })}
                required
              />
            </Field>
            <Field label="Waktu">
              <Input
                value={draft.waktu}
                onChange={(e) => setDraft({ ...draft, waktu: e.target.value })}
                placeholder="08.00 - 12.00"
              />
            </Field>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <Field label="Kategori">
              <Select
                value={draft.kategori}
                onChange={(e) =>
                  setDraft({ ...draft, kategori: e.target.value as Kegiatan["kategori"] })
                }
              >
                {KATEGORI.map((k) => (
                  <option key={k} value={k}>
                    {k}
                  </option>
                ))}
              </Select>
            </Field>
            <Field label="Lokasi">
              <Input value={draft.lokasi} onChange={(e) => setDraft({ ...draft, lokasi: e.target.value })} required />
            </Field>
          </div>

          <Field label="Deskripsi">
            <textarea
              value={draft.deskripsi}
              onChange={(e) => setDraft({ ...draft, deskripsi: e.target.value })}
              rows={4}
              maxLength={1000}
              className="w-full px-3 py-2 rounded-lg border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring"
            />
          </Field>

          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={!!draft.highlight}
              onChange={(e) => setDraft({ ...draft, highlight: e.target.checked })}
            />
            <Star size={14} className="text-primary" />
            Jadikan banner countdown di portal warga
          </label>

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
