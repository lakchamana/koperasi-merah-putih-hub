import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { useAuth } from "@/lib/auth";
import { Btn, Field, Input, Select } from "@/components/ui-kit";
import logo from "@/assets/logo-cimuning.png";
import type { Role } from "@/lib/storage";
import { ArrowLeft, KeyRound, LogIn, ShieldCheck, UserPlus } from "lucide-react";

export const Route = createFileRoute("/login")({
  component: LoginPage,
});

type Tab = "login" | "register" | "forgot";

function LoginPage() {
  const { login, register, resetPassword, user } = useAuth();
  const navigate = useNavigate();
  const [tab, setTab] = useState<Tab>("login");

  if (user) {
    navigate({ to: "/dashboard" });
  }

  return (
    <div className="min-h-screen grid lg:grid-cols-5 bg-background">
      {/* Brand panel */}
      <div className="hidden lg:flex lg:col-span-2 flex-col justify-between p-10 bg-black text-white relative overflow-hidden">
        <div className="absolute -top-32 -right-32 w-96 h-96 rounded-full bg-primary/30 blur-3xl" />
        <div className="absolute -bottom-32 -left-32 w-96 h-96 rounded-full bg-primary/20 blur-3xl" />
        <div className="relative">
          <Link to="/" className="inline-flex items-center gap-2 text-sm text-white/60 hover:text-white">
            <ArrowLeft size={14} /> Kembali ke Portal
          </Link>
        </div>
        <div className="relative">
          <img src={logo} alt="Cimuning" className="h-20 w-20 mb-6 drop-shadow-2xl" width={80} height={80} />
          <h1 className="text-4xl font-extrabold font-display leading-tight">
            Koperasi
            <br />
            <span className="text-primary">Merah Putih</span>
          </h1>
          <p className="mt-4 text-white/70 max-w-sm leading-relaxed">
            Sistem terintegrasi POS, simpan-pinjam, UMKM, dan portal warga
            Desa Cimuning.
          </p>
          <div className="mt-8 grid grid-cols-3 gap-3 max-w-sm">
            {[
              { label: "Aman", icon: ShieldCheck },
              { label: "Modern", icon: KeyRound },
              { label: "Profesional", icon: LogIn },
            ].map((b) => (
              <div key={b.label} className="rounded-lg bg-white/5 border border-white/10 p-3 text-center">
                <b.icon size={18} className="mx-auto text-primary" />
                <div className="text-[11px] mt-1 text-white/70">{b.label}</div>
              </div>
            ))}
          </div>
        </div>
        <div className="relative text-xs text-white/40">
          © {new Date().getFullYear()} Koperasi Merah Putih · Desa Cimuning
        </div>
      </div>

      {/* Form panel */}
      <div className="lg:col-span-3 flex items-center justify-center p-6">
        <div className="w-full max-w-md">
          <Link to="/" className="lg:hidden inline-flex items-center gap-2 text-xs text-muted-foreground hover:text-foreground mb-4">
            <ArrowLeft size={14} /> Kembali ke Portal
          </Link>
          <div className="lg:hidden flex items-center gap-3 mb-6">
            <img src={logo} alt="Cimuning" className="h-12 w-12" width={48} height={48} />
            <div>
              <div className="font-bold font-display">Koperasi Merah Putih</div>
              <div className="text-[11px] text-muted-foreground">Portal Desa Cimuning</div>
            </div>
          </div>

          {/* Tabs */}
          <div className="flex bg-muted rounded-lg p-1 text-sm mb-6">
            {([
              { id: "login", label: "Masuk" },
              { id: "register", label: "Daftar" },
              { id: "forgot", label: "Lupa Sandi" },
            ] as const).map((t) => (
              <button
                key={t.id}
                onClick={() => setTab(t.id)}
                className={`flex-1 px-3 py-2 rounded-md transition font-medium ${
                  tab === t.id
                    ? "bg-card shadow-sm text-foreground"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          {tab === "login" && <LoginForm onLogin={login} onDone={() => navigate({ to: "/dashboard" })} />}
          {tab === "register" && <RegisterForm onRegister={register} onDone={() => setTab("login")} />}
          {tab === "forgot" && <ForgotForm onReset={resetPassword} onDone={() => setTab("login")} />}
        </div>
      </div>
    </div>
  );
}

function FormCard({ title, desc, children }: { title: string; desc: string; children: React.ReactNode }) {
  return (
    <div className="bg-card border border-border rounded-2xl p-7 shadow-soft fade-in">
      <h2 className="text-2xl font-bold font-display">{title}</h2>
      <p className="text-sm text-muted-foreground mt-1 mb-6">{desc}</p>
      {children}
    </div>
  );
}

function Alert({ tone, children }: { tone: "error" | "success"; children: React.ReactNode }) {
  const cls = tone === "error"
    ? "bg-primary/10 text-primary border-primary/30"
    : "bg-success/10 text-success border-success/30";
  return <div className={`mt-4 p-3 rounded-lg border text-sm ${cls}`}>{children}</div>;
}

function LoginForm({ onLogin, onDone }: { onLogin: ReturnType<typeof useAuth>["login"]; onDone: () => void }) {
  const [username, setUsername] = useState("admincimuning");
  const [password, setPassword] = useState("cimuningjaya123");
  const [role, setRole] = useState<Role>("admin");
  const [err, setErr] = useState<string | null>(null);

  return (
    <FormCard title="Masuk ke Sistem" desc="Akses dashboard sesuai peran Anda.">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          const error = onLogin(username.trim().toLowerCase(), password, role);
          if (error) setErr(error);
          else onDone();
        }}
        className="space-y-4"
      >
        <Field label="Username">
          <Input value={username} onChange={(e) => setUsername(e.target.value)} required autoComplete="username" />
        </Field>
        <Field label="Password">
          <Input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required autoComplete="current-password" />
        </Field>
        <Field label="Peran">
          <Select value={role} onChange={(e) => setRole(e.target.value as Role)}>
            <option value="admin">Admin</option>
            <option value="kasir">Kasir</option>
            <option value="anggota">Anggota</option>
          </Select>
        </Field>
        {err && <Alert tone="error">{err}</Alert>}
        <Btn type="submit" className="w-full justify-center">
          <LogIn size={16} /> Masuk
        </Btn>
        <div className="mt-2 text-xs text-muted-foreground bg-muted rounded-lg p-3 leading-relaxed">
          <div className="font-semibold mb-1 text-foreground">Akun demo</div>
          admincimuning / cimuningjaya123 (Admin) · kasir / kasir · anggota / anggota
        </div>
      </form>
    </FormCard>
  );
}

function RegisterForm({
  onRegister,
  onDone,
}: {
  onRegister: ReturnType<typeof useAuth>["register"];
  onDone: () => void;
}) {
  const [name, setName] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [role, setRole] = useState<Role>("anggota");
  const [err, setErr] = useState<string | null>(null);
  const [ok, setOk] = useState<string | null>(null);

  return (
    <FormCard title="Daftar Akun Baru" desc="Buat akun untuk akses ke sistem koperasi.">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          setErr(null);
          setOk(null);
          if (password !== confirm) {
            setErr("Konfirmasi password tidak cocok");
            return;
          }
          const error = onRegister({ username, password, name, role });
          if (error) {
            setErr(error);
          } else {
            setOk("Akun berhasil dibuat. Silakan masuk.");
            setTimeout(onDone, 900);
          }
        }}
        className="space-y-4"
      >
        <Field label="Nama Lengkap">
          <Input value={name} onChange={(e) => setName(e.target.value)} required maxLength={80} />
        </Field>
        <Field label="Username">
          <Input
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            required
            minLength={4}
            maxLength={30}
            placeholder="min. 4 karakter"
          />
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Password">
            <Input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required minLength={6} />
          </Field>
          <Field label="Konfirmasi">
            <Input type="password" value={confirm} onChange={(e) => setConfirm(e.target.value)} required minLength={6} />
          </Field>
        </div>
        <Field label="Daftar sebagai">
          <Select value={role} onChange={(e) => setRole(e.target.value as Role)}>
            <option value="anggota">Anggota</option>
            <option value="kasir">Kasir</option>
          </Select>
        </Field>
        {err && <Alert tone="error">{err}</Alert>}
        {ok && <Alert tone="success">{ok}</Alert>}
        <Btn type="submit" className="w-full justify-center">
          <UserPlus size={16} /> Buat Akun
        </Btn>
        <p className="text-[11px] text-muted-foreground text-center">
          Pendaftaran admin hanya melalui pengurus koperasi.
        </p>
      </form>
    </FormCard>
  );
}

function ForgotForm({
  onReset,
  onDone,
}: {
  onReset: ReturnType<typeof useAuth>["resetPassword"];
  onDone: () => void;
}) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [err, setErr] = useState<string | null>(null);
  const [ok, setOk] = useState<string | null>(null);

  return (
    <FormCard title="Atur Ulang Password" desc="Masukkan username terdaftar dan password baru Anda.">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          setErr(null);
          setOk(null);
          if (password !== confirm) {
            setErr("Konfirmasi password tidak cocok");
            return;
          }
          const error = onReset(username, password);
          if (error) setErr(error);
          else {
            setOk("Password berhasil diperbarui. Silakan masuk.");
            setTimeout(onDone, 900);
          }
        }}
        className="space-y-4"
      >
        <Field label="Username">
          <Input value={username} onChange={(e) => setUsername(e.target.value)} required />
        </Field>
        <Field label="Password Baru">
          <Input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required minLength={6} />
        </Field>
        <Field label="Konfirmasi Password Baru">
          <Input type="password" value={confirm} onChange={(e) => setConfirm(e.target.value)} required minLength={6} />
        </Field>
        {err && <Alert tone="error">{err}</Alert>}
        {ok && <Alert tone="success">{ok}</Alert>}
        <Btn type="submit" className="w-full justify-center">
          <KeyRound size={16} /> Perbarui Password
        </Btn>
      </form>
    </FormCard>
  );
}
