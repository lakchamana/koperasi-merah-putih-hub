import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Card, PageHeader, Btn, Field, Input } from "@/components/ui-kit";
import { loadDB, resetDB, updateDB } from "@/lib/storage";

export const Route = createFileRoute("/_app/pengaturan")({
  component: Pengaturan,
});

function Pengaturan() {
  const db = loadDB();
  const [bunga,setBunga]=useState(db.config.bungaSimpanan);
  const [denda,setDenda]=useState(db.config.dendaPersen);

  const save = () => {
    updateDB((d)=>{ d.config.bungaSimpanan = bunga; d.config.dendaPersen = denda; });
    alert("Pengaturan tersimpan.");
  };

  return (
    <div className="max-w-2xl">
      <PageHeader title="Pengaturan Sistem" desc="Konfigurasi parameter koperasi." />
      <Card className="space-y-4">
        <div className="grid sm:grid-cols-2 gap-3">
          <Field label="Bunga Simpanan (% / tahun)"><Input type="number" value={bunga} onChange={e=>setBunga(Number(e.target.value))}/></Field>
          <Field label="Denda Keterlambatan (% / hari)"><Input type="number" value={denda} onChange={e=>setDenda(Number(e.target.value))}/></Field>
        </div>
        <div className="flex justify-between items-center pt-3 border-t border-border">
          <Btn variant="danger" onClick={()=>{ if(confirm("Reset semua data ke contoh awal?")){resetDB(); location.reload();} }}>Reset Data Demo</Btn>
          <Btn onClick={save}>Simpan</Btn>
        </div>
      </Card>
    </div>
  );
}
