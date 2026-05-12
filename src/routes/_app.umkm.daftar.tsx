import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Card, PageHeader, Btn, Input, Field, Select } from "@/components/ui-kit";
import { updateDB, uid } from "@/lib/storage";
import { useAuth } from "@/lib/auth";

export const Route = createFileRoute("/_app/umkm/daftar")({
  component: UMKMDaftar,
});

function UMKMDaftar() {
  const nav = useNavigate();
  const { user } = useAuth();
  const [form,setForm]=useState({ nama:"", pemilik:"", kategori:"Kuliner", deskripsi:"", kontak:"", lokasi:"" });

  useEffect(() => {
    if (user && user.role !== "admin") nav({ to: "/umkm" });
  }, [nav, user]);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    updateDB((d)=>{ d.umkm.push({ id: uid("U-"), ...form, status:"Aktif", rating:0, produk:[] }); });
    alert("UMKM berhasil ditambahkan ke daftar Cimuning.");
    nav({ to: "/umkm" });
  };

  return (
    <div className="max-w-2xl">
      <PageHeader title="Tambah UMKM Cimuning" desc="Masukkan usaha warga agar tampil di daftar UMKM Cimuning." />
      <Card>
        <form onSubmit={submit} className="grid sm:grid-cols-2 gap-3">
          <Field label="Nama Usaha"><Input required value={form.nama} onChange={e=>setForm({...form,nama:e.target.value})}/></Field>
          <Field label="Pemilik"><Input required value={form.pemilik} onChange={e=>setForm({...form,pemilik:e.target.value})}/></Field>
          <Field label="Kategori">
            <Select value={form.kategori} onChange={e=>setForm({...form,kategori:e.target.value})}>
              <option>Kuliner</option><option>Fashion</option><option>Kerajinan</option><option>Jasa</option><option>Pertanian</option>
            </Select>
          </Field>
          <Field label="Lokasi"><Input required value={form.lokasi} onChange={e=>setForm({...form,lokasi:e.target.value})}/></Field>
          <Field label="No. WhatsApp"><Input required value={form.kontak} onChange={e=>setForm({...form,kontak:e.target.value})}/></Field>
          <div className="sm:col-span-2">
            <Field label="Deskripsi Usaha">
              <textarea rows={4} required value={form.deskripsi} onChange={e=>setForm({...form,deskripsi:e.target.value})}
                className="w-full px-3 py-2 rounded-lg border border-input bg-background text-sm"/>
            </Field>
          </div>
          <div className="sm:col-span-2 flex justify-end gap-2"><Btn variant="outline" type="button" onClick={()=>nav({to:"/umkm"})}>Batal</Btn><Btn type="submit">Simpan UMKM</Btn></div>
        </form>
      </Card>
    </div>
  );
}
