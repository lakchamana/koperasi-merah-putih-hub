import { createFileRoute, Link } from "@tanstack/react-router";
import { Card, PageHeader } from "@/components/ui-kit";
import { PiggyBank, HandCoins, Users } from "lucide-react";

export const Route = createFileRoute("/_app/simpan-pinjam")({
  component: SP,
});

function SP() {
  return (
    <div>
      <PageHeader title="Simpan Pinjam" desc="Modul keuangan terintegrasi: anggota, simpanan, dan pinjaman." />
      <div className="grid sm:grid-cols-3 gap-4">
        {[
          { to:"/anggota", title:"Anggota", desc:"Kelola data dan status keanggotaan.", icon:<Users size={28}/> },
          { to:"/simpanan", title:"Simpanan", desc:"Pokok, Wajib, Sukarela, dan Berjangka.", icon:<PiggyBank size={28}/> },
          { to:"/pinjaman", title:"Pinjaman", desc:"Pengajuan dan jadwal angsuran.", icon:<HandCoins size={28}/> },
        ].map(c => (
          <Link key={c.to} to={c.to}>
            <Card className="hover:shadow-elevated hover:-translate-y-0.5 transition-all cursor-pointer">
              <div className="text-primary mb-3">{c.icon}</div>
              <h3 className="font-bold text-lg">{c.title}</h3>
              <p className="text-sm text-muted-foreground mt-1">{c.desc}</p>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
}
