import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { loadDB, type Role } from "./storage";

interface SessionUser {
  username: string;
  name: string;
  role: Role;
  anggotaId?: string;
}

interface AuthCtx {
  user: SessionUser | null;
  login: (u: string, p: string, role: Role) => string | null;
  logout: () => void;
}

const Ctx = createContext<AuthCtx>({ user: null, login: () => "no", logout: () => {} });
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
    const sess: SessionUser = { username: u.username, name: u.name, role: u.role, anggotaId: u.anggotaId };
    localStorage.setItem(SKEY, JSON.stringify(sess));
    setUser(sess);
    return null;
  };

  const logout = () => {
    localStorage.removeItem(SKEY);
    setUser(null);
  };

  return <Ctx.Provider value={{ user, login, logout }}>{children}</Ctx.Provider>;
}

export const useAuth = () => useContext(Ctx);
