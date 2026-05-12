import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useId, useMemo, useState } from "react";
import { loadDB, updateDB, type Role, type User } from "@/lib/storage";
import { useAuth } from "@/lib/auth";
import { Btn, Card, Field, Input, Select, Badge, PageHeader, Empty } from "@/components/ui-kit";
import { HandCoins, KeyRound, Search, ShieldCheck, ShieldOff, ShoppingCart, Trash2, UserPlus, Users, X, Crown } from "lucide-react";

export const Route = createFileRoute("/_app/admin/pengguna")({
  component: AdminPengguna,
});

const ROLES: Role[] = ["admin", "kasir", "anggota"];
const ROLE_INFO: Record<Role, { label: string; desc: string; icon: React.ComponentType<{ size?: number; className?: string }> }> = {
  admin: {
    label: "Admin",
    desc: "Akses penuh untuk data koperasi, portal warga, laporan, dan manajemen pengguna.",
    icon: Crown,
  },
  kasir: {
    label: "Kasir",
    desc: "Fokus untuk transaksi POS, produk, dan layanan operasional harian koperasi.",
    icon: ShoppingCart,
  },
  anggota: {
    label: "Anggota",
    desc: "Akses informasi simpanan, pinjaman, UMKM, dan layanan anggota.",
    icon: HandCoins,
  },
};

