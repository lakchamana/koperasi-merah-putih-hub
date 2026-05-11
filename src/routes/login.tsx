import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { useAuth } from "@/lib/auth";
import { Btn, Field, Input, Select } from "@/components/ui-kit";
import logos from "@/assets/logos.png";
import type { Role } from "@/lib/storage";

export const Route = createFileRoute("/login")({
  component: LoginPage,
});

function LoginPage() {
  const { login, user } = useAuth();
  const navigate = useNavigate();
  const [username, setUsername] = useState("admin");
  const [password, setPassword] = useState("admin");
  const [role, setRole] = useState<Role>("admin");
  const [err, setErr] = useState<string | null>(null);

  if (user) {
    navigate({ to: "/dashboard" });
  }

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const error = login(username, password, role);
    if (error) setErr(error);
    else navigate({ to: "/dashboard" });
  };

  return (
    <div className="min-h-screen grid lg:grid-cols-2">
      <div className="hidden lg:flex flex-col justify-between p-12 gradient-primary text-primary-foreground">
        <img src={logos} alt="Logos" className="h-14 bg-white/95 rounded-lg p-2 self-start shadow-elevated" />
        <div>
          <h1 className="text-5xl font-extrabold font-display leading-tight">
            Koperasi <br />
            Merah Putih
          </h1>
          <p className="mt-4 text-lg text-white/90 max-w-md">
            Bersama membangun kesejahteraan anggota melalui POS, simpan pinjam,
            dan ekosistem UMKM yang terintegrasi.
          </p>
        </div>
        <div className="text-sm text-white/80">© {new Date().getFullYear()} KOPERASI MERAH PUTIH</div>
      </div>

      <div className="flex items-center justify-center p-6">
        <form
          onSubmit={onSubmit}
          className="w-full max-w-md bg-card border border-border rounded-2xl shadow-soft p-8 fade-in"
        >
          <img src={logos} alt="Logos" className="h-10 mb-6 lg:hidden" />
          <h2 className="text-2xl font-bold font-display">Masuk ke Sistem</h2>
          <p className="text-sm text-muted-foreground mb-6">
            Silakan masuk sesuai peran Anda.
          </p>

          <div className="space-y-4">
            <Field label="Username">
              <Input value={username} onChange={(e) => setUsername(e.target.value)} required />
            </Field>
            <Field label="Password">
              <Input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
            </Field>
            <Field label="Role">
              <Select value={role} onChange={(e) => setRole(e.target.value as Role)}>
                <option value="admin">Admin</option>
                <option value="kasir">Kasir</option>
                <option value="anggota">Anggota</option>
              </Select>
            </Field>
          </div>

          {err && (
            <div className="mt-4 p-3 rounded-lg bg-destructive/10 text-destructive text-sm">{err}</div>
          )}

          <Btn type="submit" className="w-full mt-6 justify-center">
            Masuk
          </Btn>

          <div className="mt-6 text-xs text-muted-foreground bg-muted rounded-lg p-3">
            <div className="font-semibold mb-1">Demo akun:</div>
            <div>admin / admin · kasir / kasir · anggota / anggota</div>
          </div>
        </form>
      </div>
    </div>
  );
}
