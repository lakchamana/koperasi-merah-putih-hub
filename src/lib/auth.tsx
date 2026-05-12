import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { loadDB, saveDB, type Role } from "./storage";

interface SessionUser {
  username: string;
  name: string;
  role: Role;
  anggotaId?: string;
}

interface AuthCtx {
  user: SessionUser | null;
  login: (u: string, p: string, role: Role) => string | null;
  register: (data: { username: string; password: string; name: string; role: Role }) => string | null;
  resetPassword: (username: string, newPassword: string) => string | null;
  logout: () => void;
}

const Ctx = createContext<AuthCtx>({
  user: null,
  login: () => "no",
  register: () => "no",
  resetPassword: () => "no",
  logout: () => {},
});
const SKEY = "kmp_session_v1";

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<SessionUser | null>(null);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(SKEY);
      if (raw) setUser(JSON.parse(raw));
    } catch {}
  }, []);

  const login = (username: string, password: string, role: Role) => {
    const db = loadDB();
    const u = db.users.find(
      (x) => x.username === username && x.password === password && x.role === role,
    );
    if (!u) return "Username, password, atau role salah";
    if (u.aktif === false) return "Akun Anda dinonaktifkan. Hubungi administrator.";
    const sess: SessionUser = { username: u.username, name: u.name, role: u.role, anggotaId: u.anggotaId };
    localStorage.setItem(SKEY, JSON.stringify(sess));
    setUser(sess);
    return null;
  };

  const register = ({ username, password, name, role }: { username: string; password: string; name: string; role: Role }) => {
    const u = username.trim().toLowerCase();
    if (u.length < 4) return "Username minimal 4 karakter";
    if (password.length < 6) return "Password minimal 6 karakter";
    if (!name.trim()) return "Nama lengkap wajib diisi";
    const db = loadDB();
    if (db.users.find((x) => x.username === u)) return "Username sudah terdaftar";
    db.users.push({ username: u, password, name: name.trim(), role, aktif: true, createdAt: new Date().toISOString() });
    saveDB(db);
    return null;
  };

  const resetPassword = (username: string, newPassword: string) => {
    const u = username.trim().toLowerCase();
    if (newPassword.length < 6) return "Password baru minimal 6 karakter";
    const db = loadDB();
    const idx = db.users.findIndex((x) => x.username === u);
    if (idx === -1) return "Username tidak ditemukan";
    db.users[idx].password = newPassword;
    saveDB(db);
    return null;
  };

  const logout = () => {
    localStorage.removeItem(SKEY);
    setUser(null);
  };

  return (
    <Ctx.Provider value={{ user, login, register, resetPassword, logout }}>{children}</Ctx.Provider>
  );
}

export const useAuth = () => useContext(Ctx);