function AdminPengguna() {
  const { user: me } = useAuth();
  const navigate = useNavigate();
  const [users, setUsers] = useState<User[]>([]);
  const [q, setQ] = useState("");
  const [roleFilter, setRoleFilter] = useState<"semua" | Role>("semua");
  const [statusFilter, setStatusFilter] = useState<"semua" | "aktif" | "nonaktif">("semua");
  const [showAdd, setShowAdd] = useState(false);
  const [resetting, setResetting] = useState<User | null>(null);

  useEffect(() => {
    if (me && me.role !== "admin") navigate({ to: "/dashboard" });
  }, [me, navigate]);

  const refresh = () => setUsers(loadDB().users);
  useEffect(refresh, []);

  const filtered = useMemo(() => {
    return users
      .filter((u) => (roleFilter === "semua" ? true : u.role === roleFilter))
      .filter((u) =>
        statusFilter === "semua"
          ? true
          : statusFilter === "aktif"
            ? u.aktif !== false
            : u.aktif === false,
      )
      .filter((u) => (u.username + " " + u.name).toLowerCase().includes(q.toLowerCase()));
  }, [users, q, roleFilter, statusFilter]);

  const stats = useMemo(() => {
    const total = users.length;
    const aktif = users.filter((u) => u.aktif !== false).length;
    const admin = users.filter((u) => u.role === "admin").length;
    return { total, aktif, nonaktif: total - aktif, admin };
  }, [users]);

  const setRole = (username: string, role: Role) => {
    if (username === me?.username && role !== "admin") {
      alert("Tidak dapat mengubah role akun Anda sendiri.");
      return;
    }
    updateDB((db) => {
      const u = db.users.find((x) => x.username === username);
      if (u) u.role = role;
    });
    refresh();
  };

  const toggleAktif = (username: string) => {
    if (username === me?.username) {
      alert("Tidak dapat menonaktifkan akun Anda sendiri.");
      return;
    }
    updateDB((db) => {
      const u = db.users.find((x) => x.username === username);
      if (u) u.aktif = u.aktif === false ? true : false;
    });
    refresh();
  };

  const hapus = (username: string) => {
    if (username === me?.username) return alert("Tidak dapat menghapus akun Anda sendiri.");
    if (!confirm(`Hapus akun "${username}"? Tindakan ini permanen.`)) return;
    updateDB((db) => {
      db.users = db.users.filter((x) => x.username !== username);
    });
    refresh();
  };

  const resetPwd = (newPwd: string) => {
    if (!resetting) return;
    if (newPwd.length < 6) return alert("Minimal 6 karakter.");
    updateDB((db) => {
      const u = db.users.find((x) => x.username === resetting.username);
      if (u) u.password = newPwd;
    });
    setResetting(null);
    refresh();
    alert("Password berhasil direset.");
  };

  return (
    <div>
      <PageHeader
        title="Manajemen Pengguna"
        desc="Kelola akun, peran, dan status seluruh pengguna sistem."
        actions={
          <Btn onClick={() => setShowAdd(true)} className="w-full sm:w-auto" aria-label="Tambah pengguna baru">
            <UserPlus size={16} aria-hidden="true" /> Tambah Pengguna
          </Btn>
        }
      />

      <div className="grid grid-cols-1 gap-3 mb-6 min-[420px]:grid-cols-2 lg:grid-cols-4">
        <StatBox icon={<Users size={18} aria-hidden="true" />} label="Total Akun" value={stats.total} tone="primary" />
        <StatBox icon={<ShieldCheck size={18} aria-hidden="true" />} label="Aktif" value={stats.aktif} tone="success" />
        <StatBox icon={<ShieldOff size={18} aria-hidden="true" />} label="Nonaktif" value={stats.nonaktif} tone="warning" />
        <StatBox icon={<Crown size={18} aria-hidden="true" />} label="Administrator" value={stats.admin} tone="primary" />
      </div>

      <Card className="mb-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <h3 className="font-display text-lg font-bold">Panduan Role Pengguna</h3>
            <p className="mt-1 text-sm text-muted-foreground">
              Gunakan role sesuai tugas warga atau pengurus agar menu yang tampil tidak membingungkan.
            </p>
          </div>
          <Badge tone="primary">Mudah untuk admin Cimuning</Badge>
        </div>
        <div className="mt-4 grid gap-3 md:grid-cols-3">
          {ROLES.map((role) => {
            const info = ROLE_INFO[role];
            const Icon = info.icon;
            const count = users.filter((u) => u.role === role).length;
            return (
              <div key={role} className="rounded-lg border border-border bg-background p-4">
                <div className="flex items-center gap-3">
                  <span className="grid h-10 w-10 place-items-center rounded-lg bg-primary/10 text-primary">
                    <Icon size={18} aria-hidden="true" />
                  </span>
                  <div>
                    <div className="font-semibold">{info.label}</div>
                    <div className="text-xs text-muted-foreground">{count} akun</div>
                  </div>
                </div>
                <p className="mt-3 text-xs leading-relaxed text-muted-foreground">{info.desc}</p>
              </div>
            );
          })}
        </div>
      </Card>

      <Card className="mb-4">
        <div className="grid gap-3 sm:grid-cols-3">
          <div className="relative">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
            <Input
              aria-label="Cari pengguna berdasarkan nama atau username"
              placeholder="Cari nama / username..."
              value={q}
              onChange={(e) => setQ(e.target.value)}
              className="pl-9"
            />
          </div>
          <Select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value as any)}
            aria-label="Filter pengguna berdasarkan role"
          >
            <option value="semua">Semua Role</option>
            {ROLES.map((r) => (
              <option key={r} value={r}>{r}</option>
            ))}
          </Select>
          <Select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as any)}
            aria-label="Filter pengguna berdasarkan status"
          >
            <option value="semua">Semua Status</option>
            <option value="aktif">Aktif</option>
            <option value="nonaktif">Nonaktif</option>
          </Select>
        </div>
        <p className="sr-only" aria-live="polite">
          {filtered.length} pengguna ditampilkan.
        </p>
        <p className="mt-3 text-xs text-muted-foreground" aria-live="polite">
          Menampilkan {filtered.length} dari {users.length} pengguna. Ubah filter untuk mencari akun warga atau pengurus.
        </p>
      </Card>

      {/* Desktop / tablet table */}
      <Card className="!p-0 overflow-hidden hidden md:block">
        <div className="overflow-x-auto">
          <table className="w-full text-sm stripe-table">
            <thead className="bg-muted/60 text-xs uppercase tracking-wide text-muted-foreground">
              <tr>
                <th scope="col" className="text-left p-3">Pengguna</th>
                <th scope="col" className="text-left p-3">Username</th>
                <th scope="col" className="text-left p-3">Role</th>
                <th scope="col" className="text-left p-3">Status</th>
                <th scope="col" className="text-right p-3">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((u) => {
                const isMe = u.username === me?.username;
                const aktif = u.aktif !== false;
                return (
                  <tr key={u.username} className="border-t border-border">
                    <td className="p-3">
                      <div className="flex items-center gap-3">
                        <div className="h-9 w-9 rounded-full gradient-primary text-primary-foreground grid place-items-center font-bold" aria-hidden="true">
                          {u.name.charAt(0).toUpperCase()}
                        </div>
                        <div className="min-w-0">
                          <div className="font-semibold truncate flex items-center gap-2">
                            {u.name}
                            {isMe && <Badge tone="primary">Anda</Badge>}
                          </div>
                          {u.anggotaId && (
                            <div className="text-xs text-muted-foreground">{u.anggotaId}</div>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="p-3 font-mono text-xs">{u.username}</td>
                    <td className="p-3">
                      <Select
                        value={u.role}
                        onChange={(e) => setRole(u.username, e.target.value as Role)}
                        disabled={isMe}
                        aria-label={`Ubah role untuk ${u.name}`}
                        className="!py-1 !text-xs max-w-[140px]"
                      >
                        {ROLES.map((r) => (
                          <option key={r} value={r}>{r}</option>
                        ))}
                      </Select>
                    </td>
                    <td className="p-3">
                      {aktif ? <Badge tone="success">Aktif</Badge> : <Badge tone="danger">Nonaktif</Badge>}
                    </td>
                    <td className="p-3">
                      <div className="flex items-center justify-end gap-2">
                        <Btn
                          variant="outline"
                          className="!min-h-9 !px-2 !py-1 !text-xs"
                          onClick={() => setResetting(u)}
                          aria-label={`Reset password ${u.name}`}
                        >
                          <KeyRound size={14} aria-hidden="true" /> Reset
                        </Btn>
                        <Btn
                          variant={aktif ? "outline" : "success"}
                          className="!min-h-9 !px-2 !py-1 !text-xs"
                          onClick={() => toggleAktif(u.username)}
                          disabled={isMe}
                          aria-label={`${aktif ? "Nonaktifkan" : "Aktifkan"} akun ${u.name}`}
                        >
                          {aktif ? <ShieldOff size={14} aria-hidden="true" /> : <ShieldCheck size={14} aria-hidden="true" />}
                          {aktif ? "Nonaktifkan" : "Aktifkan"}
                        </Btn>
                        <Btn
                          variant="danger"
                          className="!min-h-9 !px-2 !py-1 !text-xs"
                          onClick={() => hapus(u.username)}
                          disabled={isMe}
                          aria-label={`Hapus akun ${u.name}`}
                        >
                          <Trash2 size={14} aria-hidden="true" />
                        </Btn>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          {filtered.length === 0 && <Empty msg="Tidak ada pengguna ditemukan." />}
        </div>
      </Card>

      {/* Mobile card list */}
      <div className="md:hidden space-y-3">
        {filtered.map((u) => {
          const isMe = u.username === me?.username;
          const aktif = u.aktif !== false;
          return (
            <Card key={u.username} className="!p-4">
              <div className="flex items-start gap-3">
                <div className="h-11 w-11 shrink-0 rounded-full gradient-primary text-primary-foreground grid place-items-center font-bold" aria-hidden="true">
                  {u.name.charAt(0).toUpperCase()}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <div className="font-semibold break-words">{u.name}</div>
                    {isMe && <Badge tone="primary">Anda</Badge>}
                    {aktif ? <Badge tone="success">Aktif</Badge> : <Badge tone="danger">Nonaktif</Badge>}
                  </div>
                  <div className="text-xs font-mono text-muted-foreground mt-0.5 break-all">{u.username}</div>
                </div>
              </div>

              <div className="mt-3">
                <label className="text-xs text-muted-foreground" htmlFor={`role-${u.username}`}>Role</label>
                <Select
                  id={`role-${u.username}`}
                  value={u.role}
                  onChange={(e) => setRole(u.username, e.target.value as Role)}
                  disabled={isMe}
                  aria-label={`Ubah role untuk ${u.name}`}
                  className="mt-1 w-full"
                >
                  {ROLES.map((r) => (
                    <option key={r} value={r}>{r}</option>
                  ))}
                </Select>
              </div>

              <div className="grid grid-cols-1 gap-2 mt-3 min-[420px]:grid-cols-3">
                <Btn
                  variant="outline"
                  className="justify-center !text-xs"
                  onClick={() => setResetting(u)}
                  aria-label={`Reset password ${u.name}`}
                >
                  <KeyRound size={14} aria-hidden="true" /> Reset
                </Btn>
                <Btn
                  variant={aktif ? "outline" : "success"}
                  className="justify-center !text-xs"
                  onClick={() => toggleAktif(u.username)}
                  disabled={isMe}
                  aria-label={`${aktif ? "Nonaktifkan" : "Aktifkan"} akun ${u.name}`}
                >
                  {aktif ? <ShieldOff size={14} aria-hidden="true" /> : <ShieldCheck size={14} aria-hidden="true" />}
                  {aktif ? "Nonaktifkan" : "Aktifkan"}
                </Btn>
                <Btn
                  variant="danger"
                  className="justify-center !text-xs"
                  onClick={() => hapus(u.username)}
                  disabled={isMe}
                  aria-label={`Hapus akun ${u.name}`}
                >
                  <Trash2 size={14} aria-hidden="true" /> Hapus
                </Btn>
              </div>
            </Card>
          );
        })}
        {filtered.length === 0 && (
          <Card><Empty msg="Tidak ada pengguna ditemukan." /></Card>
        )}
      </div>

      {showAdd && <AddUserModal onClose={() => setShowAdd(false)} onSaved={refresh} />}
      {resetting && (
        <ResetModal user={resetting} onClose={() => setResetting(null)} onSubmit={resetPwd} />
      )}
    </div>
  );
}

function StatBox({
  icon,
  label,
  value,
  tone,
}: {
  icon: React.ReactNode;
  label: string;
  value: number;
  tone: "primary" | "success" | "warning";
}) {
  const t = {
    primary: "bg-primary/10 text-primary",
    success: "bg-success/10 text-success",
    warning: "bg-warning/15 text-warning-foreground",
  }[tone];
  return (
    <Card className="flex items-center gap-3">
      <div className={`h-10 w-10 rounded-lg grid place-items-center ${t}`}>{icon}</div>
      <div>
        <div className="text-xs uppercase tracking-wide text-muted-foreground">{label}</div>
        <div className="text-xl font-bold font-display">{value}</div>
      </div>
    </Card>
  );
}

function AddUserModal({ onClose, onSaved }: { onClose: () => void; onSaved: () => void }) {
  const [name, setName] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<Role>("anggota");
  const [err, setErr] = useState("");

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const u = username.trim().toLowerCase();
    if (u.length < 4) return setErr("Username minimal 4 karakter");
    if (password.length < 6) return setErr("Password minimal 6 karakter");
    if (!name.trim()) return setErr("Nama wajib diisi");
    const db = loadDB();
    if (db.users.find((x) => x.username === u)) return setErr("Username sudah terdaftar");
    updateDB((d) => {
      d.users.push({
        username: u,
        password,
        name: name.trim(),
        role,
        aktif: true,
        createdAt: new Date().toISOString(),
      });
    });
    onSaved();
    onClose();
  };

  return (
    <Modal title="Tambah Pengguna Baru" onClose={onClose}>
      <form onSubmit={submit} className="space-y-3">
        <Field label="Nama Lengkap"><Input value={name} onChange={(e) => setName(e.target.value)} /></Field>
        <Field label="Username"><Input value={username} onChange={(e) => setUsername(e.target.value)} /></Field>
        <Field label="Password"><Input type="password" value={password} onChange={(e) => setPassword(e.target.value)} /></Field>
        <Field label="Role">
          <Select value={role} onChange={(e) => setRole(e.target.value as Role)}>
            {ROLES.map((r) => <option key={r} value={r}>{r}</option>)}
          </Select>
          <span className="mt-1 block text-xs leading-relaxed text-muted-foreground">
            {ROLE_INFO[role].desc}
          </span>
        </Field>
        {err && <p className="text-sm text-destructive">{err}</p>}
        <div className="flex flex-col-reverse gap-2 pt-2 sm:flex-row sm:justify-end">
          <Btn type="button" variant="outline" onClick={onClose}>Batal</Btn>
          <Btn type="submit"><UserPlus size={16} aria-hidden="true" /> Simpan</Btn>
        </div>
      </form>
    </Modal>
  );
}

function ResetModal({
  user,
  onClose,
  onSubmit,
}: {
  user: User;
  onClose: () => void;
  onSubmit: (pwd: string) => void;
}) {
  const [pwd, setPwd] = useState("");
  return (
    <Modal title={`Reset Password - ${user.name}`} onClose={onClose}>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          onSubmit(pwd);
        }}
        className="space-y-3"
      >
        <Field label="Password Baru">
          <Input type="text" value={pwd} onChange={(e) => setPwd(e.target.value)} placeholder="Minimal 6 karakter" />
        </Field>
        <div className="flex flex-col-reverse gap-2 pt-2 sm:flex-row sm:justify-end">
          <Btn type="button" variant="outline" onClick={onClose}>Batal</Btn>
          <Btn type="submit"><KeyRound size={16} aria-hidden="true" /> Reset</Btn>
        </div>
      </form>
    </Modal>
  );
}

function Modal({ title, children, onClose }: { title: string; children: React.ReactNode; onClose: () => void }) {
  const titleId = useId();
  return (
    <div
      className="fixed inset-0 z-50 grid place-items-center bg-black/60 backdrop-blur-sm p-4 fade-in"
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
      onKeyDown={(e) => {
        if (e.key === "Escape") onClose();
      }}
    >
      <div className="bg-card text-card-foreground rounded-xl border border-border shadow-elevated w-full max-w-md p-5">
        <div className="flex items-center justify-between mb-4">
          <h3 id={titleId} className="text-lg font-bold font-display">{title}</h3>
          <button
            type="button"
            onClick={onClose}
            className="min-h-10 min-w-10 rounded-md p-2 hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            aria-label="Tutup modal"
          >
            <X size={18} aria-hidden="true" />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}
